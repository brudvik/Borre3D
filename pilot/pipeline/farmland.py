"""What the steps ``adal``, ``skoppum_north``, ``south_shore``, ``kjaer`` and ``nykirke`` have in common: farmland and
woods where the ground, the roads and the trees are made from an aerial photo of one pixel for each metre and the laser
heights of today."""
from dataclasses import dataclass
from typing import Callable

import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, read_json, write_json
from .land_photo import hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .langgrunn import make_verges, paint_shore
from .paths import DATA
from .raster import Canvas, blur
from .roads import GRAVEL, Road
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, sample_raster

SPACING = 2.5  # metres between the points of the tiles
SMALL_TREES = ("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)
ALONE_STEP, OPEN_STEP, WOOD_STEP = 6, 9, 20  # metres. One tree in a square of this size
EDGE = 24  # metres from the open land or a road where the wood is as dense as it was
CROWN_TONE = 84  # in the photo, the shadows in a wood are darker than this
CROWNS, DARK_SHARE = 10.5, .22  # how uneven a wood is, seen without the grain of the film, and how much of it is dark
GLADE = 500  # square metres. Smaller openings in a wood are not seen
SPRUCE_TONE = 78  # in the photo, the crowns of spruce are darker than this, for the other trees stood bare
DITCH_REACH, IN_DITCHES = 6, .15  # metres along a dark line to both sides, and how many of its spots that are trees
FINE, FINE_HALF, BRIDGE_GAP = .5, 30, 20  # metres between the points at a bridge, and how far the fine ground goes
GARDEN_TREE = 4  # metres from a tree in the file of a house where the photo shows that same tree


@dataclass
class Farmland:
    """One area: the name of its settings and of its file, and what is different from the other areas."""

    name: str
    photos: str  # the folder with the photos
    area: Canvas
    laser: Callable  # heights of today at any points: x, y, and "dtm" for bare ground or "dom" with trees and houses
    ground: Callable  # from settings and canvas to heights, and every road as points, angles, level and width
    tracks: dict  # lines of the railways here, by the name they have in data/scene.json
    houses: tuple  # folders with houses
    beside: tuple  # other files with ground that the tiles lie beside
    has_clearings: bool = False  # the fields lie one by one in the woods
    passing: tuple = ()  # tracks from other steps, that trees are kept away from
    banks: Callable = lambda trees, *_: trees  # trees, woods, canvas and tiles to the trees with those by a brook
    spacing: float = SPACING
    coarse: tuple = ()  # more coarse grids that the edges meet, besides the wide landscape
    bridged: Callable = None  # from settings, heights and roads to heights that open below bridges, and the bridges


def _clear_scene(scene, config, place):
    """Take the simple trees out where the tiles lie, and the simple houses where the settings have better ones. Write
    the scene only if something goes."""
    gone = 0
    for name, at in (*SMALL_TREES, *([("farHouses", 0)] if "simpleHouses" in config else [])):
        x, y = np.array([item[at:at + 2] for item in scene[name]], float).T
        hidden = np.any([(x > w) & (x < e) & (y > s) & (y < n)
                         for w, s, e, n in (tile["area"] for tile in config["tiles"])], axis=0)
        scene[name] = [item for item, inside in zip(scene[name], hidden) if not inside]
        gone += int(hidden.sum())
    if gone or any(scene.get(name) != line for name, line in place.tracks.items()):
        scene.update(place.tracks)
        write_json(DATA / "scene.json", scene)
    print(f"{gone} trees and houses taken out of scene.json")


def _find_woods(image, config, closed, place):
    """Where trees stand so close that the photo shows no ground. Dark pasture is as dark as they are, but even."""
    soft = blur(image, 1.4)
    uneven = np.sqrt(np.maximum(blur(soft * soft, 7) - blur(soft, 7) ** 2, 0))
    woods = (uneven > CROWNS) & (blur((soft < CROWN_TONE).astype("f4"), 7) > DARK_SHARE)
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((13, 13), np.uint8))
    woods = cv2.morphologyEx(woods, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    count, parts, sizes, _ = cv2.connectedComponentsWithStats(1 - woods, connectivity=4)
    small = np.arange(count)[sizes[:, cv2.CC_STAT_AREA] < GLADE]
    woods = (woods > 0) | np.isin(parts, small[small > 0])
    woods |= place.area.draw_polygons(config["wooded"]) > 127
    return woods & ~closed & ~(place.area.draw_polygons(config["treeless"]) > 127)


def _area_of(grid):
    """The west, south, east and north of a grid in metres."""
    east = grid["x0"] + (grid["nx"] - 1) * grid["d"]
    return grid["x0"], grid["y0"] - (grid["ny"] - 1) * grid["d"], east, grid["y0"]


def _tiles(config, scene, heights, roads, place):
    """The terrain of the tiles, the fine ones at the bridges first, and the bridges."""
    height_at, bridges = (lambda x, y: sample_raster(heights, x, y, place.area)), []
    if place.bridged:
        height_at, bridges = place.bridged(config, heights, roads)
    lattice = Lattice(config["lattice"], place.spacing, height_at)
    lattice.even_roads(roads, config["crossings"] + [[*bridge["at"], BRIDGE_GAP] for bridge in bridges])
    others = [tile for name in place.beside for tile in read_json(DATA / f"{name}-land.json")["tiles"]]
    beside = [tile for tile in scene["westTiles"] + others
              if not tile.get("fine") and tile["x0"] < place.area.west + place.area.width + 500]
    # where sharper tiles lie beside these, the coarse grids say nothing about the seam
    sharper = areas_beside([dict(area=_area_of(tile)) for tile in others if not tile.get("fine")])
    tiles = []
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, [*place.coarse, scene["wideTerrain"], scene["aasgaardstrandTerrain"]],
                   keep=[*others, *sharper])
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    for bridge in bridges:
        x, y = np.round(bridge["at"])
        parent = next(tile["name"] for tile in config["tiles"]
                      if tile["area"][0] < x < tile["area"][2] and tile["area"][1] < y < tile["area"][3])
        tiles.insert(0, dict(lattice.fine_tile(x, y, FINE_HALF, FINE), picture=parent, fine=True))
    return tiles, bridges


