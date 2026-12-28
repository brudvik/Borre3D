"""The ground from Kirkebakken to Horten around 1960: today's laser heights, put back to how they were.

The railway gets an even level again, the bridge over it gets its opening, and the parks that were filled up
in the fjord later become sea.
"""
from functools import lru_cache

import numpy as np

from .files import read_config
from .granly import restore_ground
from .north_photo import NORTH
from .raster import blur
from .terrain import wide_height
from .west_terrain import (RAIL_HALF_WIDTH, crossing_point, dense, describe_bridge, grade, lead_to_bridge, levels_along,
                           open_bridges, sample_raster)

SEA_BED = -2.2


@lru_cache(maxsize=1)
def north_ground():
    """The whole 1 m raster, the bridges, where there was sea, and the lines of the ways."""
    config = read_config("north")
    heights = wide_height(*NORTH.grid()).astype("f4")
    restore_ground(heights, NORTH)
    sea = NORTH.polygon(config["sea"])
    depth = np.clip(blur(sea, 2.5) * 2 - 1, 0, 1)
    heights = np.where(sea > .5, SEA_BED * depth - .15, np.maximum(heights, .5))

    lines = {}
    for name, line, unknown in (("railway", config["railway"], config["unknownRailLevels"]),
                                ("road", config["bridgeRoad"], []), ("main", config["road"], []),
                                ("town", config["townRoad"], []), ("block", config["stationBlock"], [])):
        points, angles = dense(line)
        lines[name] = points, angles, levels_along(heights, points, unknown, NORTH)
    for bridge in config["bridges"]:
        bridge["at"] = crossing_point(lines, bridge["at"])
        lead_to_bridge(lines["road"], bridge)
    grade(heights, lines["main"][0], lines["main"][2], config["roadWidth"] / 2 + 1, NORTH)
    grade(heights, lines["block"][0], lines["block"][2], 3.2, NORTH)
    grade(heights, lines["town"][0], lines["town"][2], config["townRoadWidth"] / 2 + 1, NORTH)
    grade(heights, lines["road"][0], lines["road"][2], 3.2, NORTH)

    # every track in the yard lies as high as the main track beside it
    rail, _, level = lines["railway"]
    yard = NORTH.polygon(config["yardGravel"]) > .5
    rows, columns = np.nonzero(yard)
    along = np.argsort(rail[:, 1])
    even = np.interp(NORTH.north - rows - (NORTH.west + columns - 1740) * -.367, rail[along, 1], level[along])
    heights[rows, columns] = even
    for line in config["tracks"].values():
        points, _ = dense(line)
        grade(heights, points, np.interp(points[:, 1], rail[along, 1], level[along]), RAIL_HALF_WIDTH, NORTH)
    grade(heights, rail, level, RAIL_HALF_WIDTH, NORTH)
    return heights, [describe_bridge(bridge, lines) for bridge in config["bridges"]], sea > .5, lines


def north_height(x, y):
    """Heights at any points, with the opening of the bridge."""
    heights, bridges, _, lines = north_ground()
    x, y = np.asarray(x, "f4"), np.asarray(y, "f4")
    return open_bridges(sample_raster(heights, x, y, NORTH), bridges, lines["road"], x, y)
