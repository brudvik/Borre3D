"""Brooks: water that runs downhill in a bed of its own, unlike the lake and the ponds, which are level.

The lines are in config/brooks.json. They follow the lowest way through the laser heights of today, and were compared
with the aerial photo of 18 May 1964, where the trees stand along the same bends.
"""
from functools import lru_cache

import numpy as np
from scipy.ndimage import gaussian_filter1d, minimum_filter1d
from scipy.spatial import cKDTree

from .files import read_config
from .terrain import wide_height
from .west_terrain import dense

DEPTH, BANK, STEEPER = .35, .55, .12  # metres of water in the middle, and how the bed rises to the sides
OVER_BED = .12  # metres from the lowest laser height to the water, for the laser did not see through it
REACH = 7  # metres to both sides where the ground may be dug
STEP = 4  # metres between the points that the page draws the water with
BANK_WOOD, BANK_STEP = 40, 4  # metres from the water where no spruce grows, and along it between the trees


@lru_cache(maxsize=1)
def find_brooks():
    """Every brook as points one metre apart, the height of the water at each, and half its width."""
    found = []
    for brook in read_config("brooks")["brooks"]:
        points, _ = dense(brook["line"])
        if "level" in brook:
            level = np.full(len(points), float(brook["level"]))
        elif "fall" in brook:
            level = np.linspace(*brook["fall"], len(points))
        else:
            around = [wide_height(points[:, 0] + dx, points[:, 1] + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]
            # a road on a bank hides the bed for some metres, and water never runs uphill
            low = np.minimum.accumulate(minimum_filter1d(np.min(around, axis=0), 9)) + OVER_BED
            level = gaussian_filter1d(low, 6, mode="nearest")
        found.append((points, level, brook["half"]))
    return found


def brook_lines():
    """The middle of every brook."""
    return [brook["line"] for brook in read_config("brooks")["brooks"]]


def dig_brooks(heights, canvas):
    """Dig the beds into a raster of heights with one point for each metre."""
    for points, level, half in find_brooks():
        rows, columns = np.nonzero(canvas.stroke(points[::3], 2 * REACH) > .5)
        if not len(rows):
            continue
        distance, nearest = cKDTree(points).query(np.c_[canvas.west + columns, canvas.north - rows])
        out = np.maximum(distance - half + DEPTH / BANK, 0)
        bed = level[nearest] - DEPTH + out * BANK + out ** 2 * STEEPER
        close = distance < REACH
        rows, columns, bed = rows[close], columns[close], bed[close]
        heights[rows, columns] = np.minimum(heights[rows, columns], bed)


def describe_brooks():
    """The brooks as the page draws them: east, north and height of the water, and half the width."""
    return [{"half": half, "line": [[round(float(value), 2) for value in (*at, high)]
                                    for at, high in zip(points[::STEP], level[::STEP])]}
            for points, level, half in find_brooks()]


def out_of_brooks(places):
    """Which of these places are not in the water."""
    dry = np.ones(len(places), bool)
    for points, _, half in find_brooks():
        dry &= cKDTree(points).query(places)[0] > half + .5
    return dry


def plant_banks(trees, woods, canvas, tiles):
    """The trees of an area without those in the water, and with more of them on the banks, where ``woods`` has trees.

    Along a brook alder, ash and birch grow, and no spruce. Widerøe's photo of 1956 shows such trees below the mill.
    """
    rng = np.random.default_rng(1956)
    lines = np.vstack([points for points, _, _ in find_brooks()])
    places = np.array([tree[1:3] for tree in trees])
    away = cKDTree(lines).query(places)[0]
    wet = ~out_of_brooks(places)
    trees = [["broadleaf", *tree[1:3], min(tree[3], 13)] if tree[0] == "spruce" and near < BANK_WOOD else tree
             for tree, near, drowned in zip(trees, away, wet) if not drowned]
    planted = [tree[1:3] for tree in trees]
    more = []
    for points, _, half in find_brooks():
        for at, ahead in zip(points[:-1:BANK_STEP], points[1::BANK_STEP]):
            along = ahead - at
            for side in (-1, 1):
                out = side * (half + 1 + rng.random() ** 1.5 * BANK_WOOD * .35)
                x, y = at + np.array([along[1], -along[0]]) * out + rng.uniform(-1, 1, 2)
                row, column = int(canvas.north - y), int(x - canvas.west)
                here = any(w < x < e and s < y < n for w, s, e, n in (tile["area"] for tile in tiles))
                if not (here and woods[row, column]):
                    continue
                if np.min(np.hypot(*(np.array(planted) - (x, y)).T)) < 3.6 or not out_of_brooks([(x, y)])[0]:
                    continue
                planted.append([x, y])
                kind = "birch" if rng.random() < .22 else "broadleaf"
                more.append([kind, round(float(x), 1), round(float(y), 1), round(float(rng.uniform(6, 13)), 1)])
    print(f"{int(wet.sum())} trees taken out of the brooks, and {len(more)} planted on their banks")
    return trees + more
