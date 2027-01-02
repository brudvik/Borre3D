"""The coarse land west of the wide landscape, around the places of the step ``nykirke``, and its picture.

The heights are today's (Kartverket), with the woods as higher ground. The picture is made from the aerial photo of 14
June 1954 (norgeibilder.no). Farther west and south than that photo goes, only the woods of today are known.
"""
import cv2
import numpy as np
from PIL import Image

from .files import pack_heights, read_config, read_json, terrain_grid, unpack_heights, write_jpeg, write_json
from .land_photo import read_photo
from .landscape_colour import paint_open_land
from .paths import DATA, TERRAIN_MODELS
from .raster import Canvas, blur
from .west_terrain import sample_raster

LASER = Canvas(west=-7395, north=8595, scale=.1, width=330, height=760)  # its points are in the middle of the squares
# The settings with the detailed ground beside it.
PLACES = "nykirke", "kopstad", "falkensten", "vikveien", "borrevannet", "skogland"
WEST, NORTH, SPACING, COLUMNS, ROWS = -7210, 8390, 30, 101, 241
PIXEL = 2.4  # metres in the picture
CANOPY = 9  # metres that the ground is raised in the woods
FADE = 70, 130  # metres from the detailed ground to where the woods begin to rise, and how long they take
NO_PHOTO = 132  # the grey tone of open land where no photo is


def _laser(kind):
    """A height model with ten metres between the points."""
    heights = np.array(Image.open(TERRAIN_MODELS / f"{kind}10_utm33_234700_6592430_330x760.tif")).astype("f4")
    return np.where((heights > -50) & (heights < 500), heights, 0)


def _rise(x, y):
    """How much of the height of the woods there is at these points: nothing close to the detailed ground, where the
    trees are drawn one by one."""
    away = np.full(x.shape, 1e9)
    for name in PLACES:
        for west, south, east, north in (tile["area"] for tile in read_config(name)["tiles"]):
            away = np.minimum(away, np.hypot(np.maximum(np.maximum(west - x, x - east), 0),
                                             np.maximum(np.maximum(south - y, y - north), 0)))
    return np.clip((away - FADE[0]) / FADE[1], 0, 1)


def _lower_woods(name, key, laser_height):
    """Lower the woods of a coarse grid that another step has made, where the new detailed ground lies beside it."""
    land = read_json(DATA / f"{name}-land.json")
    grid = land[key]
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    rise, heights = _rise(x, y), unpack_heights(grid) / 100
    near = (rise < 1) & (x > -6290) & (x < 890) & (y > 2510) & (y < 7990)
    heights[near] = np.minimum(heights[near], laser_height(x[near], y[near]) + CANOPY * rise[near])
    grid["h"] = pack_heights(heights)
    write_json(DATA / f"{name}-land.json", land)
    return grid


def _meet(heights, x, y, other):
    """Give the points along the edges of another coarse grid the heights that it has there."""
    level = unpack_heights(other) / 100
    column, row = (x - other["x0"]) / other["d"], (other["y0"] - y) / other["d"]
    inside = (column >= 0) & (column <= other["nx"] - 1) & (row >= 0) & (row <= other["ny"] - 1)
    rim = inside & ((column == 0) | (row == 0))
    heights[rim] = level[row[rim].round().astype(int), column[rim].round().astype(int)]


def make_west_country(scene, laser_height):
    """Write the picture and the grid, which meets the other coarse grids along their edges.

    It gives back all the coarse grids in the north, the finest in woods and hills last.
    """
    x, y = np.meshgrid(WEST + SPACING * np.arange(COLUMNS), NORTH - SPACING * np.arange(ROWS))
    bare = _laser("dtm")
    wooded = blur((_laser("dom") - bare > 4).astype("f4"), 1)
    heights = sample_raster(bare, x, y, LASER)
    heights = heights + np.clip((sample_raster(wooded, x, y, LASER) - .45) / .4, 0, 1) * CANOPY * _rise(x, y)

    size = round((COLUMNS - 1) * SPACING / PIXEL), round((ROWS - 1) * SPACING / PIXEL)
    canvas = Canvas(WEST, NORTH, 1 / PIXEL, *size)
    image = read_photo("nykirke", [["vest_samlet_1954_2400.png", WEST, NORTH, PIXEL]], canvas)
    image = np.where(image < 1, NO_PHOTO, image).astype("f4")
    woods = (sample_raster(wooded, *canvas.grid(), LASER) > .5) & (image < 140)
    nothing = np.zeros(woods.shape, bool)
    colours = paint_open_land(image, woods, nothing, np.random.default_rng(1954))
    picture = cv2.cvtColor(np.clip(colours, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / "ground-west-country.jpg", picture, 80)

    hills, coast = _lower_woods("solhoiden", "around", laser_height), _lower_woods("islands", "coast", laser_height)
    for other in (coast, hills, scene["wideTerrain"]):
        _meet(heights, x, y, other)
    grid = terrain_grid(WEST, NORTH, COLUMNS, ROWS, SPACING, heights)
    write_json(DATA / "west-country.json", grid)
    return coast, grid, hills
