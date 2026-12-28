"""The aerial photo from 18 May 1964 (norgeibilder.no) of the way to Horten, sharper than the wide mosaic."""
from functools import lru_cache

import cv2
import numpy as np

from .files import read_config, read_image
from .landscape_mosaic import LANDSCAPE
from .landscape_mosaic import PIXEL as WIDE_PIXEL
from .paths import AERIAL_SCREENSHOTS
from .raster import Canvas, blur

NORTH = Canvas(west=100, north=3560, scale=1, width=2000, height=3360)

# From the coarsest pictures to the sharpest. Each kind is drawn over the ones before.
KINDS = ("landskap", "naer", "stasjon")

# The map viewer's controls in a picture of 1438 x 765 pixels, whose middle is at (719, 382.5).
VIEWER_CONTROLS = [np.s_[:76, :446], np.s_[:195, :56], np.s_[:76, 1118:], np.s_[262:503, 1384:],
                   np.s_[66:132, 545:894], np.s_[745:], np.s_[708:738, 10:172], np.s_[376:412, 712:740]]
MIDDLE = 719, 382.5


def _usable(shape):
    """Weights from 0 at the controls and the edges to 1 inside the picture."""
    usable = np.ones(shape, np.uint8)
    for region in VIEWER_CONTROLS:
        usable[region] = 0
    usable = np.pad(usable[1:-1, 1:-1], 1)
    return np.clip(cv2.distanceTransform(usable, cv2.DIST_L2, 5) / 30, 0, 1)


def _to_canvas(west, north, pixel):
    """The transform from a picture with this north-west corner."""
    return np.array([[pixel, 0, west - NORTH.west], [0, pixel, NORTH.north - north]], "f4")


@lru_cache(maxsize=1)
def north_photo():
    """The grey picture, one pixel for each metre, and where there is no photo at all."""
    size = NORTH.width, NORTH.height
    image = np.full(NORTH.shape, 105, "f4")
    known = np.zeros(NORTH.shape, "f4")
    for kind in KINDS:
        total, weights = np.zeros(NORTH.shape, "f4"), np.zeros(NORTH.shape, "f4")
        for name, (x, y, pixel) in read_config("horten-photos").items():
            if kind not in name:
                continue
            picture = read_image(AERIAL_SCREENSHOTS / f"skjermbilde_1964-05-18_{name}.jpg", cv2.IMREAD_GRAYSCALE)
            transform = _to_canvas(x - MIDDLE[0] * pixel, y + MIDDLE[1] * pixel, pixel)
            weight = cv2.warpAffine(_usable(picture.shape), transform, size)
            total += cv2.warpAffine(picture.astype("f4"), transform, size, flags=cv2.INTER_AREA) * weight
            weights += weight
        share = np.clip(weights * 3, 0, 1)
        image = image * (1 - share) + total / np.maximum(weights, 1e-3) * share
        known = np.maximum(known, share)
    return image, known


def with_wide_mosaic(mosaic):
    """The picture, with the wide mosaic where the sharper pictures do not reach."""
    image, known = north_photo()
    transform = _to_canvas(LANDSCAPE.west, LANDSCAPE.north, WIDE_PIXEL)
    size = NORTH.width, NORTH.height
    wide = cv2.warpAffine(mosaic.image.astype("f4"), transform, size, flags=cv2.INTER_CUBIC)
    covered = cv2.warpAffine(mosaic.valid.astype("f4"), transform, size) * (1 - known)
    return image * (1 - covered) + wide * covered


def find_north_woods(image):
    """Dark, grainy areas larger than about 0.15 hectares."""
    mean = blur(image, 6)
    deviation = np.sqrt(np.maximum(blur(image * image, 6) - mean * mean, 0))
    density = blur(((mean < 98) & (deviation > 11)).astype("f4"), 8)
    _, labels, stats, _ = cv2.connectedComponentsWithStats((density > .5).astype(np.uint8))
    large = np.nonzero(stats[:, 4] > 1500)[0][1:]  # the first label is the background
    return np.isin(labels, large)
