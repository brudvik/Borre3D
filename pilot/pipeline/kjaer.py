"""Step ``kjaer``: data/kjaer-land.json, and the pictures of the ground between Raveien and Åsgårdstrand, with
Kirkeenga, Jutestrand, Gullerød and Spettås.

The roads, the yards, the ponds and the gravel pits are in config/kjaer.json. They were traced in the aerial photo of
1960 (norgeibilder.no); ways below the trees are from lines in OpenStreetMap. The pit at Kirkeenga came between 1960 and
1963, and is from two slanting photos. The heights are today's (Kartverket), but the pits that were filled later are dug
again. The rest is told in farmland.py. The step takes the simple trees out of data/scene.json where its tiles lie.
"""
import cv2
import numpy as np

from .farmland import Farmland, make_farmland
from .raster import Canvas, blur
from .terrain import surface_height, wide_height
from .terrain_lattice import dig_ponds
from .west_terrain import grade_side_roads

AREA = Canvas(west=-1950, north=-2260, scale=1, width=1650, height=2290)
PIT_SIDE = .8  # how steep the sides of a gravel pit are


def _laser_height(x, y, kind="dtm"):
    """Heights of today at any points: "dtm" is bare ground, "dom" has trees and houses."""
    return wide_height(x, y) if kind == "dtm" else surface_height(x, y)


def _dig_pits(heights, pits):
    """Dig the gravel pits that have been filled since: each has an outline and a depth in metres."""
    for outline, depth in pits:
        inside = (AREA.draw_polygons([outline]) > 127).astype(np.uint8)
        from_edge = cv2.distanceTransform(inside, cv2.DIST_L2, 5)
        heights -= blur(np.minimum(from_edge * PIT_SIDE, depth).astype("f4"), 1.2)


def _ground(config, canvas):
    """The heights with one point for each metre, and every road as points, angles, level and width."""
    heights = wide_height(*canvas.grid()).astype("f4")
    _dig_pits(heights, config["pits"])
    dig_ponds(heights, canvas, config["ponds"])
    lines = [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"] if drive[1] >= 2]
    return heights, grade_side_roads(heights, lines, canvas)


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    return make_farmland(Farmland(
        name="kjaer", photos="adal_kjaer_1960", area=AREA, laser=_laser_height, ground=_ground, tracks={},
        houses=("aasgaardstrand", "adal"), beside=("adal", "south-shore"), has_clearings=True))
