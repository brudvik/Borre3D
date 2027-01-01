"""Step ``south_shore``: data/south-shore-land.json, and the pictures of the ground between the main road and the sea,
from Steinbrygga to Åsgårdstrand, with Rishagerød and Mastebakke.

The shore, the roads, the yards and the fields are in config/south-shore.json. North of a line from Glenne to
Rishagerød they were traced in the aerial photo of 18 May 1964, and south of it in the photo of the summer of 1960
(norgeibilder.no); ways below the trees are from lines in OpenStreetMap. The heights are today's (Kartverket).
The rest is told in farmland.py. The step takes the simple trees out of data/scene.json where its tiles lie.
"""
import cv2
import numpy as np

from .farmland import Farmland, make_farmland
from .langgrunn import SEA_BED, SHORE
from .raster import Canvas
from .terrain import surface_height, wide_height
from .west_terrain import grade_side_roads

AREA = Canvas(west=-640, north=-560, scale=1, width=1070, height=1920)
SHALLOWS, STEEPNESS = (25, .045), .15  # metres out and how steep the sea floor is there, and how steep farther out


def _laser_height(x, y, kind="dtm"):
    """Heights of today at any points: "dtm" is bare ground, "dom" has trees and houses."""
    return wide_height(x, y) if kind == "dtm" else surface_height(x, y)


def _ground(config, canvas):
    """The heights with one point for each metre, and every road as points, angles, level and width."""
    heights = wide_height(*canvas.grid()).astype("f4")
    sea = canvas.draw_polygons([config["sea"]]) > 127
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    wide, slope = SHALLOWS
    floor = -.1 - np.minimum(from_shore, wide) * slope - np.maximum(from_shore - wide, 0) * STEEPNESS
    lowest = SHORE + np.minimum(from_water * .07, .9)
    heights = np.where(sea, np.maximum(floor, SEA_BED), np.maximum(heights, lowest))
    lines = [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"] if drive[1] >= 2]
    heights = heights.astype("f4")
    roads = grade_side_roads(heights, lines, canvas)
    return heights, roads


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    return make_farmland(Farmland(
        name="south-shore", photos="borre_1964", area=AREA, laser=_laser_height, ground=_ground, tracks={},
        houses=("borre", "aasgaardstrand"), beside=("glenne",), has_clearings=True))
