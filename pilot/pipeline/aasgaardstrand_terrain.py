"""The ground from Glenne to Åsgårdstrand around 1960: today's laser heights, with even roads and the sea.

Part of the step ``landscape``. The lines are in config/aasgaardstrand.json, measured in the photo of 1960.
"""
from functools import lru_cache

import cv2
import numpy as np

from .aasgaardstrand_photo import ROUTE_METRE as ROUTE_GROUND
from .aasgaardstrand_photo import route_photo
from .files import read_config
from .raster import blur
from .seabed import shelving_bed
from .terrain import wide_height
from .terrain_lattice import dig_ponds
from .west_terrain import dense, grade, levels_along, sample_raster

SEA_BED = -2.2
SHORE = .3  # today's ground lower than this is sea
LOW_FILL = 2.5  # piers and fill lower than this were sea, if the photo of 1960 shows water there


def _water_in_1960():
    """Where the photo of 1960 shows dark, even water. Piers and fill of later years lie there today."""
    image, known = route_photo()
    size = ROUTE_GROUND.width, ROUTE_GROUND.height
    image, known = (cv2.resize(values, size, interpolation=cv2.INTER_AREA) for values in (image, known))
    mean = blur(image, 4)
    deviation = np.sqrt(np.maximum(blur(image * image, 4) - mean * mean, 0))
    water = ((mean < 98) & (deviation < 13) & (known > .9)).astype(np.uint8)
    return cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0


def main_roads(config):
    """The three main roads by name, with their widths."""
    return {name: (config[name], config[f"{name}Width"]) for name in ("raveien", "kjaerveien", "coastRoad")}


def _raise_rocks(heights, rocks):
    """Skerries that the photo shows above the water, and the laser heights do not. Rounded: x, y, radius, top."""
    x, y = ROUTE_GROUND.grid()
    for east, north, radius, top in rocks:
        share = np.hypot(x - east, y - north) / radius
        near = share < 1.5
        heights[near] = np.maximum(heights[near], top - (top - SEA_BED) * share[near] ** 2 * .6)


def _above_ponds(level, points, ponds):
    """Lift a street that passes a pond, so that its water does not run out over it."""
    for pond in ponds:
        outline = np.array(pond["outline"], "f4")
        beside = np.array([cv2.pointPolygonTest(outline, (float(x), float(y)), True) for x, y in points])
        level = np.maximum(level, pond["level"] + .3 - np.maximum(-beside - 6, 0) * .2)
    return level


@lru_cache(maxsize=1)
def route_ground():
    """The 1 m raster, where the sea is, and every road as points, angles, levels and width."""
    config = read_config("aasgaardstrand")
    heights = wide_height(*ROUTE_GROUND.grid()).astype("f4")
    sea = (heights < SHORE) | (heights < LOW_FILL) & _water_in_1960()
    sea |= ROUTE_GROUND.draw_polygons(config["seaIn1960"]) > 127  # piers and breakwaters of later years
    depth = np.clip(blur(sea.astype("f4"), 2.5) * 2 - 1, 0, 1)
    heights = shelving_bed(np.where(sea, SEA_BED * depth - .15, heights), sea, ROUTE_GROUND.scale)
    _raise_rocks(heights, config["rocks"])
    dig_ponds(heights, ROUTE_GROUND, config["ponds"])
    lines = {}
    for name, (line, width) in main_roads(config).items():
        points, angles = dense(line)
        level = levels_along(heights, points, [], ROUTE_GROUND)
        lines[name] = points, angles, level, width
        grade(heights, points, level, width / 2 + 1, ROUTE_GROUND)
    for i, (line, width, _, _) in enumerate(config["streets"]):
        points, angles = dense(line)
        if len(points) > 4:
            level = np.maximum(levels_along(heights, points, [], ROUTE_GROUND), .6)  # streets out on a pier
            level = _above_ponds(level, points, config["ponds"])
            grade(heights, points, level, width / 2 + .5, ROUTE_GROUND)
            lines[f"street {i}"] = points, angles, level, width
    return heights, sea, lines


def route_height(x, y):
    """Heights at any points, from the raster where it reaches and from the laser heights outside it."""
    heights, _, _ = route_ground()
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float))
    inside = ((x > ROUTE_GROUND.west + 1) & (x < ROUTE_GROUND.west + ROUTE_GROUND.width - 2)
              & (y < ROUTE_GROUND.north - 1) & (y > ROUTE_GROUND.north - ROUTE_GROUND.height + 2))
    return np.where(inside, sample_raster(heights, x, y, ROUTE_GROUND), wide_height(x, y))
