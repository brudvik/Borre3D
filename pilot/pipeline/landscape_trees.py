"""Trees outside the detailed areas, found as dark tops in the 1964 mosaic."""
import numpy as np
from scipy.ndimage import minimum_filter

from .landscape_mosaic import LANDSCAPE, PIXEL
from .raster import blur

MAX_DISTANT, MAX_WIDE = 3400, 7000


def _tree_tops(mosaic, woods, water):
    """Rows and columns of dark tops in woods, and of single trees in open land."""
    dark = blur(mosaic.image, 1.)
    surroundings = blur(mosaic.image, 9)
    in_woods = woods & (dark < surroundings + 2)
    single = (dark < surroundings - 17) & (dark < 92)
    tops = (dark == minimum_filter(dark, size=5)) & mosaic.valid & ~water & (in_woods | single)
    rows, columns = np.nonzero(tops)
    return rows, columns, dark[rows, columns]


def _outside_detailed_areas(x, y):
    """The near area and the park have their own trees, and the sea has none."""
    near = (x > -485) & (x < 355) & (y > -485) & (y < 225)
    park = (x > 198) & (x < 952) & (y > -702) & (y < 332)
    sea = (x > 1050) & (y < 400)
    return ~near & ~park & ~sea


def _at_wood_edge(x, y, woods):
    """Whether there is open land about 15 m to the north or south."""
    height, width = LANDSCAPE.shape
    rows = ((LANDSCAPE.north - y) / PIXEL).astype(int)
    columns = np.clip(((x - LANDSCAPE.west) / PIXEL).astype(int), 0, width - 1)
    return (~woods[np.clip(rows + 9, 0, height - 1), columns]
            | ~woods[np.clip(rows - 9, 0, height - 1), columns])


def find_landscape_trees(mosaic, woods, water, roads, rng):
    """Return the trees within about a kilometre and those further away: [x, y, height, is spruce].

    There are far more tops than the web page can draw, so single trees and wood edges go first.
    """
    rows, columns, darkness = _tree_tops(mosaic, woods, water)
    x = LANDSCAPE.west + (columns + .5) * PIXEL
    y = LANDSCAPE.north - (rows + .5) * PIXEL
    in_woods = woods[rows, columns]
    keep = _outside_detailed_areas(x, y) & ~(roads[rows, columns] > .2)
    x, y, in_woods, darkness = [values[keep] for values in (x, y, in_woods, darkness)]
    distance = np.hypot(x + 100, y - 60)
    priority = np.where(~in_woods, 2., np.where(_at_wood_edge(x, y, woods), 1.2, .55))
    priority = priority + rng.random(len(x)) * .7 - distance / 3500

    def draw(mask, limit):
        """The most important trees in a mask, with a plausible height and kind."""
        chosen = np.nonzero(mask)[0]
        chosen = chosen[np.argsort(-priority[chosen])][:limit]
        trees = []
        for i in chosen:
            height = rng.uniform(11, 18) if in_woods[i] else rng.uniform(6, 12)
            spruce = in_woods[i] and darkness[i] < 72 or (in_woods[i] and rng.random() < .25)
            trees.append([int(round(x[i])), int(round(y[i])), int(round(height)), int(spruce)])
        return trees

    distant = (x > -1140) & (x < 1340) & (y > -580) & (y < 560)
    return draw(distant, MAX_DISTANT), draw(~distant, MAX_WIDE)
