"""The aerial photo from 18 May 1964 as one mosaic of the whole landscape (norgeibilder.no)."""
from dataclasses import dataclass

import cv2
import numpy as np

from .aerial import METRES_PER_PIXEL
from .files import read_config, read_image
from .ground_cleanup import fill_building_sites
from .paths import AERIAL_SCREENSHOTS
from .raster import Canvas, blur

LANDSCAPE = Canvas(west=-3180, north=2560, scale=1 / 1.6, width=int(4550 / 1.6), height=int(3460 / 1.6))
PIXEL = 1.6  # metres per pixel

# The map viewer's controls. A wider margin than in aerial.py, since the pictures overlap each other.
VIEWER_CONTROLS = [np.s_[:64, :366], np.s_[:160, :48], np.s_[:64, 1304:], np.s_[263:464, 1522:],
                   np.s_[676:, :80], np.s_[708:], np.s_[52:110, 638:928], np.s_[353:394, 768:808]]


@dataclass(frozen=True)
class Mosaic:
    """The grey mosaic, where it has a photo, and how strongly it is used (0 at its edges)."""

    image: np.ndarray
    valid: np.ndarray
    weight: np.ndarray


def _usable(screenshot):
    """Weights from 0 to 1: zero at controls, coloured map symbols and the edges."""
    usable = np.ones(screenshot.shape[:2], "f4")
    for region in VIEWER_CONTROLS:
        usable[region] = 0
    # The photo is grey, so anything with colour is a symbol drawn by the viewer.
    coloured = (screenshot.max(2).astype(int) - screenshot.min(2) > 14).astype(np.uint8)
    coloured = cv2.morphologyEx(coloured, cv2.MORPH_OPEN, np.ones((5, 5)))
    coloured = cv2.morphologyEx(coloured, cv2.MORPH_CLOSE, np.ones((25, 25)))
    usable[cv2.dilate(coloured, np.ones((9, 9))) > 0] = 0
    distance = cv2.distanceTransform((usable > 0).astype(np.uint8), cv2.DIST_L2, 5)
    return np.clip(distance / 40, 0, 1)


def _distance_from_edge(valid):
    """Pixels to the nearest edge of the photos or of the canvas."""
    height, width = valid.shape
    columns, rows = np.arange(width)[None, :], np.arange(height)[:, None]
    to_canvas_edge = np.minimum(np.minimum(columns, width - 1 - columns),
                                np.minimum(rows, height - 1 - rows)).astype("f4")
    eroded = cv2.erode(valid.astype(np.uint8), np.ones((5, 5)))
    return np.minimum(cv2.distanceTransform(eroded, cv2.DIST_L2, 5), to_canvas_edge)


def build_mosaic():
    """Put the screenshots together, weighted so the seams do not show."""
    total = np.zeros(LANDSCAPE.shape, "f4")
    weights = np.zeros(LANDSCAPE.shape, "f4")
    size = LANDSCAPE.width, LANDSCAPE.height
    scale = METRES_PER_PIXEL / PIXEL
    for name, (x, y) in read_config("landscape")["mosaicCentres"].items():
        screenshot = read_image(AERIAL_SCREENSHOTS / f"skjermbilde_1964-05-18_{name}.jpg")
        grey = cv2.cvtColor(screenshot, cv2.COLOR_BGR2GRAY).astype("f4")
        transform = np.array([[scale, 0, (x - 784 * METRES_PER_PIXEL - LANDSCAPE.west) / PIXEL],
                              [0, scale, (LANDSCAPE.north - y - 363 * METRES_PER_PIXEL) / PIXEL]], "f4")
        weight = cv2.warpAffine(_usable(screenshot), transform, size)
        total += cv2.warpAffine(grey, transform, size, flags=cv2.INTER_CUBIC) * weight
        weights += weight
    valid = weights > .02
    image = np.where(valid, total / np.maximum(weights, .02), 100)
    image = fill_building_sites(image, LANDSCAPE)
    return Mosaic(image, valid, np.clip((_distance_from_edge(valid) - 4) / 45, 0, 1))


def find_woods(image, lake):
    """Dark, grainy areas larger than about 0.4 hectares are woods."""
    mean = blur(image, 4)
    deviation = np.sqrt(np.maximum(blur(image * image, 4) - mean * mean, 0))
    dark = (mean < 98) & (deviation > 9) | (mean < 74) & (deviation > 5)
    density = blur(dark.astype("f4"), 5)
    outline = np.array([[(x - LANDSCAPE.west) / PIXEL, (LANDSCAPE.north - y) / PIXEL] for x, y in lake])
    water = np.zeros(LANDSCAPE.shape, np.uint8)
    cv2.fillPoly(water, [outline.astype(int)], 1)
    _, labels, stats, _ = cv2.connectedComponentsWithStats((density > .5).astype(np.uint8))
    large = np.nonzero(stats[:, 4] > 1400)[0][1:]  # the first label is the background
    woods = np.isin(labels, large)
    for outline in read_config("landscape")["woods1960"]:  # felled for Glenne skole before the photo was taken
        woods |= LANDSCAPE.polygon(outline) > .5
    return woods & ~(water > 0), water > 0
