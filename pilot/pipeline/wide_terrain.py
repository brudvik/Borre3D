"""The wide landscape around Borre in a 30 m grid, with the lake Borrevannet."""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_opening, map_coordinates, median_filter

from .files import read_json
from .osm import way_line
from .paths import INPUTS
from .projection import local_to_utm32

SPACING = 30
WEST, EAST, SOUTH, NORTH = -4600, 3100, -2500, 5900
XS = np.arange(WEST, EAST + 1, 30.)
YS = np.arange(NORTH, SOUTH - 1, -30.)
X_GRID, Y_GRID = np.meshgrid(XS, YS)

# Outside this rectangle the forest is modelled as higher ground; inside it, single trees are drawn.
FAR_AWAY = (np.abs(X_GRID - 100) > 1250) | (np.abs(Y_GRID) > 620)


def _model_10m():
    """Kartverket's 10 m model, without its errors: spikes, and tiny islands that are waves."""
    heights = np.array(Image.open(INPUTS / "terrain-10m.tif")).astype("f4")
    heights = np.nan_to_num(heights, nan=-3.)
    heights[(heights < -5) | (heights > 400)] = -3
    typical = median_filter(heights, 9)
    heights = np.where(np.abs(heights - typical) > 25, typical, heights)
    land = binary_opening(heights > .6, np.ones((4, 4)))
    return np.where((heights > .6) & ~land, -3, heights)


def _lake_outline():
    """The shoreline of Borrevannet with fewer points."""
    for way in read_json(INPUTS / "lakes-osm.json")["elements"]:
        if way["tags"]["name"] == "Borrevannet":
            points = way_line(way).astype("f4").reshape(-1, 1, 2)
            return cv2.approxPolyDP(points, 5, True)[:, 0]
    raise ValueError("Borrevannet is missing from lakes-osm.json")


def _lake_cells(outline):
    """Which grid points are in the lake."""
    mask = np.zeros(X_GRID.shape, np.uint8)
    cells = np.c_[(outline[:, 0] - WEST) / SPACING, (NORTH - outline[:, 1]) / SPACING]
    cv2.fillPoly(mask, [(cells * 16).astype(int)], 1, 8, 4)
    return mask > 0


def wide_landscape():
    """Return heights, a mask of the lake, its water level and its outline."""
    east, north = local_to_utm32(X_GRID, Y_GRID)
    rows, columns = (6590500 - north) / 10 - .5, (east - 577500) / 10 - .5
    heights = map_coordinates(_model_10m(), [rows, columns], order=1, mode="nearest")
    outline = _lake_outline()
    lake = _lake_cells(outline)
    level = float(np.median(heights[lake]))
    # The bottom is lowered so the water covers it, and the shore is kept just above the water.
    heights[lake] = level - 4
    shore = (cv2.dilate(lake.astype(np.uint8), np.ones((3, 3))) > 0) & ~lake
    heights[shore] = np.maximum(heights[shore], level + .25)
    return heights, lake, level, outline
