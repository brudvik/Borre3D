"""Adjusts the terrain grids: woods as higher ground far away, the old level crossing, and even seams."""
import cv2
import numpy as np

from .files import pack_heights, unpack_heights
from .landscape_mosaic import LANDSCAPE, PIXEL
from .landscape_textures import distance_to_border, smooth_step
from .paths import WORK
from .raster import blur
from .wide_terrain import FAR_AWAY

SEAM_WIDTH = 12  # metres
LEVEL_CROSSING = (341.5, 223.1)


def _heights(grid):
    """The heights of a grid in metres."""
    return unpack_heights(grid).astype("f4") / 100


def _positions(grid):
    """The x and y of every point in a grid."""
    return np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]),
                       grid["y0"] - grid["d"] * np.arange(grid["ny"]))


def raise_woods(grid, woods, weight, rng):
    """In the wide terrain, raise the ground where there were woods in 1964."""
    bare = np.load(WORK / "wide-heights.npy")
    before = unpack_heights(grid) / 100.
    spacing = grid["d"]
    transform = np.array([[PIXEL / spacing, 0, (LANDSCAPE.west - grid["x0"]) / spacing],
                          [0, PIXEL / spacing, (grid["y0"] - LANDSCAPE.north) / spacing]], "f4")
    size = grid["nx"], grid["ny"]
    density = cv2.warpAffine(blur(woods.astype("f4"), 8), transform, size, flags=cv2.INTER_CUBIC)
    known = cv2.warpAffine(weight, transform, size) > .5
    canopy = 8 + rng.uniform(-2, 2, bare.shape)
    raised = bare + np.clip((density - .45) / .4, 0, 1) * canopy * FAR_AWAY
    grid["h"] = pack_heights(np.where(known, raised, before))


def fill_level_crossing(grid):
    """Today's road is cut down under the railway. Fill the cutting to the level around it (25-26 m)."""
    x, y = _positions(grid)
    distance = np.hypot(x - LEVEL_CROSSING[0], y - LEVEL_CROSSING[1])
    grid["h"] = pack_heights(np.maximum(_heights(grid), 25.8 - np.maximum(0, distance - 40) * .12))


def _sample(grid, x, y):
    """Heights of a grid at any points."""
    columns = ((x - grid["x0"]) / grid["d"]).astype("f4")
    rows = ((grid["y0"] - y) / grid["d"]).astype("f4")
    return cv2.remap(_heights(grid), columns, rows, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def _covers(grid, x, y, margin):
    """Which points are inside a grid, at least ``margin`` metres from its border."""
    return ((x > grid["x0"] + margin) & (x < grid["x0"] + (grid["nx"] - 1) * grid["d"] - margin)
            & (y < grid["y0"] - margin) & (y > grid["y0"] - (grid["ny"] - 1) * grid["d"] + margin))


def areas_beside(tiles):
    """The areas of tiles that a grid lies beside, so wide that the seam of the grid is kept as it is."""
    return [[west - SEAM_WIDTH, south - SEAM_WIDTH, east + SEAM_WIDTH, north + SEAM_WIDTH]
            for west, south, east, north in (tile["area"] for tile in tiles)]


def join_seams(grid, neighbours, keep=(), margin=1.):
    """Let the outermost 12 m of a grid meet the heights of its neighbours, but not in the areas to keep.

    With a negative ``margin``, the points on the very border of a neighbour meet it too.
    """
    own = _heights(grid)
    x, y = _positions(grid)
    wanted = own.copy()
    for neighbour in neighbours:
        wanted = np.where(_covers(neighbour, x, y, margin), _sample(neighbour, x, y), wanted)
    distance = distance_to_border(grid["ny"], grid["nx"]) * grid["d"]
    border = smooth_step(np.clip(1 - distance / SEAM_WIDTH, 0, 1))
    # A large difference is a real edge in the terrain, such as a quay.
    wanted = np.where(np.abs(wanted - own) > 2.5, own, wanted)
    for west, south, east, north in keep:
        wanted = np.where((x >= west) & (x <= east) & (y >= south) & (y <= north), own, wanted)
    grid["h"] = pack_heights(own * (1 - border) + wanted * border)