def _first_in_squares(x, y, step, order):
    """The first tree in every square of a grid, in the given order."""
    _, first = np.unique(np.c_[x[order] // step, y[order] // step], axis=0, return_index=True)
    return order[first]


def _in_ditch(dark, rows, columns):
    """Which dark spots are part of a dark line: ditches and banks in the shade, and not single trees."""
    line = np.zeros(len(rows), bool)
    for angle in np.arange(0, np.pi, np.pi / 8):
        step = np.rint(np.array([np.sin(angle), np.cos(angle)]) * DITCH_REACH).astype(int)
        ends = [dark[np.clip(rows + sign * step[0], 0, dark.shape[0] - 1),
                     np.clip(columns + sign * step[1], 0, dark.shape[1] - 1)] for sign in (-1, 1)]
        line |= np.maximum(*ends) < dark[rows, columns] + 14
    return line


def _houses(place, config):
    """The boxes of the houses in the area and around it."""
    return [building["box"] for folder in place.houses for file in (DATA / folder).glob("*.json")
            for building in read_json(file)["buildings"]] + config.get("simpleHouses", [])


def _outside(areas, x, y):
    """Which places are outside all of these areas."""
    return ~np.any([(x > w - 2) & (x < e + 2) & (y > s - 2) & (y < n + 2) for w, s, e, n in areas], axis=0)


def _garden_trees(place):
    """The places of the trees in the files of the houses."""
    return [tree[1:3] for folder in place.houses for file in (DATA / folder).glob("*.json")
            for tree in read_json(file).get("garden", {}).get("trees", [])]


def _plant(config, image, woods, closed, rng, place):
    """The trees that the photo shows, and those in the settings. Deep in the woods there are fewer, for nobody sees
    them."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    lines += [(dense(line)[0], 4.5) for line in (*place.tracks.values(), *place.passing)]
    x, y, rows, columns, dark = tree_places(image, np.zeros_like(woods), woods, closed, config, lines, place.area)
    apart = cKDTree(_garden_trees(place)).query(np.c_[x, y])[0] > GARDEN_TREE
    x, y, rows, columns = (values[apart] for values in (x, y, rows, columns))
    beyond = _outside([tile["area"] for tile in config["tiles"]], x, y)
    beside = [_area_of(tile) for name in place.beside for tile in read_json(DATA / f"{name}-land.json")["tiles"]]
    beside += [_area_of(tile) for tile in read_json(DATA / "scene.json")["westTiles"]]
    keep = ~beyond | (woods[rows, columns] & _outside(beside, x, y))
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    keep = ~_in_ditch(dark, rows, columns) | (rng.random(len(x)) < IN_DITCHES) | woods[rows, columns]
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    ways = np.zeros(place.area.shape, np.uint8)
    for points, _ in lines:
        ways |= (place.area.stroke(points[::3], 4) > .5).astype(np.uint8)
    depth = cv2.distanceTransform((woods & (ways == 0)).astype(np.uint8), cv2.DIST_L2, 5)[rows, columns]
    order = rng.permutation(len(x))
    near, deep = order[(depth[order] > 0) & (depth[order] < EDGE)], order[depth[order] >= EDGE]
    kept = np.r_[_first_in_squares(x, y, ALONE_STEP, order[depth[order] == 0]),
                 _first_in_squares(x, y, OPEN_STEP, near),
                 _first_in_squares(x, y, WOOD_STEP, deep)]
    today = np.max([place.laser(x[kept] + dx, y[kept] + dy, "dom") for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= place.laser(x[kept], y[kept])
    trees = []
    for i, high in zip(kept, today):
        draw, in_woods = rng.random(), depth[i] > 0
        if in_woods:
            spruce = dark[rows[i], columns[i]] < SPRUCE_TONE or draw < .3
            kind = "spruce" if spruce else "birch" if draw < .5 else "broadleaf"
            height = rng.uniform(11, 18) if spruce else rng.uniform(8, 14)
        else:
            kind = "birch" if draw < .25 else "broadleaf"
            height = min(.7 * high, 13) if high > 12 else rng.uniform(3, 7)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    trees = place.banks(trees, woods, place.area, config["tiles"])
    print(f"{len(trees)} of {len(x)} trees, {len(near)} near an edge, {len(deep)} deep in the woods")
    return trees + config.get("planted", [])


def make_farmland(place):
    """Write the terrain and the trees, and the pictures of the tiles."""
    config, scene = read_config(place.name), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    _clear_scene(scene, config, place)
    heights, graded = place.ground(config, place.area)
    image = read_photo(place.photos, config["photos"], place.area)
    simple = config.get("simpleHouses", [])
    closed = np.any([hidden_by_houses(folder, place.area, simple) for folder in place.houses], axis=0)
    seas = config.get("seas", [config["sea"]] if "sea" in config else [])
    sea = place.area.draw_polygons(seas) > 127
    ponds = config.get("ponds", [])
    closed |= sea | (place.area.draw_polygons([pond["outline"] for pond in ponds]) > 127)
    woods = _find_woods(image, config, closed, place)
    fill = float(image[~woods & ~closed].mean()) if place.has_clearings else 0.
    colours = paint_open_land(np.where(sea, 128, image), woods, closed, rng, fill)
    if seas:
        colours = paint_shore(colours, config, image, heights, sea, place.area)
    roads = [Road(name, line, width, *(surface or [GRAVEL])) for name, line, width, *surface in config["roads"]]
    tiles, bridges = _tiles(config, scene, heights, graded, place)
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, place.area, houses=_houses(place, config), bridges=bridges)
    narrow = [road for road in graded if road[3] >= 2.9]
    write_json(DATA / f"{place.name}-land.json", dict(
        tiles=tiles, bridges=bridges, ponds=ponds, houses=config.get("simpleHouses", []),
        trees=_plant(config, image, woods, closed, rng, place), verges=make_verges(config, narrow),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
