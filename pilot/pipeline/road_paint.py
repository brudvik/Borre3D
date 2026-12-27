"""Paints the roads into the ground texture, in the Lab colour space."""
import cv2
import numpy as np

from .raster import NEAR, blur, noise
from .roads import ASPHALT, FOOTPATH, GRAVEL, near_roads, squares_mask

# Lightness, green-red and blue-yellow of each surface (OpenCV's 0-255 Lab scale).
SURFACE_COLOURS = {ASPHALT: (126, 128, 128), GRAVEL: (158, 129, 135), FOOTPATH: (160, 129, 132)}
VERGE_LIGHTNESS = 92
VERGE_COLOUR = (131, 138)


def _blend(lab, mask, lightness, green_red, blue_yellow):
    """Cover the texture with a colour where the mask is 1. The texture is changed in place."""
    rows, columns = np.flatnonzero(mask.any(axis=1)), np.flatnonzero(mask.any(axis=0))
    if not rows.size:
        return
    # A road covers a small part of the texture, so only the rectangle around it is computed.
    window = np.s_[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
    mask = mask[window][..., None]
    lightness = np.clip(lightness[window], 0, 255)
    colour = np.dstack([lightness, np.full(lightness.shape, green_red, "f4"),
                        np.full(lightness.shape, blue_yellow, "f4")])
    lab[window] = lab[window] * (1 - mask) + colour * mask


def _wheel_tracks(line, width, outer, inner):
    """Two stripes along a road: the inside of a wide stroke without a narrow one."""
    return np.maximum(NEAR.stroke(line, width * outer) - NEAR.stroke(line, width * inner), 0)


def _paint_unpaved(lab, surface, grain, patches, relief):
    """Paint all roads with one unpaved surface: first a dark verge, then the road."""
    lightness_base, *colour = SURFACE_COLOURS[surface]
    verge_width = 1.3 if surface == GRAVEL else .5
    for road in near_roads():
        if road.surface != surface:
            continue
        line, width = road.line, road.width
        _blend(lab, blur(NEAR.stroke(line, width + verge_width), 1.6) * .8,
               VERGE_LIGHTNESS + grain + patches * .5, *VERGE_COLOUR)
        lightness = lightness_base + grain + patches * .6 + relief * .4
        if surface == GRAVEL:
            # Darker grass in the middle and lighter wheel tracks.
            lightness = (lightness - 7 * blur(NEAR.stroke(line, .7), 2)
                         + 7 * blur(_wheel_tracks(line, width, .62, .3), 1.5))
        _blend(lab, NEAR.stroke(line, width), lightness, *colour)


def _paint_asphalt(lab, grain, patches):
    """Paint the gravel shoulders of the asphalt roads, and then the asphalt itself."""
    roads = [road for road in near_roads() if road.surface == ASPHALT]
    for road in roads:
        _blend(lab, blur(NEAR.stroke(road.line, road.width + 2.4), 1.4) * .8,
               VERGE_LIGHTNESS + grain + patches * .5, *VERGE_COLOUR)
        _blend(lab, NEAR.stroke(road.line, road.width + 1.3), 146 + grain * 1.4 + patches * .5, 130, 135)
    asphalt = np.zeros(NEAR.shape, "f4")
    tracks = asphalt.copy()
    for road in roads:
        asphalt = np.maximum(asphalt, NEAR.stroke(road.line, road.width))
        tracks = np.maximum(tracks, _wheel_tracks(road.line, road.width, .66, .26))
    lightness, *colour = SURFACE_COLOURS[ASPHALT]
    _blend(lab, asphalt, lightness + grain * .8 + patches * .4 - 6 * blur(tracks, 2), *colour)


def paint_roads(lab):
    """Paint every road and square into the texture (Lab, float) and return it."""
    rng = np.random.default_rng(11)
    grain = noise(rng, NEAR.shape, .8, 5)
    patches = noise(rng, NEAR.shape, 14, 90)
    original = lab[..., 0].copy()
    relief = np.clip(original - blur(original, 10), -14, 14)  # details from the aerial photo
    _paint_unpaved(lab, GRAVEL, grain, patches, relief)
    _paint_unpaved(lab, FOOTPATH, grain, patches, relief)
    squares = squares_mask()
    _blend(lab, blur(cv2.dilate(squares, np.ones((7, 7))), 1.6) * .8,
           VERGE_LIGHTNESS + grain + patches * .5, *VERGE_COLOUR)
    _blend(lab, blur(squares, .7), 150 + grain + patches + relief * .8, 129, 134)
    _paint_asphalt(lab, grain, patches)
    return lab
