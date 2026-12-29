"""The wide landscape south of Borre, past Åsgårdstrand: a 30 m grid and its ground texture.

South of the wide terrain it takes its place. In the wide terrain east of the farms south of Kirkebakken, where the
aerial photo of 1964 ends, the woods and fields of 1960 are put in instead of the drawn ones.

Part of the step ``landscape``. The heights are Kartverket's 10 m model, and the 1 m models where they reach. The
colours come from the photo of 1960 where it reaches, and elsewhere from the slope: steep ground is forest.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, median_filter

from .aasgaardstrand_photo import ROUTE_METRE
from .files import pack_heights, read_image, terrain_grid, unpack_heights, write_jpeg
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .paths import DATA, INPUTS, WORK
from .projection import local_to_utm32
from .raster import blur, noise
from .south_ground import PHOTO_1964_ENDS
from .south_photo import SOUTH as FARMS
from .terrain import wide_height
from .wide_terrain import model_10m

SPACING = 30
WEST, EAST, NORTH, SOUTH = -4600, 3080, -2470, -6100  # on the lines of the wide grid, which ends at -2500
PIXELS_PER_CELL = 6
FOREST = np.array([84, 122, 139], "f4")  # Lab
SEA_FLOOR = -4.
CANOPY = 8  # metres that the woods are raised far away
FADE = 70  # metres at the edge where the photo meets the drawn landscape
TREE_TOPS = np.array([66, 119, 139], "f4")  # Lab, the woods seen from above


def _heights_10m(x, y):
    """Kartverket's 10 m model south of Borre at points, without its errors. The sea is below 0."""
    heights = np.array(Image.open(INPUTS / "terrain-10m-south.tif")).astype("f4")
    heights[~((heights > -5) & (heights < 400))] = SEA_FLOOR
    heights = np.where(np.abs(heights - median_filter(heights, 7)) > 25, median_filter(heights, 7), heights)
    east, north = local_to_utm32(x, y)
    rows, columns = (6582000 - north) / 10 - .5, (east - 578000) / 10 - .5
    south = map_coordinates(heights, [rows, columns], order=1, mode="nearest")
    # north of this model, the one the wide terrain is made from
    rows, columns = (6590500 - north) / 10 - .5, (east - 577500) / 10 - .5
    wide = map_coordinates(model_10m(), [rows, columns], order=1, mode="nearest")
    return np.where(north > 6581990, wide, south)


def route_wide_heights():
    """The heights of the grid, one row for each y."""
    x, y = np.meshgrid(np.arange(WEST, EAST + 1, SPACING, dtype=float),
                       np.arange(NORTH, SOUTH - 1, -SPACING, dtype=float))
    heights = _heights_10m(x, y)
    finer = wide_height(x, y)
    east, north = local_to_utm32(x, y)
    inside = (east > 581000) & (east < 585000) & (north > 6578500) & (north < 6581500)
    heights = np.where(inside, finer, heights)
    return x, y, np.where(heights < .3, np.minimum(heights, SEA_FLOOR), heights)


