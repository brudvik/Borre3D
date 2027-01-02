"""The main road to Tveiten and the railway to Horten: terrain, ground, road edges, houses and trees.

Part of the step ``landscape``. The lines in config/north.json were traced in the aerial photo of 1964, and the
houses are those on today's map that can be seen in it, together with some that are gone.
"""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .files import pack_heights, read_config, unpack_heights, write_jpeg
from .granly import granly_roads
from .horten_south import lay_setts, lay_yards, south_config, south_roads
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .north_photo import NORTH, find_north_woods, with_wide_mosaic
from .north_terrain import north_ground, north_height
from .park_terrain import EVEN_ROADS, park_roads
from .paths import DATA
from .raster import Canvas, blur, noise
from .road_mask import tile_road_channels, write_road_mask
from .roads import ASPHALT, GRAVEL, SETTS, Road
from .terrain import surface_height
from .terrain_lattice import Lattice
from .terrain_seams import join_seams
from .west_terrain import dense

SPACING = 2.5  # metres in the ordinary tiles
FINE, FINE_HALF = .5, 26  # the small tile at the bridge
MAX_TREES = 4300
IN_BLOOM = .4  # share of the trees in the gardens of Horten that are fruit trees
MASK_SCALE = 2  # pixels of the road mask for each metre
AVENUE_END = 409  # metres east: the avenue at Tveten had no trees of its own in front of the garden
FOREST_FLOOR = 99, 122.5, 141  # Lab, as in Borreparken
PALE_GROUND = 158  # in the photo, open ground lighter than this is gravel or fill


def _lattice(config, lines):
    """The ground of all tiles, with even roads."""
    areas = np.array([tile["area"] for tile in config["tiles"]])
    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, north_height)
    for way in lines["south"]:
        lattice.even_road(*way)
    lattice.even_road(*lines["town"], config["townRoadWidth"])
    lattice.even_road(*lines["main"], config["roadWidth"])
    return lattice


def _roads(config):
    """The main road, the streets and the tracks between the fields."""
    return [Road("raveien", config["road"], config["roadWidth"], SETTS),
            Road("townRoad", config["townRoad"], config["townRoadWidth"], ASPHALT),
            Road("stationBlock", config["stationBlock"], 5.2, GRAVEL),
            Road("lindenbrua", config["bridgeRoad"], 4.8, GRAVEL)] + granly_roads(config["streets"]) + south_roads() + [
                    road for road in park_roads(read_config("park")) if road.name in EVEN_ROADS]


