"""Step ``apenes``: data/apenes-land.json, and the picture of the ground around the petrol station at Apenes.

The station of Ryes Auto Service stood by the road from Horten to Falkensten, 900 metres north of the rest of the town.
The roads, yards and houses in config/apenes.json were traced in the aerial photo of 18 May 1964 (norgeibilder.no). The
colours of the houses are from Widerøe's photo of 19 July 1960. The heights are those of today (Kartverket), evened out
where the new main road to Løvøya was dug beside the station.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

from .files import pack_heights, read_config, read_json, unpack_heights, write_json
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .paths import DATA, TERRAIN_MODELS
from .raster import Canvas, blur
from .roads import ASPHALT, GRAVEL, Road
from .terrain_lattice import Lattice, even_out
from .terrain_seams import join_seams
from .west_terrain import grade_side_roads, level_yard, sample_raster

FOLDER = "1964_apenes"
LASER_FILE = "dtm1_utm33_241900_6596180_660x400.tif"
AREA = Canvas(west=-80, north=5110, scale=1, width=540, height=310)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)
LASER = Canvas(west=-199.5, north=5149.5, scale=1, width=660, height=400)  # the points are in the middle of their cells
SPACING = 2
MAX_TREES = 1500
ORCHARD_SHARE = .3  # of the gardens: the darkest part, where a tree may stand
SPRUCE_TONE = 74
OPEN_LAND = -170, 4780, 459, 5125  # west, south, east and north of the open land in the coarse terrain
TRODDEN = np.array([112, 133, 147], "f4")  # Lab: earth under the old trees, where people walk
BELOW = 1.5  # metres from the ground of the tile down to the coarse terrain under it


def _ground(config):
    """The heights with one point for each metre, and every road as points, angles, levels and width."""
    laser = np.array(Image.open(TERRAIN_MODELS / LASER_FILE)).astype("f4")
    heights = sample_raster(laser, *AREA.grid(), LASER).astype("f4")
    even_out(heights, AREA, config["changedSince"])
    for place in config["levelled"]:
        level_yard(heights, place, AREA)
    main = config["mainRoad"]
    roads = grade_side_roads(heights, [(main["line"], main["width"]), *(road[1:3] for road in config["roads"])], AREA)
    for place in config["levelled"][1:]:  # the upper yard, and the floor of the station, which is dug into the slope
        level_yard(heights, place, AREA)
    return heights, roads


def _open_coarse_ground(scene, heights, tiles):
    """Take away the wood that the coarse terrain shows as higher ground. In 1964, there were gardens and meadows."""
    grid = scene["wideTerrain"]
    laser = np.array(Image.open(TERRAIN_MODELS / LASER_FILE)).astype("f4")
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    inside = lambda west, south, east, north: (x > west) & (x < east) & (y > south) & (y < north)
    bare = np.where(inside(AREA.west, AREA.north - AREA.height, AREA.west + AREA.width, AREA.north),
                    sample_raster(heights, x, y, AREA), sample_raster(laser, x, y, LASER))
    for tile in tiles:
        bare -= inside(*tile["area"]) * BELOW
    before = unpack_heights(grid) / 100.
    grid["h"] = pack_heights(np.where(inside(*OPEN_LAND) & (before > .5), bare, before))
    write_json(DATA / "scene.json", scene)


def _orchards(config, image, closed, lines, rng):
    """More fruit trees and berry bushes, in the darkest spots of the gardens that the colour photo of 1960 shows."""
    ground = AREA.draw_polygons(config["orchards"]) > 127
    ground &= ~closed & (AREA.draw_polygons([yard[0] for yard in config["yards"]] + config["treeless"]) < 127)
    contrast = blur(image, 1.2) - blur(image, 12) + rng.normal(size=image.shape) * 1.5
    trees, places = [], np.empty((0, 2))
    for cell in np.argsort(np.where(ground, contrast, 1e3), axis=None)[:int(ground.sum() * ORCHARD_SHARE)]:
        row, column = divmod(int(cell), image.shape[1])
        place = np.array([AREA.west + column + .5, AREA.north - row - .5])
        if len(places) and np.hypot(*(places - place).T).min() < rng.uniform(3.6, 6.5):
            continue
        if min(cKDTree(points).query(place)[0] - half for points, half in lines) < 1.8:
            continue
        places = np.vstack([places, place])
        draw = rng.random()
        kind = "appleInBloom" if draw < .42 else "fruit" if draw < .8 else "broadleaf"
        trees.append([kind, *np.round(place, 1).tolist(), round(float(rng.uniform(2.6, 5.2)), 1)])
    return trees


def _plant(config, image, woods, closed, roads, rng):
    """The trees that the photo shows: fruit trees in the gardens, and a mixed wood on the slope."""
    lines = [(points, width / 2) for points, _, _, width in roads]
    x, y, rows, columns, dark = tree_places(image, np.zeros_like(woods), woods, closed, config, lines, AREA)
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    in_garden = AREA.draw_polygons(config["gardens"])[rows, columns] > 127
    away = np.hypot(x - config["seenFrom"][0], y - config["seenFrom"][1])
    trees = []
    for i in np.argsort(away + rng.random(len(x)) * 120)[:MAX_TREES]:
        draw = rng.random()
        if in_garden[i]:
            kind, height = "appleInBloom" if draw < .5 else "fruit" if draw < .85 else "birch", rng.uniform(3, 5)
        elif in_woods[i]:
            kind = "spruce" if draw < (.75 if tone[i] < SPRUCE_TONE else .35) else "birch"
            height = rng.uniform(8, 14)
        else:
            kind, height = "birch" if draw < .7 else "broadleaf", rng.uniform(3, 7)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    trees += _orchards(config, image, closed, lines, rng)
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
    """Write the terrain, the houses and the trees, and the picture of the ground."""
    config, scene = read_config("apenes"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    heights, graded = _ground(config)
    image = read_photo(FOLDER, config["photos"], AREA)
    houses = config["houses"]
    closed = hidden_by_houses("horten", AREA, [house[:6] + [house[6]] for house in houses])
    woods = find_woods(image, config, closed, AREA)
    colours = paint_open_land(image, woods, closed, rng)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    share = blur(FINE.draw_polygons(config["trodden"]) / 255., 2.5)
    share *= np.clip(.62 + blur(rng.normal(size=share.shape).astype("f4"), 5) * 3.5, .2, .95)
    colours = colours * (1 - share[..., None]) + TRODDEN * share[..., None]
    main = config["mainRoad"]
    roads = [Road("hovedveien", main["line"], main["width"], ASPHALT)]
    roads += [Road(name, line, width, ASPHALT if surface else GRAVEL)
              for name, line, width, *surface in config["roads"]]
    lattice = Lattice([-68, 4800, 460, 5108], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(graded)
    _open_coarse_ground(scene, heights, config["tiles"])
    tiles = []
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, FINE, 88)
        grid = lattice.tile(*tile["area"])
        join_seams(grid, [scene["wideTerrain"]])
        tiles.append(dict(grid, picture=tile["name"]))
    write_json(DATA / "apenes-land.json", dict(
        tiles=tiles, bridges=[], ponds=[], houses=houses, trees=_plant(config, image, woods, closed, graded, rng),
        verges=_verges(config, graded), **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
