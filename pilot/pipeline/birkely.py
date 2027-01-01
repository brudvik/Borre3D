"""Step ``birkely``: data/birkely-land.json, and the picture of the ground around the cottages by Birkelyveien.

The shore, the track and the woods in config/birkely.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no). The heights are today's (Kartverket). The tile lies between the one along the road to Horten and the
ones at Langgrunn, and the sea. The step also takes the simple trees in data/scene.json out where it lies.
"""
import cv2
import numpy as np

from .files import read_config, read_json, write_json
from .karljohansvern import paint_shore
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .langgrunn import SEA_BED, SHORE, SMALL_TREES, SPACING, SPRUCE_TONE, STEEPNESS, make_verges
from .paths import DATA
from .raster import Canvas
from .roads import GRAVEL, Road
from .terrain import wide_height
from .terrain_lattice import Lattice
from .terrain_seams import join_seams
from .west_terrain import dense, grade_side_roads, sample_raster

AREA = Canvas(west=870, north=496, scale=1, width=400, height=300)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)  # for the picture of the ground


def _clear_scene(scene, tile):
    """Take the simple trees out where the tile lies."""
    west, south, east, north = tile["area"]
    before = sum(len(scene[name]) for name, _ in SMALL_TREES)
    for name, at in SMALL_TREES:
        scene[name] = [item for item in scene[name]
                       if not (west < item[at] < east and south < item[at + 1] < north)]
    write_json(DATA / "scene.json", scene)
    print(f"{before - sum(len(scene[name]) for name, _ in SMALL_TREES)} trees taken out of scene.json")


def _ground(config):
    """The heights with one point for each metre, where the sea is, and the track with its levels."""
    heights = wide_height(*AREA.grid()).astype("f4")
    sea = AREA.draw_polygons([config["sea"]]) > 127
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    lowest = SHORE + np.minimum(from_water * .1, .9)
    heights = np.where(sea, np.maximum(-.1 - from_shore * STEEPNESS, SEA_BED), np.maximum(heights, lowest))
    roads = grade_side_roads(heights, [road[1:3] for road in config["roads"]], AREA)
    return heights.astype("f4"), sea, roads


def _tile(config, scene, heights, roads):
    """The terrain of the tile, joined to the tiles beside it."""
    lattice = Lattice(config["lattice"], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(roads)
    grid = lattice.tile(*config["tiles"][0]["area"])
    beside = [tile for tile in scene["westTiles"] if tile["picture"] == "north1" and not tile.get("fine")]
    beside += [tile for tile in read_json(DATA / "langgrunn-land.json")["tiles"] if tile["picture"] == "langgrunn2"]
    join_seams(grid, beside, keep=[], margin=-.01)
    return dict(grid, picture=config["tiles"][0]["name"])


def _card_trees():
    """Where the houses in data/borre have trees of their own."""
    return [tree[1:3] for file in sorted((DATA / "borre").glob("*.json"))
            for tree in read_json(file).get("garden", {}).get("trees", [])]


def _plant(config, image, sea, woods, closed, rng):
    """The trees that the photo shows. The dark ones are spruces and pines."""
    lines = [(dense(line)[0], width / 2) for line, width in [road[1:3] for road in config["roads"]]]
    x, y, rows, columns, dark = tree_places(image, sea, woods, closed, config, lines, AREA)
    own = np.array(_card_trees(), float)
    trees = []
    for i in range(len(x)):
        if np.hypot(*(own - [x[i], y[i]]).T).min() < 3:
            continue
        draw = rng.random()
        if woods[rows[i], columns[i]]:
            dark_wood = dark[rows[i], columns[i]] < SPRUCE_TONE or draw < .4
            kind = ("spruce" if draw < .7 else "pine") if dark_wood else "broadleaf" if draw < .8 else "birch"
            height = rng.uniform(10, 17)
        else:
            kind, height = ("birch" if draw < .35 else "broadleaf"), rng.uniform(3, 6.5)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} trees")
    return trees


def run():
    """Write the terrain, the trees and the picture of the tile."""
    config, scene = read_config("birkely"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    _clear_scene(scene, config["tiles"][0])
    heights, sea, graded = _ground(config)
    image = read_photo("", config["photos"], AREA)
    closed = hidden_by_houses("borre", AREA)
    woods = find_woods(image, config, closed | sea, AREA)
    colours = paint_open_land(np.where(sea, 128, image), woods, closed | sea, rng)
    colours = paint_shore(colours, config, image, heights, sea, AREA)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    roads = [Road(name, line, width, GRAVEL) for name, line, width in config["roads"]]
    write_tile(config, roads, config["tiles"][0], colours, FINE, 88)
    write_json(DATA / "birkely-land.json", dict(
        tiles=[_tile(config, scene, heights, graded)], bridges=[], ponds=[],
        trees=_plant(config, image, sea, woods, closed, rng), verges=make_verges(config, graded),
        fences=[], bushRows=[], poleLines=[]))
