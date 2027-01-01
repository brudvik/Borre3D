"""Step ``steinsnes``: data/steinsnes-land.json, and the pictures of the ground at Steinsnes and Rørestrand.

The shore, the roads and the yards in config/steinsnes.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no). The heights are today's (Kartverket), without the harbour at Rørestrand and the land that was filled
out into the fjord later. The step also takes the simple trees in data/scene.json out where its tiles lie.
"""
import cv2
import numpy as np

from .files import read_config, read_json, write_json
from .land_photo import hidden_by_houses, tree_places, write_tile
from .landscape_colour import paint_open_land
from .langgrunn import _clear_scene as clear_scene
from .langgrunn import _verges as make_verges
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur
from .roads import GRAVEL, Road
from .terrain import wide_height
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, grade_side_roads, level_yard, sample_raster

AREA = Canvas(west=1210, north=2226, scale=1, width=500, height=860)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)  # for the pictures of the ground
SPACING = 2.5  # metres between the points of the tiles
SHORE, SEA_BED, STEEPNESS = .3, -5, .11  # metres, and the slope of the bed of the shallow bays
SEA_FLOOR = np.array([112, 126, 137], "f4")  # Lab
SAND = np.array([166, 129, 138], "f4")
STONES = np.array([150, 128, 131], "f4")
BESIDE = "north4", "north5"  # the older tiles that these meet
# Rows and columns of the buttons and the words that the viewer laid over the photos.
CONTROLS = (np.s_[:115], np.s_[:165, :60], np.s_[250:470, 1380:], np.s_[690:, :130], np.s_[715:])
CARD_TREE = 4  # metres. No tree is added closer than this to one that a house has in its own file


def _photo(names):
    """The photo of 1964 as grey tones, with the sharpest picture that shows each place."""
    frames = read_config("horten-photos")
    image, best = np.full(AREA.shape, 128, "f4"), np.zeros(AREA.shape, "f4")
    for name in names:
        x, y, pixel = frames[name]
        path = AERIAL_SCREENSHOTS / f"skjermbilde_1964-05-18_{name}.jpg"
        cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE).astype("f4")
        known = np.ones_like(cut)
        for part in CONTROLS:
            known[part] = 0
        height, width = cut.shape
        move = np.array([[pixel, 0, x - width / 2 * pixel - AREA.west],
                         [0, pixel, AREA.north - y - height / 2 * pixel]], "f4")
        size = AREA.shape[::-1]
        sharp = cv2.warpAffine(known, move, size, flags=cv2.INTER_NEAREST) / pixel
        image = np.where(sharp > best, cv2.warpAffine(cut, move, size), image)
        best = np.maximum(best, sharp)
    return image


def _ground(config):
    """The heights with one point for each metre, where the sea is, and every road with its levels."""
    heights = wide_height(*AREA.grid()).astype("f4")
    for place in config["levelled"]:
        level_yard(heights, place, AREA)
    sea = AREA.draw_polygons([config["sea"]]) > 127
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    # today's shore lies elsewhere in many places, so the first metres rise evenly
    lowest = SHORE + np.minimum(from_water * .1, .9)
    heights = np.where(sea, np.maximum(-.1 - from_shore * STEEPNESS, SEA_BED), np.maximum(heights, lowest))
    roads = grade_side_roads(heights, [road[1:3] for road in config["roads"]], AREA)
    return heights.astype("f4"), sea, roads


def _tiles(config, scene, heights, roads):
    """The terrain of the tiles."""
    lattice = Lattice(config["lattice"], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(roads)
    beside = [tile for tile in scene["westTiles"] if tile["picture"] in BESIDE and not tile.get("fine")]
    tiles = []
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles


def _paint_shore(colours, config, image, heights, sea):
    """Sand and stones along the water, and the seabed."""
    beach = ~sea & (heights < 1.3) & (blur(image, 1.5) > 138)
    share = blur(beach.astype("f4"), 1.2)[..., None] * .85
    colours = colours * (1 - share) + SAND * share
    share = blur(AREA.draw_polygons(config["stony"]) / 255., 1.2)[..., None] * .8
    tones = STONES + np.dstack([image - blur(image, 6), *[np.zeros_like(image)] * 2]) * .8
    colours = colours * (1 - share) + tones * share
    share = blur(sea.astype("f4"), 1.5)[..., None]
    return colours * (1 - share) + SEA_FLOOR * share


def _card_trees():
    """Where the houses in data/horten have trees of their own."""
    return np.array([tree[1:3] for file in sorted((DATA / "horten").glob("*.json"))
                     for tree in read_json(file).get("garden", {}).get("trees", [])], float)


def _plant(config, image, sea, woods, closed, rng):
    """The trees that the photo shows, and those in the settings: fruit trees and bushes in the gardens."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    bare = dict(config, treeless=config["treeless"] + config["stony"])
    x, y, rows, columns, dark = tree_places(image, sea, woods, closed, bare, lines, AREA)
    own = np.vstack([_card_trees(), [tree[1:3] for tree in config["planted"]]])
    trees, in_woods = [], woods[rows, columns]
    for i in range(len(x)):
        if np.hypot(*(own - [x[i], y[i]]).T).min() < CARD_TREE:
            continue
        draw = rng.random()
        if in_woods[i]:
            kind, height = "spruce", rng.uniform(9, 14)
        elif dark[rows[i], columns[i]] < 62:
            kind, height = ("broadleaf" if draw < .88 else "spruce"), rng.uniform(5, 8)
        else:
            kind, height = ("apple" if draw < .5 else "fruit" if draw < .75 else "broadleaf"), rng.uniform(3, 5)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} trees, and {len(config['planted'])} placed")
    return trees + config["planted"]


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config, scene = read_config("steinsnes"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    clear_scene(scene, config)
    heights, sea, graded = _ground(config)
    image = _photo(config["photos"])
    closed = hidden_by_houses("horten", AREA)
    # the gardens are dark in the photo, but the only trees that stand close are those in the settings
    woods = (AREA.draw_polygons(config["wooded"]) > 127) & ~closed & ~sea
    colours = paint_open_land(np.where(sea, 128, image), woods, closed | sea, rng)
    colours = _paint_shore(colours, config, image, heights, sea)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    roads = [Road(name, line, width, GRAVEL) for name, line, width, _ in config["roads"]]
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, FINE, 88)
    write_json(DATA / "steinsnes-land.json", dict(
        tiles=_tiles(config, scene, heights, graded), bridges=[], ponds=[],
        trees=_plant(config, image, sea, woods, closed, rng), verges=make_verges(config, graded),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
