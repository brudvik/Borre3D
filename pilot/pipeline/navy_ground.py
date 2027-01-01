"""The ground at Karljohansvern as it was in 1964: the quays, the docks, the rock with Citadellet, and the shore.

The heights are today's (Kartverket, in UTM zone 33). The yard blew the rock away in 1971 and lengthened the large dock,
so these are made again after the aerial photo and the written sources. Used by the step ``karljohansvern``.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from .paths import TERRAIN_MODELS
from .raster import blur
from .west_terrain import level_yard

ORIGIN = 242100, 6591430  # the local origin in UTM zone 33
MODELS = (243600, 6594830), (243600, 6596430)  # the south-west corners of models of 1700 x 1600 m
SHORE, SEA_BED, STEEPNESS = .3, -5, .11  # metres, and the slope of the bed
UNDER_DECK = 3  # metres that the sea reaches in below the deck of a quay, so that no slope shows in front of it
QUAY_DEPTH = -4.5
BASIN_REACH = 7  # metres from the line of a quay where the sea is deep at once


@lru_cache(maxsize=1)
def _model():
    """Both models as one image with the north up, and its west and north edge in local metres."""
    parts = [np.array(Image.open(TERRAIN_MODELS / f"dtm1_utm33_{east}_{north}_1700x1600.tif")).astype("f4")
             for east, north in reversed(MODELS)]
    heights = np.vstack(parts)
    return np.where((heights > -50) & (heights < 400), heights, 0), MODELS[0][0] - ORIGIN[0], 8030 - ORIGIN[1] % 10000


def navy_height(x, y):
    """Heights of today at any points, with the sea at 0."""
    heights, west, north = _model()
    return map_coordinates(heights, [north - .5 - np.asarray(y), np.asarray(x) - west - .5], order=1, mode="nearest")


def _between(canvas, foot, top):
    """How far up a slope every point is, from 0 outside ``foot`` to 1 inside ``top``."""
    outside = (canvas.polygon(foot) < .5).astype(np.uint8)
    inside = (canvas.polygon(top) > .5).astype(np.uint8)
    from_foot = cv2.distanceTransform(1 - outside, cv2.DIST_L2, 5)
    from_top = cv2.distanceTransform(1 - inside, cv2.DIST_L2, 5)
    return from_foot / np.maximum(from_foot + from_top, 1e-3)


def _raise_hills(heights, hills, canvas):
    """The rocks that were blown away later."""
    for hill in hills:
        share = blur(_between(canvas, hill["foot"], hill["top"]).astype("f4"), 1)
        heights += np.maximum(hill["level"] - heights, 0) * share


def dig_moats(heights, moats, x, y):
    """The dry moats around the forts, with upright walls."""
    for moat in moats:
        out = np.hypot(x - moat["at"][0], y - moat["at"][1])
        heights = np.where((out > moat["inner"]) & (out < moat["outer"]), np.minimum(heights, moat["floor"]), heights)
    return heights


def _near_line(canvas, line, reach):
    """Every point that is at most ``reach`` metres from a line."""
    image = np.full(canvas.shape, 255, np.uint8)
    cv2.polylines(image, [canvas.pixels(line).reshape(-1, 1, 2)], False, 0)
    return cv2.distanceTransform(image, cv2.DIST_L2, 5) <= reach


def navy_ground(config, canvas):
    """The heights with one point for each metre, and where the sea is."""
    heights = navy_height(*canvas.grid()).astype("f4")
    for place in config["levelled"]:
        level_yard(heights, place, canvas)
    _raise_hills(heights, config["hills"], canvas)
    water = canvas.polygon(config["land"]) < .5
    from_water = cv2.distanceTransform((~water).astype(np.uint8), cv2.DIST_L2, 5)
    sea, deep = water.copy(), np.zeros_like(water)
    for quay in config["quays"]:
        near = _near_line(canvas, quay["line"], BASIN_REACH)
        level = near & ~water
        heights[level] = quay["level"]
        sea |= near & (from_water <= UNDER_DECK)
        deep |= near & sea
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    bed = np.maximum(-.1 - from_shore * STEEPNESS, SEA_BED)
    bed[deep] = QUAY_DEPTH
    lowest = SHORE + np.minimum(from_water * .1, .9)
    heights = np.where(sea, bed, np.maximum(heights, lowest))
    # the ground is level over the docks, and the model cuts holes in it
    for dock in config["docks"]:
        heights[canvas.polygon(dock["outline"]) > .5] = dock["level"]
    return heights.astype("f4"), water
