"""Houses in the landscape around: today's buildings that can also be seen in the 1964 photo."""
import cv2
import numpy as np

from .landscape_mosaic import LANDSCAPE, PIXEL
from .osm import building_outlines


def _sample(image, x, y):
    """The brightness of the mosaic at points in metres."""
    columns = np.float32([(np.asarray(x) - LANDSCAPE.west) / PIXEL - .5])
    rows = np.float32([(LANDSCAPE.north - np.asarray(y)) / PIXEL - .5])
    return cv2.remap(image, columns, rows, cv2.INTER_LINEAR)[0]


def _has_own_model(x, y):
    """Whether a point is in the near area or the park, where the houses are placed one by one."""
    return -490 < x < 355 and -485 < y < 228 or 198 < x < 952 and -702 < y < 332


def _fitted_box(outline):
    """Middle, heading, length and width of the smallest rectangle around a building."""
    (x, y), (length, width), angle = cv2.minAreaRect(outline.astype("f4"))
    heading = np.radians(angle)
    if length < width:
        return x, y, heading + np.pi / 2, width, length
    return x, y, heading, length, width


def _stood_in_1964(image, box):
    """Look for a light or dark roof with a shadow to the north-west. Also returns the roof brightness."""
    x, y, heading, length, width = box
    cos, sin = np.cos(heading), np.sin(heading)
    u, v = np.meshgrid(np.linspace(-.36, .36, 7) * length, np.linspace(-.36, .36, 5) * width)
    roof = _sample(image, (x + u * cos - v * sin).ravel(), (y + u * sin + v * cos).ravel())
    ring = np.array([((length / 2 + 5) * np.cos(angle), (width / 2 + 5) * np.sin(angle))
                     for angle in np.linspace(0, 2 * np.pi, 20, endpoint=False)])
    around = _sample(image, x + ring[:, 0] * cos - ring[:, 1] * sin, y + ring[:, 0] * sin + ring[:, 1] * cos)
    reach = width / 2 + 2.5
    shadow = min(_sample(image, [x + distance * (-.62) * reach + shift], [y + distance * .78 * reach])[0]
                 for distance in (1., 1.35) for shift in (-2, 0, 2))
    brightness = np.percentile(roof, 75)
    lighter = brightness - np.median(around)
    shadow_depth = np.median(around) - shadow
    stood = ((lighter > 14 and shadow_depth > 14) or lighter > 30 or shadow_depth > 34 and lighter > 4)
    return stood, brightness


def find_landscape_houses(mosaic):
    """Return the houses as [x, y, heading, length, width, roof brightness]."""
    east = LANDSCAPE.west + 4550
    south = LANDSCAPE.north - 3460
    houses = []
    for outline in building_outlines():
        x, y = outline.mean(0)
        inside = LANDSCAPE.west + 60 < x < east - 60 and south + 60 < y < LANDSCAPE.north - 60
        if _has_own_model(x, y) or not inside:
            continue
        box = _fitted_box(outline)
        x, y, heading, length, width = box
        if length * width < 38 or length > 70 or width < 4:
            continue
        if mosaic.weight[int((LANDSCAPE.north - y) / PIXEL), int((x - LANDSCAPE.west) / PIXEL)] < .8:
            continue
        stood, brightness = _stood_in_1964(mosaic.image, box)
        if stood:
            houses.append([round(float(x), 1), round(float(y), 1), round(float(heading), 3),
                           round(float(length), 1), round(float(width), 1),
                           int(np.clip(brightness, 40, 220))])
    return houses
