"""Step ``karljohansvern``: data/karljohansvern-land.json, and the pictures of the ground at the naval base in Horten.

The shore, the quays, the docks, the roads and the yards in config/karljohansvern.json were traced in the aerial photo
of 18 May 1964 (norgeibilder.no). How the heights are made is told in navy_ground.py.
"""
import cv2
import numpy as np

from .files import read_config, read_json, write_json
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .langgrunn import make_verges
from .navy_ground import navy_ground
from .paths import DATA
from .raster import Canvas, blur
from .roads import ASPHALT, GRAVEL, SETTS, Road
from .terrain_lattice import Lattice, dig_ponds
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, grade_side_roads, sample_raster

AREA = Canvas(west=1470, north=5896, scale=1, width=1200, height=1610)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)  # for the pictures of the ground
SPACING = 2.5  # metres between the points of the tiles
SEA_FLOOR = np.array([112, 126, 137], "f4")  # Lab
STONES = np.array([150, 128, 131], "f4")
SAND = np.array([166, 129, 138], "f4")
BESIDE = "lystlunden2", "kanalen1", "kanalen2", "kanalen3"  # the older tiles that these meet
CARD_TREE = 4  # metres. No tree is added closer than this to one that a house has in its own file


def _tiles(config, heights, roads):
    """The terrain of the tiles, and the finer ones around the forts."""
    def at(x, y):
        return sample_raster(heights, x, y, AREA)
    lattice = Lattice(config["lattice"], SPACING, at)
    lattice.even_roads(roads)
    beside = [tile for tile in read_json(DATA / "lystlunden-land.json")["tiles"]
              if tile["picture"] in BESIDE and not tile.get("fine")]
    tiles = [dict(lattice.fine_tile(*fine["at"], fine["half"], fine["spacing"]), picture=fine["tile"], fine=True)
             for fine in config["fine"]]
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles


def paint_shore(colours, config, image, heights, sea, canvas=AREA):
    """Sand and stones along the water, and the seabed."""
    beach = ~sea & (heights < 1.3) & (blur(image, 1.5) > 138)
    share = blur(beach.astype("f4"), 1.2)[..., None] * .85
    colours = colours * (1 - share) + SAND * share
    share = blur(canvas.draw_polygons(config["stony"]) / 255., 1.2)[..., None] * .8
    tones = STONES + np.dstack([image - blur(image, 6), *[np.zeros_like(image)] * 2]) * .8
    colours = colours * (1 - share) + tones * share
    share = blur(sea.astype("f4"), 1.)[..., None]
    return colours * (1 - share) + SEA_FLOOR * share


def _card_trees():
    """Where the houses in data/karljohansvern have trees of their own."""
    return [tree[1:3] for file in sorted((DATA / "karljohansvern").glob("*.json"))
            for tree in read_json(file).get("garden", {}).get("trees", [])]


def _plant(config, image, sea, woods, closed, rng):
    """The trees that the photo shows, and those in the settings. Most of them are tall and have leaves."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    bare = dict(config, treeless=config["treeless"] + config["stony"])
    x, y, rows, columns, dark = tree_places(image, sea, woods, closed, bare, lines, AREA)
    own = np.array(_card_trees() + [tree[1:3] for tree in config["planted"]] + [[0, 0]], float)
    trees, in_woods = [], woods[rows, columns]
    for i in range(len(x)):
        if np.hypot(*(own - [x[i], y[i]]).T).min() < CARD_TREE:
            continue
        draw = rng.random()
        if in_woods[i]:
            kind, height = ("broadleaf" if draw < .85 else "birch"), rng.uniform(9, 15)
        elif dark[rows[i], columns[i]] < 66:
            kind, height = ("broadleaf" if draw < .85 else "spruce"), rng.uniform(7, 12)
        else:
            kind, height = ("bush" if draw < .5 else "birch" if draw < .7 else "broadleaf"), rng.uniform(1.5, 6)
            height = min(height, 2.2) if kind == "bush" else max(height, 3.5)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} trees, {int(in_woods.sum())} of them in the woods, and {len(config['planted'])} placed")
    return trees + config["planted"]


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config = read_config("karljohansvern")
    rng = np.random.default_rng(1964)
    heights, sea = navy_ground(config, AREA)
    dig_ponds(heights, AREA, config["ponds"])
    roads = grade_side_roads(heights, [road[1:3] for road in config["roads"]], AREA)
    image = read_photo("", config["photos"], AREA)
    hidden = hidden_by_houses("karljohansvern", AREA, config["built"])
    woods = find_woods(image, config, hidden | sea, AREA)
    colours = paint_open_land(np.where(sea, 128, image), woods, hidden | sea, rng)
    colours = paint_shore(colours, config, image, heights, sea)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    surfaces = {"concrete": ASPHALT, "asphalt": ASPHALT, "setts": SETTS, "gravel": GRAVEL}
    laid = [Road(name, line, width, surfaces[surface]) for name, line, width, surface in config["roads"]]
    for tile in config["tiles"]:
        write_tile(config, laid, tile, colours, FINE, 86)
    write_json(DATA / "karljohansvern-land.json", dict(
        tiles=_tiles(config, heights, roads), bridges=[], ponds=config["ponds"],
        trees=_plant(config, image, sea, woods, hidden, rng), verges=make_verges(config, roads),
        **{name: config[name] for name in ("quays", "docks", "fences", "bushRows", "poleLines")}))
    return image, woods, heights
