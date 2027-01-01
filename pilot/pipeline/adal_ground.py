"""The heights of the Adal valley, and what else the step ``adal`` measures on a raster with one point for each metre.

The heights are today's (Kartverket, in UTM zone 33). The new main road across the valley, the new bend of Adalsveien
and the industrial estate south of Skoppum are taken away, and the bed of the railway is made even.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree

from .files import read_config
from .paths import TERRAIN_MODELS
from .terrain_lattice import even_out
from .west_terrain import RAIL_HALF_WIDTH, dense, grade, grade_side_roads, levels_along

LASER_WEST, LASER_NORTH = -3500, 400  # the corner of the models, in local metres
TRACK_EVEN = 40  # metres of the railway that are evened out together


@lru_cache(maxsize=2)
def _laser(kind):
    """The models as one image with the north up: "dtm" is bare ground, "dom" has trees and houses."""
    parts = [np.array(Image.open(TERRAIN_MODELS / f"{kind}1_utm33_adal_{side}.tif")).astype("f4") for side in "ns"]
    heights = np.vstack(parts)
    return np.where((heights > -50) & (heights < 400), heights, 0)


def laser_height(x, y, kind="dtm"):
    """Heights of today at any points in the valley."""
    return map_coordinates(_laser(kind), [LASER_NORTH - .5 - y, x - LASER_WEST - .5], order=1, mode="nearest")


def railway():
    """The main line through the valley as the page draws it, from the south to the north."""
    return read_config("west")["mainLine"]


def _grade_tracks(heights, level, config, canvas):
    """Make the beds of the main line and of the other tracks at the station even. All are at the same level."""
    points, _ = dense(railway())
    for line in (config["siding"], config["loop"]):
        beside, _ = dense(line)
        nearest = cKDTree(points).query(beside)[1]
        grade(heights, beside, level[nearest], RAIL_HALF_WIDTH, canvas)
    grade(heights, points, level, RAIL_HALF_WIDTH, canvas)


def valley_ground(config, canvas):
    """The heights with one point for each metre, and every road as points, angles, level and width."""
    x, y = canvas.grid()
    heights = laser_height(x, y).astype("f4")
    strips = [canvas.stroke(line, width) > .5 for line, width in config["builtSince"]]
    outlines = [_outline(strip, canvas) for strip in strips]
    even_out(heights, canvas, outlines + config["changedSince"])
    level = levels_along(heights, dense(railway())[0], [], canvas, TRACK_EVEN)
    _grade_tracks(heights, level, config, canvas)
    lines = [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"] if drive[1] >= 2.6]
    roads = grade_side_roads(heights, lines, canvas)
    _grade_tracks(heights, level, config, canvas)  # once more, where the roads cross
    return heights, roads


def _outline(mask, canvas):
    """The outline of a strip along a line, in metres."""
    shapes, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    points = max(shapes, key=cv2.contourArea)[:, 0] / canvas.scale
    return np.c_[canvas.west + points[:, 0], canvas.north - points[:, 1]].tolist()
