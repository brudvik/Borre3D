"""Step ``solhoiden``: data/solhoiden-land.json, and the pictures of the ground around Solhøiden Turisthytte.

The hotel stood in the woods on the hill between Skoppum and Nykirke, north of the rest of the model. There is one
detailed tile where people can walk, and a coarse grid for what is seen from there: the woods, the fields and
Frebergsvik. The roads, yards and lawns in config/solhoiden.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no). The heights are those of today (Kartverket), evened out where a quarry was dug and a yard was filled
after the hotel burnt.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_opening
from scipy.spatial import cKDTree

from .files import read_config, read_json, terrain_grid, unpack_heights, write_json, write_jpeg
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .paths import DATA, TERRAIN_MODELS
from .raster import Canvas, blur
from .roads import ASPHALT, GRAVEL, Road
from .terrain_lattice import Lattice, even_out
from .west_terrain import dense, grade_side_roads, level_yard, sample_raster

FOLDER = "1964_solhoiden"
AREA = Canvas(west=-3320, north=6480, scale=1, width=580, height=420)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)
# the points of the two height models are in the middle of their cells
LASER = Canvas(west=-3499.5, north=6619.5, scale=1, width=900, height=700)
FAR_LASER = Canvas(west=-4295, north=7165, scale=.1, width=270, height=140)
FAR_PIXEL = 1.6  # metres in the picture of the land around
SPACING = 2
MAX_TREES = 2600
SPRUCE_TONE = 74
PINE_SHADE = 13  # grey tones that the photo is darkened by: pines are thinner than the trees the search was made for
CANOPY = 9  # metres that the ground of the coarse grid is raised in the woods
SEA_BED = -3
SEA = np.array([70, 122, 118], "f4")  # Lab. The page draws the water itself, above this


def _laser(name, canvas):
    """A height model from Kartverket, without the points that have no value."""
    heights = np.nan_to_num(np.array(Image.open(TERRAIN_MODELS / name)).astype("f4"), nan=SEA_BED)
    assert heights.shape == canvas.shape, name
    return np.where((heights < -5) | (heights > 400), SEA_BED, heights)


def _ground(config):
    """The heights with one point for each metre, and every road as points, angles, levels and width."""
    laser = _laser("dtm1_utm33_238600_6597350_900x700.tif", LASER)
    heights = sample_raster(laser, *AREA.grid(), LASER).astype("f4")
    even_out(heights, AREA, config["changedSince"])
    for place in config["levelled"]:
        level_yard(heights, place, AREA)
    main = config["mainRoad"]
    lines = [(main["line"], main["width"]), *(road[1:] for road in config["roads"])]
    roads = grade_side_roads(heights, lines, AREA)
    for place in config["levelled"][:2]:  # the walls of the hotel stand on these
        level_yard(heights, place, AREA)
    return heights, roads


def _around(config, scene):
    """The coarse grid, with the woods as higher ground, and its picture."""
    place = config["around"]
    west, north, spacing = place["west"], place["north"], place["spacing"]
    columns, rows = place["columns"], place["rows"]
    x, y = np.meshgrid(west + spacing * np.arange(columns), north - spacing * np.arange(rows))
    laser = _laser("dtm10_utm33_237800_6597200_270x140.tif", FAR_LASER)
    land = binary_opening(laser > .6, np.ones((3, 3)))
    heights = sample_raster(np.where(land, laser, SEA_BED).astype("f4"), x, y, FAR_LASER)
    size = round((columns - 1) * spacing / FAR_PIXEL), round((rows - 1) * spacing / FAR_PIXEL)
    canvas = Canvas(west, north, 1 / FAR_PIXEL, *size)
    image = read_photo(FOLDER, config["photos"][:1], canvas)
    image[canvas.draw_polygons(config["buttons"]) > 0] = 80  # the buttons of the web page, most of them over woods
    water = cv2.resize(land.astype("f4"), None, fx=10 / FAR_PIXEL, fy=10 / FAR_PIXEL)
    water = cv2.warpAffine(water, np.array([[1, 0, (FAR_LASER.west - 5 - west) / FAR_PIXEL],
                                            [0, 1, (north - FAR_LASER.north - 5) / FAR_PIXEL]], "f4"), size) < .5
    woods = blur((image < 106).astype("f4"), 5) > .42
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)) > 0
    woods &= ~water
    colours = paint_open_land(np.where(water, 128, image), woods, water, np.random.default_rng(1964))
    colours = np.where(water[..., None], SEA, colours)
    picture = cv2.cvtColor(np.clip(colours, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{place['picture']}.jpg", picture, 80)
    density = cv2.remap(blur(woods.astype("f4"), 8), *(at.astype("f4") for at in canvas.fractions(x, y)),
                        cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    heights += np.clip((density - .45) / .4, 0, 1) * CANOPY
    # along the southern edge it meets the coarse grid of the rest of the model
    wide = scene["wideTerrain"]
    at = np.clip(((x[-1] - wide["x0"]) / wide["d"]).round().astype(int), 0, wide["nx"] - 1)
    edge = unpack_heights(wide)[0, at] / 100
    heights[-1], heights[-2] = edge, heights[-2] * .5 + edge * .5
    return dict(terrain_grid(west, north, columns, rows, spacing, heights), picture=place["picture"])


def _plant(config, image, woods, closed, roads, rng):
    """The trees that the photo shows: most of them conifers, drawn as spruces."""
    lines = [(points, width / 2) for points, _, _, width in roads]
    x, y, rows, columns, dark = tree_places(image, np.zeros_like(woods), woods, closed, config, lines, AREA)
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    hotel = np.hypot(x - config["seenFrom"][0], y - config["seenFrom"][1])
    order = np.argsort(hotel + rng.random(len(x)) * 120)[:MAX_TREES]
    trees = []
    for i in order:
        draw = rng.random()
        if in_woods[i]:
            kind = "spruce" if draw < (.95 if tone[i] < SPRUCE_TONE else .8) else "birch"
            height = rng.uniform(8, 15)
        else:
            kind, height = ("spruce" if draw < .6 else "birch"), rng.uniform(3, 8)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    placed = config["planted"]
    keep = cKDTree([tree[1:3] for tree in placed])
    trees = [tree for tree in trees if keep.query(tree[1:3])[0] > 2]
    print(f"{len(trees)} of {len(x)} trees, and {len(placed)} placed by hand")
    return trees + placed


def _verges(config, roads):
    """High grass along the edges of the roads."""
    look = config["verges"]
    return [dict(plants=look["plants"], spacing=look["spacing"], bothSides=True, line=np.round(points[::5], 1).tolist(),
                 reach=[round(width / 2 + out, 2) for out in look["beyond"]]) for points, _, _, width in roads]


def run():
    """Write the terrain and the trees, and the pictures of the ground."""
    config, scene = read_config("solhoiden"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    heights, graded = _ground(config)
    image = read_photo(FOLDER, config["photos"], AREA)
    closed = hidden_by_houses("nykirke", AREA)
    shaded = image - PINE_SHADE
    woods = find_woods(shaded, config, closed, AREA)
    colours = paint_open_land(image, woods, closed, rng)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    main = config["mainRoad"]
    roads = [Road("hovedveien", main["line"], main["width"], ASPHALT)]
    roads += [Road(name, line, width, GRAVEL) for name, line, width in config["roads"]]
    lattice = Lattice([-3310, 6070, -2750, 6470], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(graded)
    tiles = []
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, FINE, 90)
        tiles.append(dict(lattice.tile(*tile["area"]), picture=tile["name"]))
    write_json(DATA / "solhoiden-land.json", dict(
        tiles=tiles, around=_around(config, scene), bridges=[], ponds=[],
        trees=_plant(config, shaded, woods, closed, graded, rng), verges=_verges(config, graded),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
