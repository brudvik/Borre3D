"""Drawing shapes given in local metres into images, and small helpers for blurring and smoothing."""
from dataclasses import dataclass

import cv2
import numpy as np

from . import area

# OpenCV takes sub-pixel coordinates as integers with this many extra bits.
SUBPIXEL_BITS = 4


def blur(image, sigma):
    """Gaussian blur where only the standard deviation in pixels matters."""
    return cv2.GaussianBlur(image, (0, 0), sigma)


def noise(rng, shape, sigma, strength):
    """Soft random variation; larger ``sigma`` gives larger blotches."""
    return blur(rng.normal(0, 1, shape).astype("f4"), sigma) * strength


def signed_distance(mask, scale):
    """Distance to the edge of a mask in metres: positive inside, negative outside."""
    inside = (mask > .5).astype(np.uint8)
    return (cv2.distanceTransform(inside, cv2.DIST_L2, 5)
            - cv2.distanceTransform(1 - inside, cv2.DIST_L2, 5)) / scale


def smooth_line(line):
    """Round the corners of a line with three passes of Chaikin's corner cutting."""
    line = np.array(line, float)
    for _ in range(3):
        points = [line[0]]
        for start, end in zip(line[:-1], line[1:]):
            points += [start * .75 + end * .25, start * .25 + end * .75]
        line = np.array(points + [line[-1]])
    return line


@dataclass(frozen=True)
class Canvas:
    """An image covering a rectangle of the landscape, with north up."""

    west: float
    north: float
    scale: float
    width: int
    height: int

    @property
    def shape(self):
        """The array shape (rows, columns)."""
        return self.height, self.width

    def pixels(self, points):
        """Whole-pixel coordinates of points in metres."""
        return np.array([[(x - self.west) * self.scale, (self.north - y) * self.scale]
                         for x, y in points]).astype(int)

    def pixel(self, point):
        """One point as the tuple of ints OpenCV wants."""
        return tuple(map(int, self.pixels([point])[0]))

    def subpixels(self, points):
        """Coordinates with ``SUBPIXEL_BITS`` extra bits, for anti-aliased drawing."""
        pixels = np.array([[(x - self.west) * self.scale, (self.north - y) * self.scale]
                           for x, y in points])
        return (pixels * 2 ** SUBPIXEL_BITS).astype(int)

    def fractions(self, x, y):
        """Columns and rows of points in metres, with decimals, as ``cv2.remap`` wants them."""
        return (np.asarray(x) - self.west) * self.scale - .5, (self.north - np.asarray(y)) * self.scale - .5

    def grid(self):
        """The x and y in metres of every pixel."""
        return np.meshgrid(np.arange(self.width) / self.scale + self.west,
                           self.north - np.arange(self.height) / self.scale)

    def draw_polygons(self, polygons):
        """A byte image that is 255 inside the polygons."""
        image = np.zeros(self.shape, np.uint8)
        for polygon in polygons:
            cv2.fillPoly(image, [self.subpixels(polygon)], 255, cv2.LINE_AA, SUBPIXEL_BITS)
        return image

    def polygon(self, points):
        """A mask from 0 to 1 of the inside of a polygon."""
        return self.draw_polygons([points]).astype("f4") / 255

    def stroke(self, line, width):
        """A mask from 0 to 1 of a smoothed line drawn ``width`` metres wide."""
        image = np.zeros(self.shape, np.uint8)
        thickness = max(1, int(round(width * self.scale)))
        cv2.polylines(image, [self.subpixels(smooth_line(line))], False, 255, thickness,
                      cv2.LINE_AA, SUBPIXEL_BITS)
        return image.astype("f4") / 255


NEAR = Canvas(area.X_MIN, area.Y_MAX, area.SCALE, area.WIDTH, area.HEIGHT)
