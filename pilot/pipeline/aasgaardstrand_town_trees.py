"""Trees and scrub in Åsgårdstrand, one by one from the aerial photo of the summer of 1960.

Part of the step ``landscape``. The general search in aasgaardstrand.py looks for the tall trees along the road. In the
town, the gardens, the scrub on Bakkeåsen and the spruce in the north are what gives the place its character, so the
photo is read at half a metre here. The houses that were measured one by one hide their own shadows from the search.
"""
from functools import lru_cache

import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .aasgaardstrand_photo import ROUTE, route_photo
from .files import read_json
from .paths import DATA
from .raster import blur
from .west_terrain import dense

TOWN_AREA = -430, -4500, 960, -2440  # west, south, east, north
SHADOW = np.array([-.62, .78])  # where shadows fall in the photo; they are about as long as the object is high
DEEP = -3000, 25  # north of this, and this many metres inside the wood, only every other tree is planted
DARKER = 15  # how much darker than the surroundings a bush is
MAX_TOWN_TREES = 13000


@lru_cache(maxsize=1)
def _town_files():
    """The houses of the town, as they were measured one by one."""
    return [read_json(path) for path in sorted((DATA / "aasgaardstrand").glob("[0-9]*.json"))]


def _corners(box, move=(0, 0)):
    """The corners of a building in metres, with room for the eaves."""
    x, y, heading, length, width = box[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + 1.2, width / 2 + 1.2
    return [(x + move[0] + cos * u * half - sin * v * across, y + move[1] + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _hidden(files, far_houses):
    """Where the buildings and their shadows lie."""
    boxes = [(building["box"], building["box"][-1]) for file in files for building in file["buildings"]]
    boxes += [(house, 7) for house in far_houses if in_town(house[0], house[1])]
    outlines = [_corners(box, SHADOW * step) for box, high in boxes for step in np.arange(0, high + 1, 1.5)]
    return ROUTE.draw_polygons(outlines) > 127


def in_town(x, y):
    """Whether a place is in the area that this file looks after."""
    west, south, east, north = TOWN_AREA
    return west < x < east and south < y < north


def is_replaced(house):
    """Whether a file says that a house of today was not there, or that it takes its place."""
    places = np.array([place for file in _town_files() for place in file.get("replaces", [])], float)
    return bool(np.hypot(*(places - house[:2]).T).min() < 1.5)


def find_town_trees(woods, bare, streets, far_houses, rng):
    """The trees and bushes of the town, except those that the files of the houses already have.

    ``bare`` is the sea, the beach and the filled ground by the harbour, where dark spots are stones and boats.
    """
    image, _ = route_photo()
    files = _town_files()
    size = ROUTE.width, ROUTE.height
    woods, bare = (cv2.resize(mask.astype(np.uint8), size, interpolation=cv2.INTER_NEAREST) > 0
                   for mask in (woods, bare))
    dark, surroundings = blur(image, 2.4), blur(image, 26)
    bush = (dark < surroundings - DARKER) & (dark < 112) | woods & (dark < surroundings + 3)
    bush &= ~_hidden(files, far_houses) & ~bare
    bush = cv2.morphologyEx(bush.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    radius = cv2.distanceTransform(bush, cv2.DIST_L2, 5) / ROUTE.scale
    rows, columns = np.nonzero((dark == minimum_filter(dark, size=9)) & (bush > 0))
    x, y = ROUTE.west + (columns + .5) / ROUTE.scale, ROUTE.north - (rows + .5) / ROUTE.scale
    west, south, east, north = TOWN_AREA
    keep = (x > west) & (x < east) & (y > south) & (y < north)
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    in_woods, darkness = woods[rows, columns], dark[rows, columns]
    wide = cv2.dilate(radius, np.ones((7, 7)))[rows, columns]
    height = np.where(in_woods, rng.uniform(11, 17, len(x)), np.clip(1.6 + 2.5 * wide, 2.4, 13))
    x, y = x - SHADOW[0] * height * .3, y - SHADOW[1] * height * .3  # the dark spot is partly the shadow
    planted = [tree[1:3] for file in files for tree in (file.get("garden") or {}).get("trees", [])]
    inside = cv2.distanceTransform(woods.astype(np.uint8), cv2.DIST_L2, 5)[rows, columns] / ROUTE.scale
    thinned = (y > DEEP[0]) & (inside > DEEP[1]) & (rng.random(len(x)) < .5)
    keep = cKDTree(np.array(planted, float)).query(np.c_[x, y])[0] > 3.2
    keep &= ~thinned
    keep &= ROUTE.draw_polygons([_corners(b["box"]) for f in files for b in f["buildings"]])[
        ((ROUTE.north - y) * ROUTE.scale).astype(int), ((x - ROUTE.west) * ROUTE.scale).astype(int)] < 128
    for line, half in streets:
        keep &= cKDTree(dense(line)[0]).query(np.c_[x, y])[0] > half + 1.2
    order = np.nonzero(keep)[0]
    order = order[np.argsort(-height[order] - rng.random(len(order)) * 3)][:MAX_TOWN_TREES]
    trees = []
    for i in order:
        spruce = (in_woods[i] and darkness[i] < 78) or darkness[i] < 50 and wide[i] > 1.4
        kind = "spruce" if spruce else "birch" if height[i] > 7 and rng.random() < .15 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height[i]), 1)])
    return trees
