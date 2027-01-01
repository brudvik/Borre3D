"""Step ``langgrunn``: data/langgrunn-land.json, and the pictures of the ground around the seamen's school at Langgrunn.

The shore, the roads, the yards and the woods in config/langgrunn.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no). The heights are today's (Kartverket), without the harbour, the piers and the beach that came later.
The step also takes the simple trees in data/scene.json out where its tiles lie.
"""
import cv2
import numpy as np

from .files import read_config, read_json, write_json
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .paths import DATA
from .raster import Canvas, blur
from .roads import ASPHALT, GRAVEL, Road
from .terrain import wide_height
from .terrain_lattice import Lattice, even_out
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, grade_side_roads, level_yard, sample_raster

AREA = Canvas(west=850, north=1286, scale=1, width=530, height=850)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)  # for the pictures of the ground
SPACING = 2.5  # metres between the points of the tiles, on the same lines as those along the road to Horten
SHORE = .3  # metres. The land is no lower than this
SEA_BED, STEEPNESS = -5, .11  # of the shallow bays
SEA_FLOOR = np.array([112, 126, 137], "f4")  # Lab
SAND = np.array([166, 129, 138], "f4")
STONES = np.array([150, 128, 131], "f4")
SMALL_TREES = ("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)
SPRUCE_TONE = 66
BESIDE = "north1", "north2", "north4"  # the older tiles that these meet


def _clear_scene(scene, config):
    """Take the simple trees out where the tiles lie."""
    areas = [tile["area"] for tile in config["tiles"]]
    before = sum(len(scene[name]) for name, _ in SMALL_TREES)
    for name, at in SMALL_TREES:
        scene[name] = [item for item in scene[name]
                       if not any(west < item[at] < east and south < item[at + 1] < north
                                  for west, south, east, north in areas)]
    write_json(DATA / "scene.json", scene)
    print(f"{before - sum(len(scene[name]) for name, _ in SMALL_TREES)} trees taken out of scene.json")


def _ground(config):
    """The heights with one point for each metre, where the sea is, and every road with its levels."""
    heights = wide_height(*AREA.grid()).astype("f4")
    even_out(heights, AREA, config["changedSince"])
    for place in config["levelled"]:
        level_yard(heights, place, AREA)
    sea = AREA.draw_polygons([config["sea"]]) > 127
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    # today's laser shows water where the shore has moved out since, so the first metres rise evenly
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


def paint_shore(colours, config, image, heights, sea, canvas):
    """Sand and stones along the water, and the seabed."""
    beach = ~sea & (heights < 1.3) & (blur(image, 1.5) > 138)
    share = blur(beach.astype("f4"), 1.2)[..., None] * .85
    colours = colours * (1 - share) + SAND * share
    share = blur(canvas.draw_polygons(config["stony"]) / 255., 1.2)[..., None] * .8
    tones = STONES + np.dstack([image - blur(image, 6), *[np.zeros_like(image)] * 2]) * .8
    colours = colours * (1 - share) + tones * share
    share = blur(sea.astype("f4"), 1.5)[..., None]
    return colours * (1 - share) + SEA_FLOOR * share


def _plant(config, image, sea, woods, closed, rng):
    """The trees that the photo shows, and those in the settings."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    x, y, rows, columns, dark = tree_places(image, sea, woods, closed, config, lines, AREA)
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    young = AREA.draw_polygons(config["young"])[rows, columns] > 127
    trees = []
    for i in range(len(x)):
        draw = rng.random()
        if young[i]:
            kind, height = ("broadleaf" if draw < .8 else "birch"), rng.uniform(5, 8.5)
        elif in_woods[i]:
            kind = "spruce" if tone[i] < SPRUCE_TONE or draw < .35 else "birch" if draw < .6 else "broadleaf"
            height = rng.uniform(11, 18)
        else:
            kind, height = ("birch" if draw < .4 else "broadleaf"), rng.uniform(3, 7)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} trees, {int(in_woods.sum())} of them in the woods, and {len(config['planted'])} placed")
    return trees + config["planted"]


def make_verges(config, roads):
    """High grass along the edges of the roads."""
    look = config["roadside"]
    return [dict(plants=look["plants"], spacing=look["spacing"], bothSides=True, line=np.round(points[::4], 1).tolist(),
                 reach=[round(width / 2 + out, 2) for out in look["beyond"]]) for points, _, _, width in roads]


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config, scene = read_config("langgrunn"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    _clear_scene(scene, config)
    heights, sea, graded = _ground(config)
    image = read_photo("horten_1964", config["photos"], AREA)
    closed = hidden_by_houses("langgrunn", AREA)
    woods = find_woods(image, config, closed | sea, AREA)
    colours = paint_open_land(np.where(sea, 128, image), woods, closed | sea, rng)
    colours = paint_shore(colours, config, image, heights, sea, AREA)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    surfaces = {"concrete": ASPHALT, "gravel": GRAVEL}
    roads = [Road(name, line, width, surfaces[surface]) for name, line, width, surface in config["roads"]]
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, FINE, 90)
    write_json(DATA / "langgrunn-land.json", dict(
        tiles=_tiles(config, scene, heights, graded), bridges=[], ponds=[],
        trees=_plant(config, image, sea, woods, closed, rng), verges=make_verges(config, graded),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
