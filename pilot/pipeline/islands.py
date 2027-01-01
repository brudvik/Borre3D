"""Step ``islands``: data/islands-land.json, and the pictures of the ground on Løvøya, Mellomøya, Østøya and Vealøs.

The roads, the yards, the fields and what has changed since were traced in the aerial photo of 18 May 1964
(norgeibilder.no) and are in config/islands.json. How the heights are made is told in island_ground.py.
"""
import cv2
import numpy as np

from .files import read_config, read_json, write_json
from .island_ground import dig_plots, island_ground, north_coast
from .karljohansvern import paint_shore
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .langgrunn import make_verges
from .paths import DATA
from .raster import Canvas
from .roads import ASPHALT, GRAVEL, Road
from .terrain_lattice import Lattice, dig_ponds
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, grade_side_roads, sample_raster

AREA = Canvas(west=-1110, north=7996, scale=1, width=3660, height=2120)
FINE = Canvas(AREA.west, AREA.north, 1.6, round(AREA.width * 1.6), round(AREA.height * 1.6))
SPACING = 2.5  # metres between the points of the tiles, on the same lines as those at Karljohansvern
WOOD_STEP = 7  # metres. In the woods there is one tree in a square of this size
CONIFER_TONE = 78  # in the photo, the crowns of spruce and pine are darker than this, for the other trees stood bare
LOWEST_ROOT = .9  # metres above zero. No tree stands lower, for the sea would reach it


def _tiles(config, heights, roads):
    """The terrain of the tiles, and the finer ones."""
    lattice = Lattice(config["lattice"], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(roads)
    beside = [tile for tile in read_json(DATA / "karljohansvern-land.json")["tiles"]
              if tile["picture"] == "karljohansvern6" and not tile.get("fine")]
    tiles = [dict(lattice.fine_tile(*fine["at"], fine["half"], fine["spacing"]), picture=fine["tile"], fine=True)
             for fine in config["fine"]]
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles


def _thin_out(x, y, woods, rng):
    """Which trees to keep: in the woods the first one in every square."""
    order = rng.permutation(len(x))
    squares = np.c_[x[order] // WOOD_STEP, y[order] // WOOD_STEP]
    _, first = np.unique(squares, axis=0, return_index=True)
    keep = ~woods
    keep[order[first]] = True
    return keep


def _plant(config, image, sea, woods, closed, heights, rng):
    """The trees that the photo shows, and those in the settings. The dark crowns are pines and spruces."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    ponds = [pond["outline"] for pond in config["ponds"]]
    bare = dict(config, treeless=config["treeless"] + config["stony"] + ponds)
    x, y, rows, columns, dark = tree_places(image, sea, woods, closed, bare, lines, AREA)
    keep = _thin_out(x, y, woods[rows, columns], rng)
    keep &= heights[rows, columns] > LOWEST_ROOT
    x, y, rows, columns = x[keep], y[keep], rows[keep], columns[keep]
    tone, in_woods = dark[rows, columns], woods[rows, columns]
    high, leafy = [AREA.draw_polygons(config[name])[rows, columns] > 127 for name in ("pines", "leafy")]
    trees = []
    for i in range(len(x)):
        draw = rng.random()
        # where the wood was bare in May, the dark spots are mostly the shadows of trees without leaves
        if draw < .12 if leafy[i] and not high[i] else tone[i] < CONIFER_TONE:
            kind = "pine" if draw < (.75 if high[i] else .3) else "spruce"
            height = rng.uniform(9, 16)
        else:
            kind, height = ("broadleaf" if draw < .7 else "birch"), rng.uniform(7, 14)
        if not in_woods[i]:
            height *= .7
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} trees, {int(in_woods.sum())} of them in the woods, and {len(config['planted'])} placed")
    return trees + config["planted"]


def run():
    """Write the terrain and the trees, and the pictures of the tiles and of the coast."""
    config = read_config("islands")
    rng = np.random.default_rng(1964)
    heights, sea = island_ground(config, AREA)
    dig_ponds(heights, AREA, config["ponds"])
    roads = grade_side_roads(heights, [road[1:3] for road in config["roads"]], AREA)
    image = read_photo("", config["photos"], AREA)
    hidden = hidden_by_houses("islands", AREA, config["built"])
    woods = find_woods(image, config, hidden | sea, AREA)
    colours = paint_open_land(np.where(sea, 128, image), woods, hidden | sea, rng)
    colours = paint_shore(colours, config, image, heights, sea, AREA)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    colours = dig_plots(colours, config["plots"], FINE)
    surfaces = {"concrete": ASPHALT, "gravel": GRAVEL}
    laid = [Road(name, line, width, surfaces[surface]) for name, line, width, surface in config["roads"]]
    for tile in config["tiles"]:
        write_tile(config, laid, tile, colours, FINE, 82)
    coast = north_coast(config, read_json(DATA / "solhoiden-land.json")["around"],
                        read_json(DATA / "scene.json")["wideTerrain"])
    write_json(DATA / "islands-land.json", dict(
        tiles=_tiles(config, heights, roads), coast=coast, bridges=[], ponds=config["ponds"],
        trees=_plant(config, image, sea, woods, hidden, heights, rng), verges=make_verges(config, roads),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
