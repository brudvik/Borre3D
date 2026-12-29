"""The ground at the market garden south of Steinbrygga, where the terrain of the park ends.

Part of the step ``landscape``. The roads are those in config/park.json. The houses, trees and gardens have files of
their own in data/borre.
"""
import cv2
import numpy as np

from .files import pack_heights, read_config, unpack_heights, write_jpeg
from .park_ground import add_beach, open_land
from .park_terrain import park_roads
from .paths import DATA
from .raster import Canvas, noise
from .road_mask import tile_road_channels, write_road_mask
from .shore_photo import in_park_tones, shore_photo
from .terrain import wide_height
from .terrain_lattice import Lattice
from .terrain_seams import join_seams

NAME, AREA = "shore1", (190, -810, 440, -690)
SPACING = 2  # metres
WATERLINE = .3  # the laser heights of the sea lie between 0 and this


def _shore_height(x, y):
    """Today's laser heights, with a bed that falls away from the shore."""
    heights = np.array(wide_height(x, y), "f4")
    wet = (heights < WATERLINE).astype(np.uint8)
    out = cv2.distanceTransform(wet, cv2.DIST_L2, 5) * SPACING
    return np.where(wet > 0, np.maximum(-.1 - out * .07, -2.6), heights)


def _lower_the_sea(grid):
    """In the wide terrain, dark water in the photo was taken for woods and raised. Put the sea back."""
    west, south, east, north = AREA
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    here = (x > west - 100) & (x < east + 700) & (y > south - 200) & (y < north + 100)
    wet = np.zeros(here.shape, bool)
    wet[here] = np.array(wide_height(x[here], y[here])) < WATERLINE
    heights = unpack_heights(grid) / 100.
    grid["h"] = pack_heights(np.where(wet, np.minimum(heights, -2.5), heights))


def _write_pictures(rng):
    """The road mask and the ground texture, in the same colours as the park beside it."""
    west, south, east, north = AREA
    canvas = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    channels = tile_road_channels(park_roads(read_config("park")), *AREA)
    write_road_mask(DATA / f"road-mask-{NAME}.jpg", (channels * 255).astype(np.uint8))
    photo, _ = shore_photo(canvas)
    lab = open_land(*in_park_tones(photo), np.zeros(canvas.shape, "f4"))
    add_beach(lab, canvas, wide_height(*canvas.grid()), np.zeros(canvas.shape), noise(rng, canvas.shape, 1, 9),
              noise(rng, canvas.shape, 12, 90))
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{NAME}.jpg", image, 84)


def add_shore(scene):
    """Add the tile to the scene, and take away the simple trees on it."""
    west, south, east, north = AREA
    _lower_the_sea(scene["wideTerrain"])
    grid = Lattice(AREA, SPACING, _shore_height).tile(*AREA)
    join_seams(grid, [scene["wideTerrain"]], keep=[[200, -700, 950, 340]])
    scene["westTiles"].append(dict(grid, picture=NAME))
    _write_pictures(np.random.default_rng(17))
    for name in ("distantTrees", "wideTrees"):
        scene[name] = [tree for tree in scene[name]
                       if not (west < tree[0] < east and south < tree[1] < north)]
