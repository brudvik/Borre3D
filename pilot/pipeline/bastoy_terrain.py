"""The ground of Bastøy, Rødskjær and Østenskjær in 1964: today's laser heights, with the roads of the time and the sea.

The breakwaters and the sports ground of later years are taken away. Part of the step ``bastoy``.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from .files import read_config
from .paths import TERRAIN_MODELS
from .projection import local_to_utm32
from .raster import Canvas, blur
from .terrain_lattice import dig_ponds, even_out
from .west_terrain import grade_side_roads

AREA = Canvas(west=2660, north=970, scale=1, width=1990, height=3840)
WEST, TOP = 585400.5, 6584999.5  # of the laser models, which are two tiles of 2.4 x 2 km, one above the other
SEA_FLOOR = -6
STEEPNESS = .13  # of the seabed out from the shore
SHORE = .3  # today's ground lower than this is sea
SMALLEST_ROCK = 14  # square metres: anything smaller is noise from the waves
BOAT = 60, 45  # anything smaller than so many square metres, and so many metres from land, is a boat of today


@lru_cache(maxsize=2)
def today(kind):
    """Today's heights for every metre: "dtm" is bare ground, "dom" has trees and houses. The sea is 0."""
    tiles = [np.array(Image.open(TERRAIN_MODELS / f"{kind}1_utm32_585400_{south}_2400x2000.tif")).astype("f4")
             for south in (6583000, 6581000)]
    heights = np.vstack([np.where((tile > -50) & (tile < 120), tile, 0) for tile in tiles])
    east, north = local_to_utm32(*AREA.grid())
    return map_coordinates(heights, [TOP - north, east - WEST], order=1, mode="nearest").astype("f4")


def _find_sea(heights, config):
    """Where the water is, also where a breakwater of later years lies today."""
    land = ((heights >= SHORE) & (AREA.draw_polygons(config["seaIn1964"]) < 128)).astype(np.uint8)
    _, labels, sizes, _ = cv2.connectedComponentsWithStats(land)
    area = np.where(labels, sizes[labels, cv2.CC_STAT_AREA], 0)
    size, away = BOAT
    is_boat = (area < size) & (cv2.distanceTransform((area < size).astype(np.uint8), cv2.DIST_L2, 5) > away)
    return (area < SMALLEST_ROCK) | is_boat


@lru_cache(maxsize=1)
def bastoy_ground():
    """The 1 m raster, where the sea is, and every road as points, angles, levels and width."""
    config = read_config("bastoy")
    heights = today("dtm").copy()
    sea = _find_sea(heights, config)
    even_out(heights, AREA, config["changedSince"])
    for place in config["levelled"]:
        share = np.clip(blur((AREA.polygon(place["area"]) > .5).astype("f4"), 1.5) * 1.8, 0, 1)
        heights += (place["level"] - heights) * share
        sea &= share < .5
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    bed = np.maximum(-.15 - from_shore * STEEPNESS, SEA_FLOOR)
    heights = np.where(sea, bed, np.maximum(heights, SHORE)).astype("f4")
    dig_ponds(heights, AREA, config["ponds"])
    roads = grade_side_roads(heights, [(line, width) for _, line, width, _ in config["roads"]], AREA)
    return heights, sea, roads
