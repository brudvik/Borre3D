"""Ground heights from today's laser survey (Kartverket)."""
from functools import lru_cache

import cv2
import numpy as np
from scipy.ndimage import map_coordinates

from .files import read_image
from .paths import INPUTS, TERRAIN_MODELS
from .projection import local_to_utm32

# The small grid has one point per metre and reaches this far from the origin in every direction.
GRID_REACH = 900


@lru_cache(maxsize=1)
def _near_grid():
    """The 1 m grid that is already turned to the local coordinates."""
    return np.load(INPUTS / "terrain-1m.npy")


def ground_height(x, y):
    """Heights (an array, also for one point) near Kirkebakken, up to 900 m away."""
    rows = GRID_REACH - np.atleast_1d(y).astype(float)
    columns = GRID_REACH + np.atleast_1d(x).astype(float)
    return map_coordinates(_near_grid(), [rows, columns], order=1)


@lru_cache(maxsize=1)
def _wide_model():
    """The full 4 x 4 km model in UTM zone 32, with the numbers from its world file."""
    path = next(TERRAIN_MODELS.glob("dtm1_samlet*.tif"))
    world = [float(line) for line in path.with_suffix(".tfw").read_text().split()]
    return read_image(path, cv2.IMREAD_UNCHANGED).astype("f4"), world


def wide_height(x, y):
    """Heights in the whole 4 x 4 km model; one point gives a plain number."""
    model, world = _wide_model()
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    is_point = x.ndim == 0
    east, north = local_to_utm32(np.atleast_1d(x), np.atleast_1d(y))
    rows = (north - world[5]) / world[3]
    columns = (east - world[4]) / world[0]
    heights = map_coordinates(model, [rows, columns], order=1, mode="nearest")
    return float(heights[0]) if is_point else heights