def _corners(house, margin=0.):
    """The corners of a house in metres."""
    x, y, heading, length, width = house[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + cos * u * half - sin * v * across, y + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _yards(config):
    """Where the ground is gravel, by the station and around the factory of Nordisk Metalaktieselskab."""
    return np.maximum(NORTH.polygon(config["yardGravel"]), NORTH.polygon(config["factoryGravel"]))


def _colours(config, image, woods, rng):
    """The ground in colour (Lab, float), one pixel for each metre."""
    houses = NORTH.draw_polygons([_corners(house, 2.5) for house in config["houses"]]) > 127
    # the shadows of houses fall to the north-west in the photo
    shadows = houses | np.roll(np.roll(houses, -4, 0), -3, 1)
    open_land = ~woods & ~shadows
    weight = blur(open_land.astype("f4"), 12) + 1e-3
    typical = blur(np.where(open_land, image, 0), 12) / weight
    surroundings = np.maximum(blur(np.where(open_land, image, typical), 90), 60)
    relative = np.where(open_land, image, typical) / surroundings
    dark_spots = blur(relative, 1.2)
    relative = np.where(dark_spots < .72, typical / surroundings, relative)  # single trees stand there themselves
    tone = np.clip(relative, .62, 1.4)
    lab = np.dstack([np.interp(tone, FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    pale = np.clip((blur(image, 2.5) - PALE_GROUND) / 14, 0, 1)[..., None] * open_land[..., None]
    gravel = np.dstack([118 + (image - 170) * .35, np.full(image.shape, 129.5), np.full(image.shape, 136.5)])
    lab = lab * (1 - pale) + gravel * pale
    yard = blur(_yards(config), 2)[..., None]
    ballast = np.dstack([102 + (image - 150) * .3, np.full(image.shape, 130.), np.full(image.shape, 136.)])
    lab = lab * (1 - yard) + ballast * yard
    wooded = blur(woods.astype("f4"), 2)[..., None]
    floor = np.array(FOREST_FLOOR, "f4") + noise(rng, image.shape, 3, 40)[..., None] * np.array([1, .1, .1], "f4")
    lab = lab * (1 - wooded) + floor * wooded
    lab[..., 0] += noise(rng, image.shape, .8, 7)
    bare = NORTH.stroke(dense(config["railway"])[0][::4], 5.6)
    for line in config["tracks"].values():
        bare = np.maximum(bare, NORTH.stroke(dense(line)[0][::4], 5.6))
    lab[bare > .5] = np.minimum(lab[bare > .5], 120) * [1, 0, 0] + np.array([0, 131, 137], "f4")
    return lab


def _write_pictures(config, tile, colours):
    """The road mask and the ground texture of one tile. Tells whether it has setts."""
    west, south, east, north = tile["area"]
    roads = _roads(config)
    channels = tile_road_channels(roads, *tile["area"]).copy()
    canvas = Canvas(west, north, MASK_SCALE, (east - west) * MASK_SCALE, (north - south) * MASK_SCALE)
    lay_yards(channels, canvas, south_config()["yards"] + read_config("granly")["forecourts"])
    has_setts = lay_setts(channels, canvas, [road for road in roads if road.surface == SETTS])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    lab = colours[NORTH.north - north:NORTH.north - south, west - NORTH.west:east - NORTH.west].copy()
    size = east - west, north - south
    bare = cv2.resize(channels[..., 1:].max(-1), size, interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + np.array([0, 131, 137], "f4")
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 80)
    return has_setts


def _inside(tiles, x, y, margin=0):
    """Which points are inside any of the tiles."""
    return np.any([(x > w + margin) & (x < e - margin) & (y > s + margin) & (y < n - margin)
                   for w, s, e, n in (tile["area"] for tile in tiles)], axis=0)


def _find_trees(config, image, woods, sea, gardens, rng):
    """Dark tops in the woods, and dark spots in open land that do not lie in the shadow of a house.

    In the gardens of the town many are fruit trees. In the colour photos of 1960 they are in bloom."""
    dark = blur(image, 1.4)
    surroundings = blur(image, 13)
    tops = (dark == minimum_filter(dark, size=6)) & ~sea
    tops &= _yards(config) < .5  # what is dark there are drums and wagons
    tops &= woods & (dark < surroundings + 2) | (dark < surroundings - 20) & (dark < 88)
    rows, columns = np.nonzero(tops)
    x, y = NORTH.west + columns + .5, NORTH.north - rows - .5
    in_woods = woods[rows, columns]
    keep = _inside(config["tiles"], x, y, 3) & ~((x < 354) & (y < 224)) & ~((x < 954) & (y < 334))
    lines = [(config["railway"], 6), (config["road"], 5), (config["bridgeRoad"], 5),
             (config["townRoad"], 5), (config["stationBlock"], 5)]
    lines += [(line, width / 2 + 1.5) for line, width, _ in config["streets"]]
    lines += [(road.line, road.width / 2 + 1) for road in south_roads()]
    lines += [(line, 6) for line in config["tracks"].values()]
    for line, distance in lines:
        away, _ = cKDTree(dense(line)[0]).query(np.c_[x, y])
        keep &= away > distance
    for house in config["houses"]:
        cos, sin = np.cos(house[2]), np.sin(house[2])
        for shift, margin in ((0, 2.5), (5, 1.5)):  # the house, and its shadow
            dx, dy = x - house[0] + .62 * shift, y - house[1] - .78 * shift
            keep &= ((np.abs(dx * cos + dy * sin) > house[3] / 2 + margin)
                     | (np.abs(dy * cos - dx * sin) > house[4] / 2 + margin))
    x, y, in_woods, darkness = [values[keep] for values in (x, y, in_woods, dark[rows, columns])]
    lines = np.vstack([dense(config[name])[0] for name in ("railway", "road")])
    away, _ = cKDTree(lines).query(np.c_[x, y])
    order = np.argsort(away + rng.random(len(x)) * 60 - 90 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= north_height(x, y)
    trees = []
    for i in order:
        height = rng.uniform(12, 19) if in_woods[i] else rng.uniform(4.5, 9)
        if not in_woods[i] and today[i] > 13:
            height = min(.75 * today[i], 17)
        spruce = in_woods[i] and (darkness[i] < 76 or rng.random() < .35)
        kind = "spruce" if spruce else "birch" if rng.random() < .2 else "broadleaf"
        if gardens[int(NORTH.north - y[i]), int(x[i] - NORTH.west)] and rng.random() < IN_BLOOM:
            kind, height = "appleInBloom", min(height, 6)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    # the avenue to Tveten: young trees on both sides, from the garden and west to the wood (Widerøe 002601, 1960)
    avenue, angles = dense(config["avenue"], 6.5)
    for (px, py), angle in zip(avenue, angles):
        if px > AVENUE_END:
            continue
        for side in (-3.4, 3.4):
            trees.append(["broadleaf", round(px - np.sin(angle) * side, 1), round(py + np.cos(angle) * side, 1), 5])
    return trees


def _lower_the_fjord(grid, sea):
    """In the wide terrain, take away the parks that were filled up later."""
    heights = unpack_heights(grid) / 100.
    x = grid["x0"] + grid["d"] * np.arange(grid["nx"])
    y = grid["y0"] - grid["d"] * np.arange(grid["ny"])
    columns, rows = np.meshgrid(x - NORTH.west, NORTH.north - y)
    inside = (columns >= 0) & (rows >= 0) & (columns < NORTH.width) & (rows < NORTH.height)
    wet = np.zeros(heights.shape, bool)
    wet[inside] = sea[rows[inside].astype(int), columns[inside].astype(int)]
    grid["h"] = pack_heights(np.where(wet, np.minimum(heights, -3), heights))


def add_north(scene, mosaic):
    """Add the tiles, the bridge, the tracks, the houses and the trees to the scene, and write the pictures."""
    config = read_config("north")
    rng = np.random.default_rng(64)
    _, bridges, sea, lines = north_ground()
    lattice = _lattice(config, lines)
    _lower_the_fjord(scene["wideTerrain"], sea)
    image = with_wide_mosaic(mosaic)
    gardens = NORTH.polygon(south_config()["gardens"]) > .5
    woods = find_north_woods(image) & ~sea & ~gardens
    colours = _colours(config, image, woods, rng)
    tiles = []
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        join_seams(grid, [scene["wideTerrain"]], keep=[other["area"] for other in config["tiles"] if other is not tile]
                   + [[-480, -480, 350, 230], [200, -700, 950, 340]])
        has_setts = _write_pictures(config, tile, colours)
        tiles.append(dict(grid, picture=tile["name"], **({"setts": True} if has_setts else {})))
    for bridge in bridges:
        x, y = np.round(bridge["at"])
        parent = next(tile for tile in config["tiles"] if _inside([tile], x, y, FINE_HALF))
        tiles.insert(0, dict(lattice.fine_tile(x, y, FINE_HALF, FINE), picture=parent["name"], fine=True))
    scene["westTiles"] += tiles
    scene["bridges"] += bridges
    scene["railway"] = [point for point in scene["railway"] if point[1] < 280 or point[0] < 0] + config["railway"]
    scene["northRoad"] = config["road"]
    scene["townRoad"] = config["townRoad"]
    scene["stationBlock"] = config["stationBlock"]
    scene["yardTracks"] = list(config["tracks"].values())
    trees = _find_trees(config, image, woods, sea, gardens, rng)
    scene["westTrees"] += trees
    west, south, east, north = NORTH.west, 335, NORTH.west + NORTH.width, NORTH.north
    scene["farHouses"] = [house for house in scene["farHouses"]
                          if not (west < house[0] < east and south < house[1] < north)] + config["houses"]
    corners = [_corners(house, 3) for house in config["houses"]]
    taken = NORTH.draw_polygons(corners) > 127
    for name in ("distantTrees", "wideTrees"):
        kept = []
        for tree in scene[name]:
            column, row = int(tree[0] - NORTH.west), int(NORTH.north - tree[1])
            covered = 0 <= column < NORTH.width and 0 <= row < NORTH.height and (taken | sea)[row, column]
            if not covered and not _inside(config["tiles"], tree[0], tree[1]):
                kept.append(tree)
        scene[name] = kept
    print(f"{len(tiles)} tiles, {len(config['houses'])} houses and {len(trees)} trees on the way to Horten")
