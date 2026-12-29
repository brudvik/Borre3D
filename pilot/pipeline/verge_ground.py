"""Paints the roads down to Steinbrygga, their high grass and the rough places beside them into the ground textures.

Where they are is read from the aerial photo of 18 May 1964 (config/verges.json). The colours are assumed.
"""
import cv2
import numpy as np

from .files import read_config
from .park_terrain import PARK, park_roads
from .raster import Canvas, blur, noise, signed_distance, smooth_line

FINEST = 4  # points per metre while the distance to the roads is measured
BEGIN = 60, 75  # metres east, where the road leaves the church and the lawns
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


def _inside(canvas):
    """Metres inside the edge of the roads and the square at the pier. It is negative outside them."""
    roads, square = verge_roads(read_config("verges")["roads"]), read_config("park")["squares"][0]
    finer = FINEST // canvas.scale
    fine = Canvas(canvas.west, canvas.north, *(finer * size for size in (canvas.scale, canvas.width, canvas.height)))
    mask = np.maximum.reduce([fine.polygon(smooth_line([*square, square[0]])),
                              *(fine.stroke(road.line, road.width) for road in roads)])
    distance = signed_distance(mask, fine.scale).astype("f4")
    return cv2.resize(distance, (canvas.width, canvas.height), interpolation=cv2.INTER_AREA)


def _step(values, low, high):
    """0 below ``low``, 1 above ``high``, and even between them."""
    return np.clip((values - low) / (high - low), 0, 1)


def _spots(rng, canvas, size):
    """Random variation with spots of a size in metres, the same in every texture."""
    spots = noise(rng, canvas.shape, size * canvas.scale, 1)
    return spots / spots.std()


def _beyond_church(canvas):
    """1 along the road, and 0 around the church where it begins."""
    return _step(canvas.grid()[0], *BEGIN).astype("f4")


def _high_grass(canvas, inside, uneven):
    """How high the grass is beside the roads and in the rough places, from 0 to 1. ``uneven`` moves the edge."""
    rough = np.maximum.reduce([canvas.polygon(place["outline"]) for place in read_config("verges")["rough"]])
    verge = _step(inside + uneven, -VERGE - .5, -VERGE + .7)
    return np.maximum(verge, blur(rough, .8 * canvas.scale) * .85) * _beyond_church(canvas)


def mark_high_grass(details, canvas=PARK):
    """Tell in the blue channel of the road mask where the grass is high: there it is .5 and not .3."""
    inside = _inside(canvas)
    high = _high_grass(canvas, inside, _spots(np.random.default_rng(1965), canvas, 1.25) * .5)
    return details + .2 * high * _step(-inside, .1, .5)


def paint_verges(lab, canvas=PARK):
    """Paint the roads, the high grass beside them and the rough places into a texture (Lab, float)."""
    config, rng = read_config("verges"), np.random.default_rng(1964)
    grain = noise(rng, canvas.shape, .4 * canvas.scale, 3.5 * canvas.scale)
    patches, uneven = _spots(rng, canvas, 4.5), _spots(rng, canvas, 1.5)
    straw = _step(patches * .6 + uneven * .6, .5, 1.6) * .6
    inside, lower = _inside(canvas), _beyond_church(canvas)
    grown = _high_grass(canvas, inside, uneven * .45 + patches * .3)
    ditch = np.clip(1 - np.abs(inside + 1.2) / .8, 0, 1)
    _cover(lab, grown, GRASS, grain + patches * 4 + uneven * 3 - ditch * 10)
    _cover(lab, grown * straw, STRAW, grain)
    _cover(lab, _step(inside, -.25, .25) * lower, GRAVEL, grain)
    crown = np.maximum.reduce([canvas.stroke(road.line, road.width * .26) for road in verge_roads(config["crowned"])])
    grown_over = _step(uneven * .7 + patches * .5, -1.6, -.3)
    _cover(lab, blur(crown, .3 * canvas.scale) * grown_over * lower * .95, CROWN, grain)
