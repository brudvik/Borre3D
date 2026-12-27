"""Finds bushes, trees and blossom in the 1960 photos, without houses. Used by ``vegetation_1960.py``."""
import cv2
import numpy as np

from ..camera import load_camera, project
from ..files import read_json
from ..houses import convex_hull, house_corners
from ..paths import INPUTS
from ..photos import load_photo
from ..raster import blur
from ..terrain import ground_height

SHRINK = 4  # the photos are analysed at a quarter of their size
CHURCH_CORNERS = ((60, -14), (116, -14), (116, 8), (60, 8))
CHURCH_HEIGHT = 9


def _fill_outline(mask, camera, points):
    """Mark the area covered by a building, if all of it is in front of the camera."""
    pixels, depth = project(camera, points)
    if (depth > 0).all():
        cv2.fillConvexPoly(mask, convex_hull(pixels / SHRINK), 255)


def _house_mask(camera, shape):
    """Where houses and the church are in the photo."""
    mask = np.zeros(shape, np.uint8)
    for house in read_json(INPUTS / "photo-houses.json"):
        _fill_outline(mask, camera, np.array(list(house_corners(house["box"]).values())))
    church = [[x, y, ground_height(x, y)[0] + height] for x, y in CHURCH_CORNERS
              for height in (0, CHURCH_HEIGHT)]
    _fill_outline(mask, camera, np.array(church))
    return cv2.dilate(mask, np.ones((5, 5), np.uint8))


def vegetation_mask(photo):
    """Return the shrunken photo and masks of green vegetation, white blossom and houses."""
    image = load_photo(photo)
    height, width = image.shape[:2]
    small = cv2.resize(image, (width // SHRINK, height // SHRINK), interpolation=cv2.INTER_AREA)
    lightness, green_red, _ = cv2.split(cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype("f4"))
    smooth = blur(lightness, 2)
    deviation = np.sqrt(np.maximum(blur(lightness * lightness, 3) - blur(lightness, 3)**2, 0))
    hue = blur(green_red, 2.5)
    green = (smooth < 104) & (hue < 129) | (smooth < 122) & (deviation > 8) & (hue < 128)
    blossom = (lightness > 150) & (deviation > 9) & (abs(hue - 128) < 6)
    blossom = blur(blossom.astype("f4"), 3) > .3
    return small, green, blossom, _house_mask(load_camera(photo), lightness.shape)
