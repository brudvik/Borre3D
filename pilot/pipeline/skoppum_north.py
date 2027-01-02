"""Step ``skoppum_north``: data/skoppum-north-land.json, and the pictures of the ground north and east of Skoppum, along
Vikveien and Nykirkeveien with the farms at Rygland, Solberg, Sande and Kjær.

The roads, the drives and the yards are in config/skoppum-north.json. They were traced in the aerial photo of
18 May 1964 (norgeibilder.no), from lines in OpenStreetMap. The heights are today's (Kartverket, in UTM zone 33), and
only the beds of the railway and the roads are made even. The rest is told in farmland.py. The step takes the simple
trees out of data/scene.json where its tiles lie, and writes the main line from Nykirke there, as ``northLine``.
"""
from functools import lru_cache

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from .brooks import dig_brooks, plant_banks
from .farmland import Farmland, make_farmland
from .files import read_config
from .paths import TERRAIN_MODELS
from .raster import Canvas
from .west_terrain import dense, grade, grade_side_roads, levels_along

AREA = Canvas(west=-3280, north=2680, scale=1, width=2260, height=2140)
TRACK_HALF_WIDTH = 4.2  # metres from the middle of the track to the edge of the embankment
TRACK_EVEN = 40  # metres of the railway that are evened out together


@lru_cache(maxsize=2)
def _laser(kind):
    """A model as an image with the north up: "dtm" is bare ground, "dom" has trees and houses."""
    return np.array(Image.open(TERRAIN_MODELS / f"{kind}1_utm33_skoppum_nord.tif")).astype("f4")


def _laser_height(x, y, kind="dtm"):
    """Heights of today at any points in the area."""
    return map_coordinates(_laser(kind), [AREA.north - .5 - y, x - AREA.west - .5], order=1, mode="nearest")


def main_line_north():
    """The main line from the north edge of the model, through Nykirke and as far as the tracks of the step ``adal``."""
    return read_config("nykirke")["northLine"] + read_config("skoppum-north")["northLine"]


def _branch():
    """The railway from Skoppum, where the page begins to draw the Horten line, as far south as the area goes."""
    return [point for point in read_config("west")["railway"] if point[1] > AREA.north - AREA.height + 60
            and point[0] < -2000]


def _ground(config, canvas):
    """The heights with one point for each metre, and every road as points, angles, level and width."""
    heights = _laser_height(*canvas.grid()).astype("f4")
    points, _ = dense(config["northLine"] + _branch()[1:])
    level = levels_along(heights, points, config["unknownRailLevels"], canvas, TRACK_EVEN)
    grade(heights, points, level, TRACK_HALF_WIDTH, canvas)
    dig_brooks(heights, canvas)
    lines = [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"] if drive[1] >= 2.6]
    roads = grade_side_roads(heights, lines, canvas)
    grade(heights, points, level, TRACK_HALF_WIDTH, canvas)  # once more, where the roads come close
    return heights, roads


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    return make_farmland(Farmland(
        name="skoppum-north", photos="skoppum", area=AREA, laser=_laser_height, ground=_ground,
        tracks={"northLine": main_line_north()}, passing=(_branch(),),
        houses=("skoppum",), banks=plant_banks, beside=("skoppum", "adal")))
