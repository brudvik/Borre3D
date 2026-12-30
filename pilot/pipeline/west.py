"""The road and the railway from Kirkebakken to Skoppum station, and the farms at Glenne and Tonsåsen.

Terrain, ground, road edges and trees.

Part of the step ``landscape``. The lines in config/west.json were traced in the aerial photo of 1964.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, write_jpeg
from .landscape_colour import crop_transform
from .landscape_mosaic import LANDSCAPE, PIXEL
from .landscape_trees import tree_tops
from .paths import DATA
from .raster import Canvas, blur, noise
from .road_mask import clear_below_bridges, tile_road_channels, write_road_mask
from .roads import ASPHALT, GRAVEL, Road
from .terrain import surface_height
from .terrain_lattice import Lattice, plant_groves
from .terrain_seams import join_seams
from .west_terrain import STATION_TRACKS, dense, railway_line, west_ground, west_height

SPACING = 2  # metres in the ordinary tiles
FINE, FINE_HALF = .5, 26  # the small tiles at the bridges
MAX_TREES = 6600
FOREST_FLOOR = 99, 122.5, 141  # Lab, as in Borreparken


def _lattice(config, lines, bridges):
    """The ground of all tiles, with an even road."""
    areas = np.array([tile["area"] for tile in config["tiles"]])
    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, west_height)
    gaps = [(*bridge["at"], 14) for bridge in bridges if bridge["over"] == "railway"]
    lattice.even_road(*lines["road"], config["roadWidth"], gaps)
    return lattice


def _roads(config):
    """The paved road, the roads and tracks that leave it, and the gravel at the station."""
    return [Road("sandeveien", config["road"], config["roadWidth"], ASPHALT),
            Road("station", config["stationRoad"], config["roadWidth"], GRAVEL)] + [
                Road("side", line, width, GRAVEL) for line, width in config["sideRoads"] + config["yards"]]


def _write_pictures(config, tile, bridges, colours, woods, rng):
    """The road mask and the ground texture of one tile."""
    west, south, east, north = tile["area"]
    channels = tile_road_channels(_roads(config), *tile["area"])
    clear_below_bridges(channels, bridges, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))

    size = east - west, north - south
    transform = crop_transform(west, north, 1.)
    lab = cv2.warpAffine(colours.astype("f4"), transform, size, flags=cv2.INTER_CUBIC)
    # The photo shows the tops of the trees. Below them is the forest floor.
    wooded = cv2.warpAffine(blur(woods.astype("f4"), 1.5), transform, size)[..., None]
    floor = np.array(FOREST_FLOOR, "f4") + noise(rng, size[::-1], 3, 40)[..., None] * np.array([1, .1, .1], "f4")
    lab = lab * (1 - wooded) + floor * wooded
    lab[..., 0] += noise(rng, size[::-1], .8, 7)
    # In the photo, verges and embankments are nearly white. They were grown over with grass.
    verge = Canvas(west, north, 1, *size)
    along = [(config["road"] + config["stationRoad"], 26), (config["railway"], 24)]
    share = np.max([blur(verge.stroke(line, width), 2) for line, width in along], axis=0)[..., None]
    grown = lab[..., 1] < 121
    grass = np.median(lab[grown], axis=0) if grown.any() else np.array([128, 118, 142])
    green = grass + noise(rng, size[::-1], 6, 9)[..., None] * np.array([1, .1, .2], "f4")
    share = share * np.clip((lab[..., 1:2] - 117) / 5, 0, 1) * (1 - wooded)
    lab = lab * (1 - share) + green * share
    # nothing grows on the roads and the tracks
    bare = cv2.resize(channels[..., 1:].max(-1), size, interpolation=cv2.INTER_AREA) > .46
    for name in ("railway", "mainLine", "loopLine"):
        bare |= verge.stroke(dense(config[name])[0][::4], 5.6) > .5
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + np.array([0, 131, 137], "f4")
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 84)


def _inside(tiles, x, y, margin=0):
    """Which points are inside any of the tiles."""
    return np.any([(x > w + margin) & (x < e - margin) & (y > s + margin) & (y < n - margin)
                   for w, s, e, n in (tile["area"] for tile in tiles)], axis=0)


def _in_polygon(outline, x, y, margin):
    """Which points are inside a polygon, or closer to it than ``margin`` metres."""
    outline = np.array(outline, "f4")
    return np.array([cv2.pointPolygonTest(outline, (float(a), float(b)), True) > -margin for a, b in zip(x, y)])


def _plant_groves(config, mosaic, trees, rng):
    """The small woods around the underpass and the bushes there, from the photo of 1964."""
    def photo(x, y):
        columns, rows = (x - LANDSCAPE.west) / PIXEL, (LANDSCAPE.north - y) / PIXEL
        return blur(mosaic.image, .8)[rows.astype(int), columns.astype(int)]

    taken = [(dense(config["road"])[0], 5), (dense(config["railway"])[0], 5.5),
             ([tree[1:3] for tree in trees], 2.5)]
    taken += [(dense(line)[0], width / 2 + 1.5) for line, width in config["sideRoads"]]
    for pond in config["ponds"]:
        west, south, east, north = [*np.min(pond["outline"], 0), *np.max(pond["outline"], 0)]
        x, y = (values.ravel() for values in np.meshgrid(np.arange(west, east), np.arange(south, north)))
        wet = _in_polygon(pond["outline"], x, y, 0)
        taken.append((np.c_[x, y][wet], 1.6))
    return plant_groves(config["groves"], photo, taken, rng)


def _find_trees(config, mosaic, woods, water, rng):
    """Trees that stand in the photo of 1964. Those that are tall today were large trees then, too."""
    rows, columns, darkness = tree_tops(mosaic, woods, water)
    x = LANDSCAPE.west + (columns + .5) * PIXEL
    y = LANDSCAPE.north - (rows + .5) * PIXEL
    in_woods = woods[rows, columns]
    keep = _inside(config["tiles"], x, y, 3) & (x < -484)
    for line, distance in [(config["road"], 5.5), (config["stationRoad"], 5.5), (config["railway"], 6),
                           (config["mainLine"], 6), (config["loopLine"], 6), *config["yards"],
                           *((line, width / 2 + 1.5) for line, width in config["sideRoads"])]:
        away, _ = cKDTree(dense(line)[0]).query(np.c_[x, y])
        keep &= away > distance
    for west, south, east, north in config["cleared"]:
        keep &= (x < west) | (x > east) | (y < south) | (y > north)
    for pond in config["ponds"]:
        keep &= ~_in_polygon(pond["outline"], x, y, 1.5)
    x, y, in_woods, darkness = [values[keep] for values in (x, y, in_woods, darkness)]
    ways = [config["road"] + config["stationRoad"], *(line for line, _ in config["sideRoads"])]
    to_road, _ = cKDTree(np.vstack([dense(line)[0] for line in ways])).query(np.c_[x, y])
    order = np.argsort(to_road + rng.random(len(x)) * 40 - 60 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= west_height(x, y)
    trees = []
    for i in order:
        height = rng.uniform(11, 18) if in_woods[i] else rng.uniform(6, 11)
        if not in_woods[i] and today[i] > 13:
            height = min(.8 * today[i], 19)
        if in_woods[i] and (darkness[i] < 74 or rng.random() < .3):
            kind = "spruce"
        else:
            kind = "birch" if rng.random() < .2 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    return trees


def add_west(scene, mosaic, colours, woods, water):
    """Add the tiles, bridges, tracks and trees to the scene, and write the pictures of the tiles."""
    config = read_config("west")
    rng = np.random.default_rng(21)
    tiles = []
    _, bridges, lines = west_ground()
    lattice = _lattice(config, lines, bridges)
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        join_seams(grid, [scene["farTerrain"] if tile["area"][0] > -1140 else scene["wideTerrain"]],
                   keep=[other["area"] for other in config["tiles"] if other is not tile] + [[-480, -480, 350, 220]])
        tiles.append(dict(grid, picture=tile["name"]))
        _write_pictures(config, tile, bridges, colours, woods, rng)
    for bridge in bridges:
        x, y = np.round(bridge["at"])
        parent = next(tile for tile in config["tiles"] if _inside([tile], x, y, FINE_HALF))
        tiles.insert(0, dict(lattice.fine_tile(x, y, FINE_HALF, FINE), picture=parent["name"], fine=True))
    scene["westTiles"], scene["bridges"] = tiles, bridges
    scene["railway"] = railway_line(config, scene)
    scene.update((name, config[name]) for name in STATION_TRACKS)
    scene["westTrees"] = _find_trees(config, mosaic, woods, water, rng)
    planted = _plant_groves(config, mosaic, scene["westTrees"], rng)
    scene["westTrees"] += planted["trees"]
    scene["westTrees"] += config["plantedTrees"]
    scene["bushes"] += planted["bushes"] + config["plantedBushes"]
    scene["ponds"] = config["ponds"]
    scene["farHouses"] += config["houses"]
    for name in ("distantTrees", "wideTrees"):
        trees = np.array(scene[name], float)
        inside = _inside(config["tiles"], trees[:, 0], trees[:, 1])
        scene[name] = [tree for tree, hidden in zip(scene[name], inside) if not hidden]
    print(f"{len(tiles)} tiles and {len(scene['westTrees'])} trees on the way to Skoppum")
