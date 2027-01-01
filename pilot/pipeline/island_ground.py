"""The heights of Løvøya, Mellomøya, Østøya and Vealøs, and the coarse land along the fjord to the north of them.

The heights are today's (Kartverket, in UTM zone 33). The shore is where the laser meets the water, for the photo of
18 May 1964 shows the same line nearly everywhere. Where it does not, config/islands.json tells what was land and what
was water. Used by the step ``islands``.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_opening, map_coordinates

from .files import terrain_grid, unpack_heights, write_jpeg
from .land_photo import read_photo
from .landscape_colour import paint_open_land
from .navy_ground import SEA_BED, SHORE, STEEPNESS, near_line
from .paths import DATA, TERRAIN_MODELS
from .raster import Canvas, blur
from .west_terrain import level_yard, sample_raster

LASER_WEST, LASER_NORTH = -1200, 8100  # the corner of the two models together, in local metres
WATER_LINE = .25  # metres. The laser shows waves that are lower than this
SMALLEST_ROCK = 30  # square metres
DEEP_REACH, DEEP_BED = 7, -4.  # metres from the line of a quay where the sea is deep at once, and how deep
FAR_LASER = Canvas(west=-4295, north=10065, scale=.1, width=760, height=420)
FAR_PIXEL = 2.4  # metres in the picture of the coast
CANOPY = 9  # metres that the coarse ground is raised in the woods
FAR_BED = -5
SEA = np.array([70, 122, 118], "f4")  # Lab. The page draws the water itself, above this

PLOT_SOIL = [92, 131, 139]  # Lab. Dug in the spring
PLOT_ROW = 2.6  # metres between the rows that can be told apart in the picture


@lru_cache(maxsize=1)
def _laser():
    """Both models as one image with the north up, and the sea at 0."""
    parts = [np.array(Image.open(TERRAIN_MODELS / f"dtm1_utm33_oyene_{side}.tif")).astype("f4") for side in "we"]
    heights = np.hstack(parts)
    return np.where((heights > -50) & (heights < 400), heights, 0)


def _land(heights, config, canvas):
    """Where there was land in 1964."""
    land = (heights > WATER_LINE).astype(np.uint8)
    for outline in config["filledLater"]:
        land[canvas.polygon(outline) > .5] = 0
    for outline in config["landThen"]:
        land[canvas.polygon(outline) > .5] = 1
    count, parts, sizes, _ = cv2.connectedComponentsWithStats(land, connectivity=4)
    large = np.arange(count)[sizes[:, cv2.CC_STAT_AREA] >= SMALLEST_ROCK]
    return np.isin(parts, large[large > 0])


def island_ground(config, canvas):
    """The heights with one point for each metre, and where the sea is."""
    x, y = canvas.grid()
    heights = map_coordinates(_laser(), [LASER_NORTH - .5 - y, x - LASER_WEST - .5], order=1).astype("f4")
    land = _land(heights, config, canvas)
    for place in config["levelled"]:
        level_yard(heights, place, canvas)
    from_shore = cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform(land.astype(np.uint8), cv2.DIST_L2, 5)
    bed = np.maximum(-.1 - from_shore * STEEPNESS, SEA_BED)
    for quay in config["quays"]:
        near = near_line(canvas, quay["line"], DEEP_REACH)
        bed[near & ~land] = DEEP_BED
        heights[near & land] = quay["level"]
    lowest = SHORE + np.minimum(from_water * .1, .9)
    return np.where(land, np.maximum(heights, lowest), bed).astype("f4"), ~land


def dig_plots(colours, plots, canvas):
    """Give the small fields bare, dark soil in rows. A plot is its outline, and the angle of the rows in degrees."""
    x, y = canvas.grid()
    for outline, degrees in plots:
        angle = np.deg2rad(degrees)
        across = y * np.cos(angle) - x * np.sin(angle)
        rows = np.sin(across * 2 * np.pi / PLOT_ROW) * 4 + np.sin(across * 2 * np.pi / (PLOT_ROW * 4.7)) * 5
        weight = blur(canvas.draw_polygons([outline]) / 255., .9)[..., None] * .92
        soil = np.dstack([PLOT_SOIL[0] + rows, *(np.full_like(rows, tone) for tone in PLOT_SOIL[1:])])
        colours = colours * (1 - weight) + soil * weight
    return colours.astype("f4")


def _far_laser(kind):
    """A height model with ten metres between the points, without the wild numbers over the sea."""
    heights = np.array(Image.open(TERRAIN_MODELS / f"{kind}10_utm33_237800_6597300_760x420.tif")).astype("f4")
    return np.where((heights > -50) & (heights < 400), heights, 0)


def north_coast(config, hills, wide):
    """The coarse grid from Nykirke to the fjord, with the woods as higher ground, and its picture.

    It meets the land around Solhøiden (``hills``) and the wide landscape south of it (``wide``) along their edges.
    """
    place = config["coast"]
    west, north, spacing, columns, rows = (place[key] for key in ("west", "north", "spacing", "columns", "rows"))
    x, y = np.meshgrid(west + spacing * np.arange(columns), north - spacing * np.arange(rows))
    bare = _far_laser("dtm")
    land = binary_opening(bare > .6, np.ones((3, 3)))
    wooded = blur((_far_laser("dom") - bare > 4).astype("f4"), 1) * land
    heights = sample_raster(np.where(land, bare, FAR_BED).astype("f4"), x, y, FAR_LASER)
    heights += np.clip((sample_raster(wooded.astype("f4"), x, y, FAR_LASER) - .45) / .4, 0, 1) * CANOPY

    size = round((columns - 1) * spacing / FAR_PIXEL), round((rows - 1) * spacing / FAR_PIXEL)
    canvas = Canvas(west, north, 1 / FAR_PIXEL, *size)
    points = canvas.grid()
    water = sample_raster(land.astype("f4"), *points, FAR_LASER) < .5
    image = read_photo("", config["coastPhotos"], canvas)
    image[canvas.draw_polygons(config["buttons"]) > 0] = 80  # the buttons of the web page
    woods = (sample_raster(wooded.astype("f4"), *points, FAR_LASER) > .5) & ~water & (image < 125)
    colours = paint_open_land(np.where(water, 128, image), woods, water, np.random.default_rng(1964))
    picture = np.clip(np.where(water[..., None], SEA, colours), 0, 255).astype(np.uint8)
    write_jpeg(DATA / f"ground-{place['picture']}.jpg", cv2.cvtColor(picture, cv2.COLOR_LAB2BGR), 80)

    for other in (hills, wide):
        level = unpack_heights(other) / 100
        column, row = (x - other["x0"]) / other["d"], (other["y0"] - y) / other["d"]
        edge = (column >= 0) & (column <= other["nx"] - 1) & (row >= 0) & (row <= other["ny"] - 1)
        rim = edge & ((column == other["nx"] - 1) | (row == 0))
        level = level[row[rim].round().astype(int), column[rim].round().astype(int)]
        heights[rim] = np.where(level < .35, FAR_BED, level)
    return dict(terrain_grid(west, north, columns, rows, spacing, heights), picture=place["picture"])
