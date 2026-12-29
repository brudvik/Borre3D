"""Paints the roads down to Steinbrygga, their high grass and the rough places beside them into the texture of the park.

Where they are is read from the aerial photo of 18 May 1964 (config/verges.json). The colours are assumed.
"""
import cv2
import numpy as np

from .files import read_config
from .park_terrain import PARK, park_roads
from .raster import Canvas, blur, noise, smooth_line
from .road_mask import signed_distance

FINER = 2  # times as many points while the distance to the roads is measured
VERGE = 2.5  # metres of high grass beside the road
# Lightness, green-red and blue-yellow (OpenCV's 0-255 Lab scale)
GRASS, STRAW, GRAVEL, CROWN = (107, 118.5, 146), (128, 124, 149), (138, 132, 140), (106, 118, 147)


def verge_roads(names):
    """The roads with these names."""
    return [road for road in park_roads(read_config("park")) if road.name in names]


def _cover(lab, weight, colour, lightness=0):
    """Lay one colour over the texture where the weight is 1. The texture is changed in place."""
    for channel, value in enumerate(colour):
        value = value + lightness if channel == 0 else value
        lab[..., channel] = lab[..., channel] * (1 - weight) + value * weight


def _inside(roads, square):
    """Metres inside the edge of the roads and a square for every point of the park. It is negative outside them."""
    fine = Canvas(PARK.west, PARK.north, *(FINER * size for size in (PARK.scale, PARK.width, PARK.height)))
    mask = np.maximum.reduce([fine.polygon(smooth_line([*square, square[0]])),
                              *(fine.stroke(road.line, road.width) for road in roads)])
    distance = signed_distance(mask, fine.scale).astype("f4")
    return cv2.resize(distance, (PARK.width, PARK.height), interpolation=cv2.INTER_AREA)


def _step(values, low, high):
    """0 below ``low``, 1 above ``high``, and even between them."""
    return np.clip((values - low) / (high - low), 0, 1)


def _high_grass(inside, uneven):
    """How high the grass is beside the roads and in the rough places, from 0 to 1. ``uneven`` moves the edge."""
    rough = np.maximum.reduce([PARK.polygon(place["outline"]) for place in read_config("verges")["rough"]])
    verge = _step(inside + uneven, -VERGE - .5, -VERGE + .7)
    return np.maximum(verge, blur(rough, 1.6) * .85)


def mark_high_grass(details):
    """Tell in the blue channel of the road mask where the grass is high: there it is .5 and not .3."""
    config = read_config("verges")
    uneven = noise(np.random.default_rng(1965), PARK.shape, 2.5, 1)
    inside = _inside(verge_roads(config["roads"]), read_config("park")["squares"][0])
    high = _high_grass(inside, uneven / uneven.std() * .5)
    return details + .2 * high * _step(-inside, .1, .5)


def paint_verges(lab):
    """Paint the roads, the high grass beside them and the rough places into the texture of the park (Lab, float)."""
    config, rng = read_config("verges"), np.random.default_rng(1964)
    grain, patches = noise(rng, PARK.shape, .8, 7), noise(rng, PARK.shape, 9, 1)
    patches /= patches.std()
    uneven = noise(rng, PARK.shape, 3, 1)
    uneven /= uneven.std()
    straw = _step(patches * .6 + uneven * .6, .5, 1.6) * .6
    inside = _inside(verge_roads(config["roads"]), read_config("park")["squares"][0])
    grown = _high_grass(inside, uneven * .45 + patches * .3)
    ditch = np.clip(1 - np.abs(inside + 1.2) / .8, 0, 1)
    _cover(lab, grown, GRASS, grain + patches * 4 + uneven * 3 - ditch * 10)
    _cover(lab, grown * straw, STRAW, grain)
    _cover(lab, _step(inside, -.25, .25), GRAVEL, grain)
    crown = np.maximum.reduce([PARK.stroke(road.line, road.width * .26) for road in verge_roads(config["crowned"])])
    _cover(lab, blur(crown, .6) * _step(uneven * .7 + patches * .5, -1.6, -.3) * .95, CROWN, grain)
