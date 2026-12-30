"""The ground around Lystlunden and the canal in 1964: today's laser heights without what was built later.

Part of the step ``lystlunden``.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates

from .files import read_config, read_json, unpack_heights
from .paths import DATA, TERRAIN_MODELS
from .projection import local_to_utm32
from .raster import Canvas, blur
from .stadium_ground import raise_stadium
from .terrain_lattice import dig_ponds, even_out
from .west_terrain import grade_side_roads

AREA = Canvas(west=1566, north=4660, scale=1, width=978, height=1204)
LASER = "{}1_utm32_583900_6587000_1400x1400.tif"
WEST, TOP = 583900.5, 6588399.5  # of the laser model
SHORE = .3  # today's ground lower than this is sea
SEA_FLOOR, STEEPNESS = -3.5, .16
CANAL_BED = -2.2
CANAL_LINE = [2322, 2180, 2088, 1941], [3822, 4090, 4266, 4496]  # the middle, metres east and north


def today(kind):
    """Today's heights for every metre: "dtm" is bare ground, and "dom" has trees and houses. The sea is 0."""
    heights = np.array(Image.open(TERRAIN_MODELS / LASER.format(kind))).astype("f4")
    heights = np.where((heights > -50) & (heights < 120), heights, 0)
    east, north = local_to_utm32(*AREA.grid())
    return map_coordinates(heights, [TOP - north, east - WEST], order=1, mode="nearest").astype("f4")


def _keep_town(heights, config):
    """West of the park the streets keep the levels that they have in the tile of the town."""
    grid = next(tile for tile in read_json(DATA / "scene.json")["westTiles"] if tile["picture"] == "horten1")
    x, y = AREA.grid()
    columns, rows = ((x - grid["x0"]) / grid["d"]).astype("f4"), ((grid["y0"] - y) / grid["d"]).astype("f4")
    town = cv2.remap(unpack_heights(grid).astype("f4") / 100, columns, rows, cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_REPLICATE)
    inside = (columns >= 0) & (columns <= grid["nx"] - 1) & (rows >= 0)
    # the park and what lies north of the town are new, and the change is spread over some metres
    share = blur(AREA.polygon(config["park"]), 4)
    return np.where(inside, town * (1 - share) + heights * share, heights).astype("f4")


def _raise_ground(heights, sea, places):
    """Fill the ground up to a level, where the ends of a bridge or a quay are gone today."""
    for outline, level in places:
        inside = AREA.polygon(outline)
        sea[inside > .5] = False
        share = np.clip(blur(inside, 1.2) * 2, 0, 1)
        heights[:] = np.where(heights < level, heights * (1 - share) + level * share, heights)


def canal_banks():
    """The edge of the water on both sides of the canal, as lines with a point for every other metre."""
    _, sea, _ = lystlunden_ground()
    edges, _ = cv2.findContours(sea.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    lines = []
    for edge in edges:
        x, y = edge[:, 0, 0] + AREA.west + .5, AREA.north - edge[:, 0, 1] - .5
        # the canal runs from north-west to south-east, and is 25 metres wide
        middle = np.interp(y, CANAL_LINE[1], CANAL_LINE[0])
        near = (abs(x - middle) < 24) & (y > CANAL_LINE[1][0]) & (y < CANAL_LINE[1][-1])
        for part in np.split(np.arange(len(x)), np.nonzero(np.diff(near.astype(int)))[0] + 1):
            if near[part[0]] and len(part) > 30:
                line = gaussian_filter1d(np.c_[x[part], y[part]].astype(float), 2, axis=0)
                lines.append(np.round(line[::2], 1).tolist())
    return lines


@lru_cache(maxsize=1)
def lystlunden_ground():
    """The 1 m raster, where the water is, and every road as points, angles, levels and width."""
    config = read_config("lystlunden")
    heights = today("dtm")
    water = AREA.draw_polygons(config["seaIn1964"]) > 127
    land = ((heights >= SHORE) & ~water).astype(np.uint8)
    _, labels, sizes, _ = cv2.connectedComponentsWithStats(land)
    sea = np.where(labels, sizes[labels, cv2.CC_STAT_AREA], 0) < 200  # smaller islands are boats
    even_out(heights, AREA, config["changedSince"])
    heights = _keep_town(heights, config)
    _raise_ground(heights, sea, config["raised"])
    for east, north, radius, floor in config["pits"]:
        grid_x, grid_y = AREA.grid()
        heights[np.hypot(grid_x - east, grid_y - north) < radius] = floor
    raise_stadium(heights, AREA, config["stadium"])
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    x, y = AREA.grid()
    in_canal = (y < 4500) & (y > 3806)
    bed = np.maximum(-.2 - from_shore * np.where(in_canal, .6, STEEPNESS), np.where(in_canal, CANAL_BED, SEA_FLOOR))
    heights = np.where(sea, bed, np.maximum(heights, SHORE + .35)).astype("f4")
    dig_ponds(heights, AREA, config["ponds"])
    # a road that ends at a bridge must not dip towards the water
    before = heights.copy()
    below = [((heights < level - .6) & (np.hypot(x - east, y - north) < reach), level)
             for east, north, reach, level in config["bridgeEnds"]]
    for bank, level in below:
        heights[bank] = level
    roads = grade_side_roads(heights, [(line, width) for _, line, width, _ in config["roads"]], AREA)
    for bank, _ in below:
        heights[bank] = before[bank]
    return heights, sea, roads
