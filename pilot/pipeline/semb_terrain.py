"""The ground at Semb hovedgård in 1964: today's laser heights, with the roads of the time and the shore of Borrevannet.

The greens, bunkers and buildings of the golf course and the riding hall came later, and are evened out. Part of the
step ``semb``.
"""
from functools import lru_cache

import cv2
import numpy as np

from .files import pack_heights, read_config, read_json, terrain_grid, unpack_heights
from .paths import DATA
from .raster import Canvas, blur
from .terrain import wide_height
from .terrain_lattice import Lattice, even_out
from .terrain_seams import areas_beside, join_seams
from .west_terrain import grade_side_roads, sample_raster

AREA = Canvas(west=-760, north=2170, scale=1, width=990, height=810)
SPACING = 2.5  # metres between the points of the tiles
PARK_SPACING = 1  # the same in the park, where there are banks and walls
STITCH = 7  # metres from the border of the park where it meets the tiles below
WATER_DEPTH = 2.2
AROUND = 45  # metres outside the tiles where the coarse land is bare ground, without raised woods
BELOW = .5  # how much lower than the tiles the coarse land lies
ABOVE_WATER = .12  # the marsh along the shore is at least so much higher than the lake


def _water(config):
    """Which part of the raster is the lake."""
    shore = config["lakeShore"]
    return AREA.polygon([[AREA.west - 50, shore[0][1]], *shore, [AREA.west - 50, shore[-1][1]]]) > .5


@lru_cache(maxsize=1)
def semb_ground():
    """The 1 m raster, where the lake is, and every road as points, angles, levels and width."""
    config = read_config("semb")
    heights = wide_height(*AREA.grid()).astype("f4")
    even_out(heights, AREA, config["changedSince"])
    for place in config["levelled"]:
        share = np.clip(blur((AREA.polygon(place["area"]) > .5).astype("f4"), place.get("soft", 1.2)) * 1.8, 0, 1)
        heights += (place["level"] - heights) * share
    water, level = _water(config), read_json(DATA / "scene.json")["water"]["level"]
    from_shore = cv2.distanceTransform(water.astype(np.uint8), cv2.DIST_L2, 5)
    bed = level - np.minimum(.15 + from_shore * .06, WATER_DEPTH)
    heights = np.where(water, bed, np.maximum(heights, level + ABOVE_WATER)).astype("f4")
    roads = grade_side_roads(heights, [(line, width) for _, line, width, _ in config["roads"]], AREA)
    return heights, water, roads


def semb_height(x, y):
    """Heights at any points."""
    return sample_raster(semb_ground()[0], x, y, AREA)


def settle_wide_terrain(grid):
    """Let the coarse land lie below the tiles, and be bare ground close to them."""
    west, south, east, north = read_config("semb")["lattice"]
    heights = unpack_heights(grid) / 100.
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    outside = np.maximum(np.maximum(west - x, x - east), np.maximum(south - y, y - north))
    under, beside = outside < -5, (outside >= -5) & (outside < AROUND)
    heights[under] = semb_height(x[under], y[under]) - BELOW
    bare = wide_height(x[beside], y[beside])
    heights[beside] = np.where(bare > read_json(DATA / "scene.json")["water"]["level"] + .8, bare, heights[beside])
    grid["h"] = pack_heights(heights)


def _park_tile(area, lattice):
    """The finer tile in the park. Its border lies on the tiles below."""
    west, south, east, north = area
    x, y = np.meshgrid(np.arange(west, east + .01, PARK_SPACING), np.arange(north, south - .01, -PARK_SPACING))
    border = np.minimum(np.minimum(x - west, east - x), np.minimum(y - south, north - y))
    share = np.clip(border / STITCH, 0, 1)
    share = share * share * (3 - 2 * share)
    heights = semb_height(x, y) * share + lattice.drawn(x, y) * (1 - share)
    return terrain_grid(west, north, x.shape[1], x.shape[0], PARK_SPACING, heights)


def semb_tiles(scene):
    """The terrain of every tile, the finest first."""
    config = read_config("semb")
    lattice = Lattice(config["lattice"], SPACING, semb_height)
    lattice.even_roads(semb_ground()[2])
    tiles = [dict(_park_tile(config["park"]["area"], lattice), picture=config["park"]["name"])]
    beside = [tile for tile in scene["westTiles"] if tile["picture"] in ("north2", "north3")]
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, [scene["wideTerrain"]], keep=others)
        join_seams(grid, beside, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles
