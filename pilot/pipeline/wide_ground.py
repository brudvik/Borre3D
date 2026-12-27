"""The ground texture of the wide landscape: a drawn pattern of fields and forest.

Steep and high ground is taken to be forest, and level ground to be fields.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import write_jpeg
from .paths import WORK
from .raster import blur, noise
from .wide_terrain import EAST, NORTH, SOUTH, SPACING, WEST, X_GRID, XS, Y_GRID, YS

PIXELS_PER_CELL = 6
WIDTH, HEIGHT = (len(XS) - 1) * PIXELS_PER_CELL, (len(YS) - 1) * PIXELS_PER_CELL
FIELD_COUNT = 1500
FIELD_ANGLE = .45  # the common direction of the fields, in radians
FIELD_COLOURS = np.array([[118, 121, 141], [128, 119, 142], [112, 120, 139], [142, 126, 143],
                          [134, 123, 146], [122, 118, 140], [150, 130, 142]], "f4")
FIELD_EDGE = np.array([84, 121, 138])
REEDS = np.array([120, 122, 146])


def forest_density(heights, lake_level):
    """How likely each grid point is to be forest, from 0 to 1."""
    slope_y, slope_x = np.gradient(blur(heights, 1.))
    slope = np.hypot(slope_x, slope_y) / SPACING
    density = blur(((slope > .055) | (heights > 62)).astype("f4"), 1.2)
    # The low ground around the lake is farmland.
    near_lake = (heights < lake_level + 2.5) & (Y_GRID > 0) & (X_GRID > -2300) & (X_GRID < 700)
    density[near_lake] *= .3
    return density


def _field_pattern(rng):
    """Fields as cells around random points, stretched in one direction, with dark edges."""
    x, y = np.meshgrid(np.linspace(XS[0], XS[-1], WIDTH), np.linspace(YS[0], YS[-1], HEIGHT))
    middles = rng.uniform([WEST, SOUTH], [EAST, NORTH], (FIELD_COUNT, 2))
    cos, sin = np.cos(FIELD_ANGLE), np.sin(FIELD_ANGLE)

    def stretch(px, py):
        """Turn the points to the direction of the fields and make them narrower that way."""
        return np.c_[px * cos + py * sin, (-px * sin + py * cos) * 1.8]

    tree = cKDTree(stretch(middles[:, 0], middles[:, 1]))
    distance, nearest = tree.query(stretch(x.ravel(), y.ravel()), k=2)
    distance = distance.reshape(HEIGHT, WIDTH, 2)
    nearest = nearest.reshape(HEIGHT, WIDTH, 2)
    colour = FIELD_COLOURS[rng.integers(0, 7, FIELD_COUNT)][nearest[..., 0]]
    edge = np.clip(1 - (distance[..., 1] - distance[..., 0]) / 9, 0, 1)[..., None] * .6
    return colour * (1 - edge) + FIELD_EDGE * edge


def make_wide_ground(forest, lake, rng):
    """Write work/ground-wide-clean.jpg."""
    def enlarge(mask):
        """A grid mask in the size of the texture."""
        return cv2.resize(mask.astype("f4"), (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)

    lab = _field_pattern(rng)
    fine = noise(rng, (HEIGHT, WIDTH), 1., 16)
    coarse = noise(rng, (HEIGHT, WIDTH), 7, 60)
    wooded = np.clip((blur(enlarge(forest), 3) + coarse * .012 - .42) / .16, 0, 1)[..., None]
    forest_colour = np.dstack([70 + fine * 1.3 + coarse * .5, np.full((HEIGHT, WIDTH), 121.),
                               np.full((HEIGHT, WIDTH), 137.)])
    lab = lab * (1 - wooded) + forest_colour * wooded
    reeds = np.clip(blur(enlarge(lake), 4) * 2.2, 0, 1) * (1 - enlarge(lake))
    reeds = reeds[..., None] * .7
    lab = lab * (1 - reeds) + REEDS * reeds
    lab[..., 0] += fine * .4 * (1 - wooded[..., 0])
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(WORK / "ground-wide-clean.jpg", image, 80)
