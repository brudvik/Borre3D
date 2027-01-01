"""Step ``skoppum``: data/skoppum-land.json, and the pictures of the ground at Skoppum.

The roads, yards and fields in config/skoppum.json were traced in the aerial photo of 18 May 1964 (norgeibilder.no). The
step has files of its own, and takes trees out of data/scene.json where its tiles lie.
"""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .aasgaardstrand_yards import add_yards
from .brooks import brook_lines, describe_brooks, plant_banks
from .files import read_config, read_json, write_jpeg, write_json
from .landscape_colour import paint_open_land
from .landscape_mosaic import LANDSCAPE, PIXEL, build_mosaic
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur
from .road_mask import clear_below_bridges, tile_road_channels, write_road_mask
from .roads import ASPHALT, GRAVEL, Road
from .skoppum_terrain import own_roads, skoppum_ground, skoppum_height, west_bridges
from .terrain import surface_height
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import STATION_TRACKS, dense, railway_line

PHOTO = AERIAL_SCREENSHOTS / "skoppum" / "1964-05-18_x-3120_y1520_0200.png"
PHOTO_WIDTH = 980  # metres
SHARPEST = AERIAL_SCREENSHOTS / "skoppum" / "1964-05-18_sande_x-2420_y790_0165.jpg"  # the same photo farther east
SHARPEST_AREA = -2420, 310, -1540, 790  # west, south, east and north of it
FIELD = Canvas(west=-3120, north=1520, scale=1, width=1580, height=1460)  # the photos with one pixel for each metre
WOOD_SAMPLE = -2878, 64, -2768, 152  # west, south, east and north of a piece of the wood in the photo
SPACING = 2  # metres between the points of the tiles
FINE = .5  # the same at the bridges
MAX_TREES = 10500
VERGES_WEST_OF = -470  # metres: farther east, the step ``verges`` takes over
SHADOW = -7, 7  # metres east and north from a tree or a house to its shadow in the photo
BARE_GRAVEL = np.array([0, 131, 137], "f4")


