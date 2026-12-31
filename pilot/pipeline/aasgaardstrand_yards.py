"""Yards, drives and lawns in Åsgårdstrand, which are too small to be found in the aerial photo of the whole route.

Part of the step ``landscape``. The outlines in config/aasgaardstrand.json were read from the vertical photo of 1960 and
from oblique colour photos of the same summer:

* ``yards``: the outline, the surface (``gravel`` or ``greyGravel``) and a name
* ``drives``: the line of a gravel drive with two wheel tracks, its width and a name
* ``lawns``: the outline and a name. Dry lawns are so bright in the photo that they would be painted as sand
* ``heaths``: the outline and a name of open ground with heather, dry grass and bare rock
* ``mown``: the same for ground with short grass that keeps the colour of the photo. Lawns are mown, too
"""
import cv2
import numpy as np

from .aasgaardstrand_photo import ROUTE_METRE
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .raster import Canvas, blur
from .road_mask import edge_distance, tile_road_channels
from .roads import GRAVEL, Road

SCALE, FINER = 2, 3  # pixels for each metre in the mask, and how much finer the yards are drawn
PLAIN = .3  # in the blue channel, where there are no wheel tracks
MOWN = .2  # in the blue channel, where the page draws short grass
GREY = np.array([138, 127, 120], "f4")  # Lab. The page paints gravel grey where the ground is bluer than it is red
HEATH = np.array([-17, 6, 0], "f4")  # Lab: darker, redder and less yellow than the grass around
HEATH_PATCHES = np.array([7, 4, -5], "f4")  # how much that changes from patch to patch
LAWN_TONE, LAWN_SHARE = .97, .8  # how light a lawn is compared to the land around, and how much of that is used


def add_yards(channels, config, area):
    """The mask of a tile with its drives and yards added to the roads."""
    west, south, east, north = area
    drives = [Road(name, line, width, GRAVEL) for line, width, name in config["drives"]]
    drawn = tile_road_channels(drives, *area)
    channels = channels.copy()
    channels[..., 2] = np.maximum(channels[..., 2], drawn[..., 2])
    on_drive = drawn[..., 2] > .5
    channels[on_drive, 0] = drawn[on_drive, 0]
    canvas = Canvas(west, north, SCALE * FINER, (east - west) * SCALE * FINER, (north - south) * SCALE * FINER)
    size = (east - west) * SCALE, (north - south) * SCALE
    smooth = config.get("smoothYards")  # with no trace in the yards of the roads that lead to them
    for channel, is_paved in ((2, False), (1, True)):
        yards = canvas.draw_polygons([outline for outline, surface, _ in config["yards"]
                                      if (surface == "asphalt") == is_paved or smooth and not is_paved]) / 255.
        edge = cv2.resize(edge_distance(yards, canvas.scale).astype("f4"), size, interpolation=cv2.INTER_AREA)
        channels[..., channel] = np.maximum(channels[..., channel], edge)
        if smooth:  # the wheel tracks of the roads end where the yard begins
            share = np.clip((edge - .5) * 4, 0, 1)
            channels[..., 0] = channels[..., 0] * (1 - share) + PLAIN * share
    mown = canvas.draw_polygons([outline for outline, _ in config["lawns"] + config.get("mown", [])])
    mown = cv2.resize(mown, size, interpolation=cv2.INTER_AREA) > 127
    channels[mown & (channels[..., 1:].max(-1) < .3), 0] = MOWN
    return channels


def green_lawns(colours, lawns):
    """Give the lawns the colour of grass, with a little of the light and dark of the photo."""
    grass = np.array([np.interp(LAWN_TONE, FIELD_TONES, values)
                      for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)], "f4")
    grass[0] = grass[0] * .8 + 23
    share = blur(ROUTE_METRE.draw_polygons([outline for outline, _ in lawns]) / 255., .6)[..., None] * LAWN_SHARE
    return (colours * (1 - share) + grass * share).astype("f4")


def brown_heaths(colours, heaths):
    """Give the open knolls the brown and lilac colours of heather, in patches."""
    share = blur(ROUTE_METRE.draw_polygons([outline for outline, _ in heaths]) / 255., 2.5)[..., None]
    noise = np.random.default_rng(1905).normal(size=share.shape[:2]).astype("f4")
    patches = blur(noise, 3) * 6 + blur(noise, 1) * 1.2
    return (colours + (HEATH + np.clip(patches, -1, 1)[..., None] * HEATH_PATCHES) * share).astype("f4")


def paint_grey_yards(lab, yards, rows, columns):
    """Paint the yards with grey gravel in the ground texture of a tile."""
    grey = ROUTE_METRE.draw_polygons([outline for outline, surface, _ in yards if surface == "greyGravel"])
    lab[cv2.erode(grey, np.ones((3, 3), np.uint8))[rows, columns] > 127] = GREY
