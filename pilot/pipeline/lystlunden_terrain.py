"""The ground around Lystlunden and the canal in 1964: today's laser heights without what was built later.

Part of the step ``lystlunden``.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from .files import read_config, read_json, unpack_heights
from .paths import DATA, TERRAIN_MODELS
from .projection import local_to_utm32
from .raster import Canvas, blur
from .stadium_ground import raise_stadium
from .terrain_lattice import dig_ponds, even_out
from .west_terrain import grade_side_roads

AREA = Canvas(west=1566, north=4660, scale=1, width=978, height=1128)
LASER = "{}1_utm32_583900_6587000_1400x1400.tif"
WEST, TOP = 583900.5, 6588399.5  # of the laser model
SHORE = .3  # today's ground lower than this is sea
SEA_FLOOR, STEEPNESS = -3.5, .16
CANAL_BED = -2.2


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
    raise_stadium(heights, AREA, config["stadium"])
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    x, y = AREA.grid()
    in_canal = (y < 4500) & (y > 3806)
    bed = np.maximum(-.2 - from_shore * np.where(in_canal, .6, STEEPNESS), np.where(in_canal, CANAL_BED, SEA_FLOOR))
    heights = np.where(sea, bed, np.maximum(heights, SHORE + .35)).astype("f4")
    dig_ponds(heights, AREA, config["ponds"])
    roads = grade_side_roads(heights, [(line, width) for _, line, width, _ in config["roads"]], AREA)
    return heights, sea, roads