def _photo(config):
    """The photo as grey tones from 0 to 255, one pixel for each metre.

    A piece of the wood is laid where the photo is missing, and where today's photo came in its place. At the mill, the
    coarser mosaic of the same photo takes the place of today's.
    """
    fine, sharpest = (cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE)
                      for path in (PHOTO, SHARPEST))
    coarse = cv2.warpAffine(build_mosaic().image.astype("f4"),
                            np.array([[1 / PIXEL, 0, (FIELD.west - LANDSCAPE.west) / PIXEL],
                                      [0, 1 / PIXEL, (LANDSCAPE.north - FIELD.north) / PIXEL]]),
                            FIELD.shape[::-1], flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
    image = coarse.copy()
    image[:, :PHOTO_WIDTH] = cv2.resize(fine, (PHOTO_WIDTH, FIELD.shape[0]), interpolation=cv2.INTER_AREA)
    west, south, east, north = SHARPEST_AREA
    sharpest = cv2.resize(sharpest, (east - west, north - south), interpolation=cv2.INTER_AREA).astype("f4")
    rows = slice(FIELD.north - north, FIELD.north - south)
    image[rows, PHOTO_WIDTH:] = sharpest[:, FIELD.west + PHOTO_WIDTH - west:]
    image = np.where(FIELD.draw_polygons(config["fromMosaic"]) > 127, coarse, image)
    missing = (image < 3) | (FIELD.draw_polygons(config["unknown"]) > 127)
    missing = cv2.dilate(missing.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    west, south, east, north = WOOD_SAMPLE
    sample = image[FIELD.north - north:FIELD.north - south, west - FIELD.west:east - FIELD.west]
    again = [size // part + 1 for size, part in zip(image.shape, sample.shape)]
    return np.where(missing, np.tile(sample, again)[:image.shape[0], :image.shape[1]], image)


def _find_woods(image, config, built):
    """Where trees stand so close that the photo shows no ground. Without leaves in May, some woods are nearly as light
    as the fields: these are outlined in the settings."""
    texture = np.sqrt(np.maximum(blur(image * image, 4) - blur(image, 4) ** 2, 0))
    woods = blur((image < 92).astype("f4"), 5) * 1.3 + np.clip((texture - 14) / 30, 0, .5) > .62
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)) > 0
    woods |= FIELD.draw_polygons(config["wooded"]) > 127
    return woods & ~built & ~(FIELD.draw_polygons(config["treeless"]) > 127)


def _corners(box, margin=0., shift=(0, 0)):
    """The corners of a house in metres."""
    x, y, heading, length, width = box[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + shift[0] + cos * u * half - sin * v * across, y + shift[1] + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _house_boxes():
    """The boxes of the houses that have files of their own."""
    return [building["box"] for file in sorted((DATA / "skoppum").glob("*.json"))
            for building in read_json(file)["buildings"]]


def _write_pictures(config, roads, tile, colours, bridges):
    """The road mask and the ground texture of one tile."""
    west, south, east, north = tile["area"]
    channels = add_yards(tile_road_channels(roads, *tile["area"]), config, tile["area"])
    clear_below_bridges(channels, bridges, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    lab = colours[FIELD.north - north:FIELD.north - south, west - FIELD.west:east - FIELD.west].copy()
    bare = cv2.resize(channels[..., 1:].max(-1), lab.shape[1::-1], interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + BARE_GRAVEL
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 84)


def _inside(tiles, x, y, margin=0):
    """Which points are inside any of the tiles."""
    return np.any([(x > w + margin) & (x < e - margin) & (y > s + margin) & (y < n - margin)
                   for w, s, e, n in (tile["area"] for tile in tiles)], axis=0)


def _find_trees(config, image, woods, shadows, roads, rng):
    """Trees as dark tops in the woods, and dark spots in open land that are not the shadow of a house."""
    dark = blur(image, .9)
    surroundings = blur(image, 13)
    tops = dark == minimum_filter(dark, size=4)
    tops &= (woods & (dark < surroundings + 2)) | (~shadows & (dark < surroundings - 17) & (dark < 92))
    bare = config["treeless"] + [yard[0] for yard in config["yards"]] + [pond["outline"] for pond in config["ponds"]]
    tops &= FIELD.draw_polygons(bare) < 127
    rows, columns = np.nonzero(tops)
    x, y = FIELD.west + columns + .5, FIELD.north - rows - .5
    keep = _inside(config["tiles"], x, y, 2)
    west = read_config("west")
    lines = [(road.line, road.width / 2 + 1.8) for road in roads]
    lines += [(west[name], 6) for name in ("railway", *STATION_TRACKS)]
    for line, distance in lines:
        keep &= cKDTree(dense(line)[0]).query(np.c_[x, y])[0] > distance
    rows_of, columns_of = rows[keep], columns[keep]
    leafy = np.max([FIELD.polygon(area) > .5 for area in config["leafy"]], axis=0)
    x, y, in_woods, darkness = x[keep], y[keep], woods[rows[keep], columns[keep]], dark[rows[keep], columns[keep]]
    ways = cKDTree(np.vstack([dense(road.line)[0] for road in roads]))
    order = np.argsort(ways.query(np.c_[x, y])[0] + rng.random(len(x)) * 50 - 80 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= skoppum_height(x, y)
    trees = []
    for i in order:
        height = rng.uniform(12, 19) if in_woods[i] else rng.uniform(4, 9)
        if not in_woods[i] and today[i] > 13:
            height = min(.75 * today[i], 16)
        spruce = in_woods[i] and (darkness[i] < 74 or rng.random() < .4)
        kind = "spruce" if spruce else "birch" if rng.random() < .25 else "broadleaf"
        if spruce and leafy[rows_of[i], columns_of[i]]:  # no spruce there in a photo from the side
            kind = "birch" if i % 2 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    return plant_banks(trees, woods, FIELD, config["tiles"])


def _verges(config):
    """The strips of high grass: along the way from Borre, along the brook, and beside every other road."""
    roads = own_roads()
    lines = {name: line for name, line, _, _ in roads}
    strips = list(config["verges"])
    named = {strip.get("road") for strip in strips}
    for name, line, width, _ in roads:
        if name not in named:
            reach = [round(width / 2 + out, 2) for out in config["roadside"]["beyond"]]
            strips.append(dict(config["roadside"], line=line, reach=reach, bothSides=True))
    banks = [dict(config["brookside"], line=line) for line in brook_lines()]
    for strip in strips + banks:
        points, _ = dense(lines[strip["road"]] if "road" in strip else strip["line"])
        if len(points) > 4:
            yield {"line": np.round(points[points[:, 0] < VERGES_WEST_OF][::4], 1).tolist(),
                   "bothSides": "road" in strip or strip.get("bothSides", False),
                   **{key: strip[key] for key in ("reach", "plants", "spacing")}}


def _clear_scene(config):
    """Take the simple trees out of data/scene.json where the tiles lie. Write it only if something goes.

    The simple houses stay until a house with a file of its own lists them in ``replaces``.
    """
    scene = read_json(DATA / "scene.json")
    gone = 0
    for name, at in (("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)):
        places = np.array([item[at:at + 2] for item in scene[name]], float)
        inside = _inside(config["tiles"], places[:, 0], places[:, 1])
        scene[name] = [item for item, hidden in zip(scene[name], inside) if not hidden]
        gone += int(inside.sum())
    kept = [tile for tile in scene["westTiles"] if tile["picture"] not in config["replaces"]]
    gone += len(scene["westTiles"]) - len(kept)
    scene["westTiles"] = kept
    west = read_config("west")
    tracks = {"railway": railway_line(west, scene), **{name: west[name] for name in STATION_TRACKS}}
    moved = [name for name, line in tracks.items() if scene.get(name) != line]
    scene.update(tracks)
    if gone or moved:
        write_json(DATA / "scene.json", scene)
    print(f"{gone} trees and tiles taken out of scene.json")
    return scene


def run():
    """Write the terrain, the trees and the bridges, and the pictures of the tiles."""
    config = read_config("skoppum")
    rng = np.random.default_rng(1881)
    _, bridges, graded = skoppum_ground()
    areas = np.array([tile["area"] for tile in config["tiles"]])
    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, skoppum_height)
    lattice.even_roads(graded, [(*bridge["at"], 12) for bridge, _ in bridges]
                       + [(*bridge["at"], 14) for bridge in west_bridges()])
    scene = _clear_scene(config)
    beside = [tile for tile in scene["westTiles"] if tile["picture"] == "west2"]
    image = _photo(config)
    boxes = _house_boxes()
    shadows = FIELD.draw_polygons([_corners(box, 2.5) for box in boxes]
                                  + [_corners(box, 2, SHADOW) for box in boxes]) > 127
    woods = _find_woods(image, config, FIELD.draw_polygons([_corners(box, 5) for box in boxes]) > 127)
    colours = paint_open_land(image, woods, shadows, rng)
    roads = [Road(name, line, width, ASPHALT if surface == "asphalt" else GRAVEL)
             for name, line, width, surface in own_roads()]
    # these tiles join themselves to the ones here
    later = areas_beside([tile for name in ("skoppum-north", "adal") for tile in read_config(name)["tiles"]])
    tiles = []
    for fine in config["fineTiles"]:
        tile = next(tile for tile in config["tiles"] if _inside([tile], *np.array(fine["at"]), 2))
        tiles.append(dict(lattice.fine_tile(*fine["at"], fine["half"], FINE), picture=tile["name"], fine=True))
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, [scene["wideTerrain"]], keep=[*others, *later])
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
        _write_pictures(config, roads, tile, colours, [*(bridge for bridge, _ in bridges), *west_bridges()])
    trees = _find_trees(config, image, woods, shadows, roads, rng)
    write_json(DATA / "skoppum-land.json", dict(
        tiles=tiles, bridges=[bridge for bridge, _ in bridges], trees=trees,
        brooks=describe_brooks(),
        ponds=[{key: pond[key] for key in ("name", "level", "outline", "walls")} for pond in config["ponds"]],
        verges=list(_verges(config)), **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    print(f"{len(tiles)} tiles and {len(trees)} trees at Skoppum")
    return image, woods
