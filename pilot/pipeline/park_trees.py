"""Trees in Borreparken, found as dark tops in the aerial photo from 1954."""
import numpy as np
from scipy.ndimage import minimum_filter

from .park_terrain import PARK
from .raster import blur

# The houses by Steinbrygga: no trees on top of them.
SHORE_HOUSES = ((424, -509), (442, -525), (458, -544), (485, -568), (339, -567))
LOG_HOUSE = (577, 31)
# Around the toilets and the shed by the sea, photos from March 1954 show mostly slender trees without leaves.
LEAFY_PLACES = ((676.5, 254.3), (727.5, -288))
LEAFY_RADIUS = 24
SMALLEST_DISTANCE_SQUARED = 27


def _is_free(x, y, road_depth, on_pier):
    """Whether a tree can stand here: not in the near area, on a road, on a pier or on a house."""
    if x < 352 and y > -332 or np.hypot(x - LOG_HOUSE[0], y - LOG_HOUSE[1]) < 11:
        return False
    if any(np.hypot(x - a, y - b) < 8 for a, b in SHORE_HOUSES):
        return False
    return not (road_depth > -1.2 or on_pier)


def _tree_tops(photo, is_photo, heights, forest, road_depth, pier):
    """Positions of dark tops, the darkest first: (x, y, whether it is in the forest)."""
    dark = blur(photo.astype("f4"), 2.2)
    surroundings = blur(photo.astype("f4"), 24)
    in_forest = (forest > .5) & (dark < surroundings - 3) & (dark < 104)
    tops = (dark == minimum_filter(dark, size=11)) & (heights > .6) & ((dark < 86) | in_forest) & is_photo
    rows, columns = np.nonzero(tops)
    chosen = []
    for i in np.argsort(dark[rows, columns]):
        row, column = rows[i], columns[i]
        x = column / PARK.scale + PARK.west
        y = PARK.north - row / PARK.scale
        if not _is_free(x, y, road_depth[row, column], pier[row, column] > 0):
            continue
        if any((x - a)**2 + (y - b)**2 < SMALLEST_DISTANCE_SQUARED for a, b, _ in chosen[-4000:]):
            continue
        chosen.append((x, y, forest[row, column] > .5))
    return chosen


def _choose_kind(in_forest, on_mound, spruce, rng):
    """Pick a kind of tree; the photo shows only dark tops, so the mix is assumed."""
    if spruce and not on_mound:
        return "spruce"
    if in_forest and rng.random() < .08:
        return "conifer"
    if in_forest and rng.random() < .14:
        return "birch"
    return "broadleaf"


def place_known_trees(trees, known):
    """Put trees that are known from photos on the ground in place of those found near them.

    Each known tree is [kind, x, y, height, how many metres around it that are cleared].
    """
    kept = [tree for tree in trees
            if not any(np.hypot(tree[1] - x, tree[2] - y) < clear for _, x, y, _, clear in known)]
    return kept + [tree[:4] for tree in known]


def find_park_trees(photo, is_photo, heights, forest, road_depth, pier, mounds, rng):
    """Return the trees as [kind, x, y, height]. The burial mounds are kept mostly open."""
    trees = []
    for x, y, in_forest in _tree_tops(photo, is_photo, heights, forest, road_depth, pier):
        # Spruce was planted mostly furthest south and furthest north.
        spruce = in_forest and ((y < -225 and rng.random() < .75) or (y > 200 and rng.random() < .5)
                                or rng.random() < .22)
        on_mound = any(np.hypot(x - a, y - b) < radius for a, b, radius in mounds)
        near_mound = any(np.hypot(x - a, y - b) < radius + 9 for a, b, radius in mounds if radius > 12)
        if on_mound and rng.random() < .72 or near_mound and not on_mound and rng.random() < .6:
            continue
        kind = _choose_kind(in_forest, on_mound, spruce, rng)
        if kind != "broadleaf" and any(
                np.hypot(x - east, y - north) < LEAFY_RADIUS for east, north in LEAFY_PLACES):
            kind = "birch"
        height = rng.uniform(13, 20) if in_forest else rng.uniform(7, 14)
        height *= 1.1 if kind == "spruce" else 1
        trees.append([kind, round(float(x), 1), round(float(y), 1), round(height, 1)])
    return trees
