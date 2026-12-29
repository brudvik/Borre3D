"""The aerial photo of the summer of 1960 (Nøtterøy - Tjøme 1960, norgeibilder.no) from Borre to Åsgårdstrand.

The screenshots were taken from the map view with its exact extent, so every picture lies where its extent file says.
The overviews are 0.66 m per pixel, and the pictures along the road and over the town 0.33 m. The photo of 1960 begins
south of Glenne; between there and the village, the photo of 18 May 1964 (Vestfold 1964) is used.
"""
from functools import lru_cache

import cv2
import numpy as np

from .area import ORIGIN_EAST, ORIGIN_NORTH
from .files import read_image, read_json
from .landscape_mosaic import LANDSCAPE
from .landscape_mosaic import PIXEL as LANDSCAPE_PIXEL
from .paths import AERIAL_SCREENSHOTS
from .raster import Canvas, blur

ROUTE = Canvas(west=-1900, north=-400, scale=2, width=3100 * 2, height=4300 * 2)
FOLDERS = {"1960": AERIAL_SCREENSHOTS / "1960_notteroy-tjome", "1964": AERIAL_SCREENSHOTS / "1964_vestfold"}

# The photo of 1964 first, then those of 1960 from the coarsest to the sharpest. Each is drawn over the ones before.
KINDS = ("nib1964_glenne", "nib1960_oversikt", "nib1960_oversikt_vest", "nib1960_oversikt_vest2", "nib1960_vei",
         "nib1960_by", "nib1960_by2")


def _usable(picture):
    """Weights from 0 at the edges to 1 inside the picture, and 0 where it is not the photo of 1960.

    Outside the photo of 1960, the map view shows a photo of today. That one is in colour, and 1960 is grey.
    """
    colour = (picture.max(2).astype(int) - picture.min(2) > 10).astype(np.uint8)
    colour = cv2.morphologyEx(colour, cv2.MORPH_OPEN, np.ones((3, 3)))
    colour = cv2.morphologyEx(colour, cv2.MORPH_CLOSE, np.ones((31, 31)))
    usable = np.pad(np.ones((picture.shape[0] - 2, picture.shape[1] - 2), np.uint8), 1)
    usable[cv2.dilate(colour, np.ones((15, 15))) > 0] = 0
    return np.clip(cv2.distanceTransform(usable, cv2.DIST_L2, 5) / 40, 0, 1)


def _pictures(kind):
    """The pictures of one kind, with their extents in UTM zone 33."""
    folder = FOLDERS[kind[3:7]]
    extents = read_json(folder / f"{kind}_extents.json")
    return [(folder / name, extent) for name, extent in extents.items()]


@lru_cache(maxsize=1)
def route_photo():
    """The grey photo, two pixels for each metre, and where it is known (0 to 1)."""
    image = np.full(ROUTE.shape, 105, "f4")
    known = np.zeros(ROUTE.shape, "f4")
    for kind in KINDS:
        total, weights = np.zeros(ROUTE.shape, "f4"), np.zeros(ROUTE.shape, "f4")
        for path, (west, south, east, north) in _pictures(kind):
            colour = read_image(path)
            picture = cv2.cvtColor(colour, cv2.COLOR_BGR2GRAY).astype("f4")
            rows, columns = picture.shape
            across, down = (east - west) / columns * ROUTE.scale, (north - south) / rows * ROUTE.scale
            left = (west - ORIGIN_EAST - ROUTE.west) * ROUTE.scale
            top = (ROUTE.north - (north - ORIGIN_NORTH)) * ROUTE.scale
            # Only the part of the canvas that the picture covers is drawn, which is much faster.
            x1, y1 = max(int(left) - 4, 0), max(int(top) - 4, 0)
            x2 = min(int(left + columns * across) + 5, ROUTE.width)
            y2 = min(int(top + rows * down) + 5, ROUTE.height)
            if x1 >= x2 or y1 >= y2:
                continue
            transform, size = np.array([[across, 0, left - x1], [0, down, top - y1]]), (x2 - x1, y2 - y1)
            weight = cv2.warpAffine(_usable(colour), transform, size)
            here = np.s_[y1:y2, x1:x2]
            total[here] += cv2.warpAffine(picture, transform, size, flags=cv2.INTER_CUBIC) * weight
            weights[here] += weight
        share = np.clip(weights * 4, 0, 1)
        image = image * (1 - share) + total / np.maximum(weights, 1e-3) * share
        known = np.maximum(known, share)
    return image, known


ROUTE_METRE = Canvas(west=ROUTE.west, north=ROUTE.north, scale=1, width=ROUTE.width // 2, height=ROUTE.height // 2)


def route_picture(mosaic):
    """The photo with one pixel for each metre, with the wide mosaic of 1964 where no sharper picture reaches."""
    image, known = route_photo()
    size = ROUTE_METRE.width, ROUTE_METRE.height
    image = cv2.resize(image, size, interpolation=cv2.INTER_AREA)
    known = cv2.resize(known, size, interpolation=cv2.INTER_AREA)
    pixel = LANDSCAPE_PIXEL
    transform = np.array([[pixel, 0, LANDSCAPE.west - ROUTE_METRE.west],
                          [0, pixel, ROUTE_METRE.north - LANDSCAPE.north]], "f4")
    wide = cv2.warpAffine(mosaic.image.astype("f4"), transform, size, flags=cv2.INTER_CUBIC)
    covered = cv2.warpAffine(mosaic.valid.astype("f4"), transform, size) * (1 - known)
    return image * (1 - covered) + wide * covered


def find_route_woods(image, sea):
    """Dark, grainy areas larger than about 0.15 hectares, and very dark ones, which are dense spruce."""
    mean = blur(image, 6)
    deviation = np.sqrt(np.maximum(blur(image * image, 6) - mean * mean, 0))
    dark = (mean < 100) & (deviation > 22) | (mean < 70) & (deviation > 8)
    density = blur((dark & ~sea).astype("f4"), 8)
    _, labels, stats, _ = cv2.connectedComponentsWithStats((density > .5).astype(np.uint8))
    large = np.nonzero(stats[:, 4] > 1500)[0][1:]  # the first label is the background
    return np.isin(labels, large) & ~sea
