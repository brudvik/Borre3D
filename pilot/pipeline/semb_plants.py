"""Trees at Semb hovedgård: those the aerial photo shows, the orchard, the avenue and the rows. Part of ``semb``."""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .raster import blur
from .semb_terrain import AREA
from .terrain import surface_height, wide_height
from .west_terrain import dense

MAX_TREES = 5200
WOOD_TONE, TREE_TONE = 96, 92  # in the photo, woods and single trees are darker than this
SPRUCE_TONE = 70


def find_woods(image, config, closed):
    """Where trees stand so close that the photo shows no ground."""
    texture = np.sqrt(np.maximum(blur(image * image, 4) - blur(image, 4) ** 2, 0))
    woods = blur((image < WOOD_TONE).astype("f4"), 5) * .9 + np.clip((texture - 13) / 24, 0, .8) > .62
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((11, 11), np.uint8)) > 0
    woods |= AREA.draw_polygons(config["wooded"]) > 127
    return woods & ~closed & ~(AREA.draw_polygons(config["treeless"]) > 127)


def _orchard(config, rng):
    """Young fruit trees in rows, with a gap where the photo shows one."""
    orchard = config["orchard"]
    outline = np.array(orchard["outline"], "f4")
    along, across = orchard["spacing"]
    cos, sin = np.cos(orchard["along"]), np.sin(orchard["along"])
    middle, trees = outline.mean(0), []
    for u in np.arange(-120, 120, along):
        for v in np.arange(-60, 60, across):
            x, y = middle + np.array([cos * u + sin * v, sin * u - cos * v]) + rng.uniform(-.35, .35, 2)
            if cv2.pointPolygonTest(outline, (float(x), float(y)), False) < 0:
                continue
            if rng.random() < .05 or any(np.hypot(x - gx, y - gy) < reach for gx, gy, reach in orchard["gaps"]):
                continue
            kind = "appleInBloom" if rng.random() < .8 else "fruit"
            trees.append([kind, round(float(x), 1), round(float(y), 1),
                          round(float(rng.uniform(*orchard["height"])), 1)])
    return trees


def _rows(config, rng):
    """The avenue and the other rows of trees."""
    trees = []
    for row in config["rows"]:
        points, _ = dense(row["line"])
        step = max(1, round(row["spacing"] / np.hypot(*(points[1] - points[0]))))
        for x, y in points[::step]:
            x, y = np.array([x, y]) + rng.uniform(-.3, .3, 2)
            trees.append([row["kind"], round(float(x), 1), round(float(y), 1),
                          round(float(rng.uniform(*row["height"])), 1)])
    return trees


def _tops(image, water, woods, closed, config, lines):
    """Places with a dark tree top in the woods, or a dark spot in open land."""
    dark = blur(image, .9)
    single = ~woods & ~closed & (dark < blur(image, 13) - 20) & (dark < TREE_TONE)
    tops = (dark == minimum_filter(dark, size=4)) & ~water & (woods & (dark < blur(image, 9) + 2) | single)
    bare = config["treeless"] + [yard[0] for yard in config["yards"]]
    tops &= AREA.draw_polygons(bare) < 127
    rows, columns = np.nonzero(tops)
    x, y = AREA.west + columns + .5, AREA.north - rows - .5
    keep = np.any([(x > w + 2) & (x < e - 2) & (y > s + 2) & (y < n - 2)
                   for w, s, e, n in (tile["area"] for tile in config["tiles"])], axis=0)
    for points, half in lines:
        keep &= cKDTree(points).query(np.c_[x, y])[0] > half + 1.8
    return x[keep], y[keep], rows[keep], columns[keep], dark


def plant(config, image, water, woods, closed, rng):
    """All the trees: kind, x, y and height."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [(road[1], road[2]) for road in config["roads"]] + [(path[0], path[1]) for path in config["paths"]]]
    placed = _orchard(config, rng) + _rows(config, rng) + config["planted"]
    x, y, rows, columns, dark = _tops(image, water, woods, closed, config, lines)
    keep = cKDTree([tree[1:3] for tree in placed]).query(np.c_[x, y])[0] > 4.5
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    in_garden = AREA.draw_polygons(config["fruitZones"])[rows, columns] > 127
    # the woods stand close along the roads and where they meet the fields
    away = cKDTree(np.vstack([points for points, _ in lines])).query(np.c_[x, y])[0]
    edge = cv2.distanceTransform(woods.astype(np.uint8), cv2.DIST_L2, 5)[rows, columns]
    order = np.argsort(np.minimum(away, edge * 2) + rng.random(len(x)) * 150 - 300 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= wide_height(x, y)
    trees = []
    for i in order:
        if in_garden[i]:
            kind, height = "appleInBloom" if rng.random() < .5 else "fruit", rng.uniform(4.5, 6.8)
        elif in_woods[i]:
            spruce = tone[i] < SPRUCE_TONE or rng.random() < .3
            kind = "spruce" if spruce else "birch" if rng.random() < .3 else "broadleaf"
            height = rng.uniform(11, 18)
        else:
            kind = "birch" if rng.random() < .25 else "broadleaf"
            height = min(.7 * today[i], 14) if today[i] > 12 else rng.uniform(3, 7)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} of {len(x)} trees, {int(in_woods[order].sum())} of them in the woods, {len(placed)} placed")
    return trees + placed
