"""The gravestones on the churchyard by Lystlunden, found as small light spots in the aerial photo of 18 May 1964."""
import cv2
import numpy as np

from .paths import AERIAL_SCREENSHOTS
from .raster import Canvas, blur

DETAIL = 6  # pixels for each metre
APART = 1.25  # metres between two stones, at least
CLEAR = 1.5  # a spot is this many times lighter than the ground varies


def _sharp_photo(config, canvas):
    """The sharpest cut of the photo that covers a place, as grey tones."""
    image = np.zeros(canvas.shape, "f4")
    for name, west, north, pixel in config["photos"]:
        path = AERIAL_SCREENSHOTS / "horten_1964" / name
        cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE).astype("f4")
        scale = pixel * DETAIL
        move = np.array([[scale, 0, (west - canvas.west) * DETAIL], [0, scale, (canvas.north - north) * DETAIL]], "f4")
        size = canvas.shape[::-1]
        known = cv2.warpAffine(np.ones_like(cut), move, size, flags=cv2.INTER_NEAREST) > 0
        image = np.where(known, cv2.warpAffine(cut, move, size, flags=cv2.INTER_CUBIC), image)
    return image


def find_graves(config, trees):
    """The places of the stones, metres east and north. Under the trees and on the paths there are none."""
    outline = np.array(config["churchyard"], "f4")
    (west, south), (east, north) = np.floor(outline.min(0)), np.ceil(outline.max(0))
    canvas = Canvas(int(west), int(north), DETAIL, int(east - west) * DETAIL, int(north - south) * DETAIL)
    photo = _sharp_photo(config, canvas)
    spots = blur(photo, .28 * DETAIL) - blur(photo, 1.1 * DETAIL)
    spread = np.sqrt(blur(spots ** 2, 6 * DETAIL)) + 1
    inside = cv2.erode(canvas.draw_polygons([config["churchyard"]]), np.ones((3 * DETAIL,) * 2, np.uint8)) > 127
    closed = canvas.draw_polygons(config["graveless"]) > 127
    for line, width in config["churchyardPaths"]:
        closed |= canvas.stroke(line, width + 1.4) > .3
    around = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(APART * DETAIL * 1.6) | 1,) * 2)
    peak = spots >= cv2.dilate(spots, around)
    rows, columns = np.nonzero(peak & (spots > CLEAR * spread) & inside & ~closed)
    stones = []
    standing = np.array([tree[1:3] for tree in trees], "f4")
    for row, column in zip(rows, columns):
        x, y = canvas.west + column / DETAIL, canvas.north - row / DETAIL
        if np.hypot(*(standing - (x, y)).T).min() > 1.2:
            stones.append([round(float(x), 1), round(float(y), 1)])
    return stones
