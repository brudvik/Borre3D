"""Ground heights from today's laser survey (Kartverket)."""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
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


@lru_cache(maxsize=2)
def _wide_model(kind="dtm"):
    """The full 4 x 4 km model in UTM zone 32, with the numbers from its world file."""
    path = next(TERRAIN_MODELS.glob(f"{kind}1_samlet*.tif"))
    world = [float(line) for line in path.with_suffix(".tfw").read_text().split()]
    return read_image(path, cv2.IMREAD_UNCHANGED).astype("f4"), world[4], world[5]


@lru_cache(maxsize=2)
def _skoppum_model(kind):
    """The 1.3 x 2 km west of the full model, up to Skoppum station: "dtm" is bare ground, "dom" has trees."""
    image = read_image(TERRAIN_MODELS / f"{kind}1_utm32_579700_6583000_1300x2000.tif", cv2.IMREAD_UNCHANGED)
    return image.astype("f4"), 579700.5, 6584999.5


@lru_cache(maxsize=2)
def _horten_model(kind):
    """The 2 x 2.2 km north-east of the full model, down to the harbour of Horten. The sea is 0."""
    path = TERRAIN_MODELS / f"{kind}1_utm32_583000_6585500_2000x2200.tif"
    heights = np.array(Image.open(path)).astype("f4")  # OpenCV can not read its empty tiles
    return np.where((heights > -50) & (heights < 400), heights, 0), 583000.5, 6587699.5


@lru_cache(maxsize=2)
def _south_model(kind):
    """The 2.4 x 1 km south of the full model, around the farm Fjugstad."""
    image = read_image(TERRAIN_MODELS / f"{kind}1_utm32_581000_6580600_2400x1000.tif", cv2.IMREAD_UNCHANGED)
    return image.astype("f4"), 581000.5, 6581599.5


def _sample(model, east, north):
    """Heights of a 1 m model at any points in UTM zone 32, and which of them it covers."""
    heights, west, top = model
    rows, columns = top - north, east - west
    inside = (rows >= 0) & (rows <= heights.shape[0] - 1) & (columns >= 0) & (columns <= heights.shape[1] - 1)
    return map_coordinates(heights, [rows, columns], order=1, mode="nearest"), inside


def surface_height(x, y):
    """Heights with trees and houses today, for an array of points between Skoppum, Horten and Fjugstad."""
    points = local_to_utm32(np.asarray(x, float), np.asarray(y, float))
    heights, covered = _sample(_wide_model("dom"), *points)
    for other in (_skoppum_model, _horten_model, _south_model):
        more, inside = _sample(other("dom"), *points)
        heights = np.where(inside & ~covered, more, heights)
        covered |= inside
    return heights


def wide_height(x, y):
    """Heights in the whole 4 x 4 km model, to Skoppum, Horten and Fjugstad; one point gives a plain number."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    is_point = x.ndim == 0
    east, north = local_to_utm32(np.atleast_1d(x), np.atleast_1d(y))
    heights, covered = _sample(_wide_model(), east, north)
    for other in (_skoppum_model, _horten_model, _south_model):
        if not covered.all():
            more, inside = _sample(other("dtm"), east, north)
            heights = np.where(inside & ~covered, more, heights)
            covered |= inside
    return float(heights[0]) if is_point else heights