def _colours(x, y, heights, photo, woods, rng):
    """The ground in colour (Lab), PIXELS_PER_CELL pixels for each cell."""
    size = (x.shape[1] - 1) * PIXELS_PER_CELL, (x.shape[0] - 1) * PIXELS_PER_CELL
    fine = cv2.resize(heights.astype("f4"), size, interpolation=cv2.INTER_CUBIC)
    slope_y, slope_x = np.gradient(blur(heights.astype("f4"), 1.))
    steep = blur(((np.hypot(slope_x, slope_y) / SPACING > .06) | (heights > 70)).astype("f4"), 1.2)
    forest = cv2.resize(steep, size, interpolation=cv2.INTER_CUBIC)
    tone = 1 + noise(rng, (size[1], size[0]), 14, .9)
    pixel = SPACING / PIXELS_PER_CELL
    transform = np.array([[1 / pixel, 0, (ROUTE_METRE.west - WEST) / pixel],
                          [0, 1 / pixel, (NORTH - ROUTE_METRE.north) / pixel]], "f4")
    known = cv2.warpAffine(np.pad(np.ones((ROUTE_METRE.height - 80, ROUTE_METRE.width - 80), "f4"), 40), transform,
                           size, flags=cv2.INTER_AREA)
    known = blur(known, 8)
    seen = cv2.warpAffine(photo, transform, size, flags=cv2.INTER_AREA)
    seen_woods = cv2.warpAffine(woods.astype("f4"), transform, size, flags=cv2.INTER_AREA)
    tone = tone * (1 - known) + np.clip(seen / np.maximum(blur(seen, 30), 60), .62, 1.4) * known
    forest = forest * (1 - known) + seen_woods * known
    lab = np.dstack([np.interp(np.clip(tone, .62, 1.4), FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    forest = np.clip(forest, 0, 1)[..., None]
    lab = lab * (1 - forest) + (FOREST + noise(rng, fine.shape, 4, 8)[..., None] * [1, .1, .1]) * forest
    lab[fine < .2] = [70, 126, 122]  # under the sea, which hides it
    return lab


def route_wide_grid(photo, woods, rng):
    """The grid for scene.json, with the woods raised, and write its ground texture."""
    x, y, heights = route_wide_heights()
    transform = np.array([[1 / SPACING, 0, (ROUTE_METRE.west - WEST) / SPACING],
                          [0, 1 / SPACING, (NORTH - ROUTE_METRE.north) / SPACING]], "f4")
    density = cv2.warpAffine(blur(woods.astype("f4"), 8), transform, (x.shape[1], x.shape[0]), flags=cv2.INTER_AREA)
    canopy = 8 + rng.uniform(-2, 2, heights.shape)
    raised = heights + np.clip((density - .45) / .4, 0, 1) * canopy * (heights > .5)
    lab = _colours(x, y, heights, photo, woods, rng)
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / "ground-aasgaardstrand-wide.jpg", image, 80)
    return terrain_grid(WEST, NORTH, x.shape[1], x.shape[0], SPACING, raised)


def _filled(x, y, margin=0):
    """Which points of the wide terrain get the photo of 1960: south of the photo of 1964, but not at the farms."""
    photo = ((x > ROUTE_METRE.west + margin) & (x < ROUTE_METRE.west + ROUTE_METRE.width - margin)
             & (y < ROUTE_METRE.north - margin) & (y > ROUTE_METRE.north - ROUTE_METRE.height + margin))
    farms = ((x > FARMS.west - margin) & (x < FARMS.west + FARMS.width + margin)
             & (y > FARMS.north - FARMS.height - margin))
    return photo & ~farms & (y < PHOTO_1964_ENDS - margin)


def _at(raster, x, y):
    """The values of a raster over the photo at points."""
    rows = np.clip((ROUTE_METRE.north - y).astype(int), 0, ROUTE_METRE.height - 1)
    return raster[rows, np.clip((x - ROUTE_METRE.west).astype(int), 0, ROUTE_METRE.width - 1)]


def settle_wide_terrain(grid, woods):
    """In the wide terrain, today's bare ground, with the woods of 1960 raised above the fields."""
    heights = unpack_heights(grid) / 100.
    bare = np.load(WORK / "wide-heights.npy")
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    here = _filled(x, y)
    wood = np.clip((_at(blur(woods.astype("f4"), 12), x[here], y[here]) - .5) / .3, 0, 1)
    heights[here] = bare[here] + wood * CANOPY * (bare[here] > .5)
    grid["h"] = pack_heights(heights)


def paint_wide_ground(grid, colours, photo, woods):
    """Paint the photo of 1960 into the picture of the wide landscape."""
    path = DATA / "ground-wide.jpg"
    wide = cv2.cvtColor(read_image(path), cv2.COLOR_BGR2LAB).astype("f4")
    tops = np.dstack([TREE_TOPS[0] + np.clip(photo - 80, -25, 45) * .5,
                      np.full(photo.shape, TREE_TOPS[1]), np.full(photo.shape, TREE_TOPS[2])]).astype("f4")
    wooded = blur(woods.astype("f4"), 2)[..., None]
    colours = colours * (1 - wooded) + tops * wooded
    x, y = ROUTE_METRE.grid()
    inside = _filled(x, y).astype(np.uint8)
    share = np.clip(cv2.distanceTransform(inside, cv2.DIST_L2, 5) / FADE, 0, 1).astype("f4")
    metres = (grid["nx"] - 1) * grid["d"] / wide.shape[1]
    transform = np.array([[1 / metres, 0, (ROUTE_METRE.west - grid["x0"]) / metres],
                          [0, 1 / metres, (grid["y0"] - ROUTE_METRE.north) / metres]], "f4")
    size = wide.shape[1], wide.shape[0]
    share = cv2.warpAffine(share, transform, size)[..., None]
    painted = cv2.warpAffine(blur(colours.astype("f4"), metres / 2.4), transform, size, flags=cv2.INTER_AREA)
    lab = wide * (1 - share) + painted * share
    write_jpeg(path, cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), 80)
