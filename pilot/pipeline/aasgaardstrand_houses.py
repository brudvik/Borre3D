"""Houses from Glenne to Åsgårdstrand: today's buildings that can also be seen in the photo of 1960.

The footprints are from OpenStreetMap (© OpenStreetMap contributors, ODbL). A house counts as standing in 1960 when
the photo has a sharp edge along its outline.
"""
import cv2
import numpy as np

from .aasgaardstrand_photo import ROUTE, route_photo
from .aasgaardstrand_terrain import route_height
from .files import read_json
from .osm import way_line
from .paths import OSM_AASGAARDSTRAND
from .terrain import surface_height


def _outlines():
    """The outline of every building in the extract."""
    elements = read_json(OSM_AASGAARDSTRAND)["elements"]
    return [way_line(item) for item in elements if "building" in item.get("tags", {}) and "geometry" in item]


def _sample(image, x, y):
    """The photo at points in metres."""
    columns = np.float32([(np.asarray(x) - ROUTE.west) * ROUTE.scale - .5])
    rows = np.float32([(ROUTE.north - np.asarray(y)) * ROUTE.scale - .5])
    return cv2.remap(image, columns, rows, cv2.INTER_LINEAR)[0]


def _box(outline):
    """Middle, heading, length and width of the smallest rectangle around a building."""
    (x, y), (length, width), angle = cv2.minAreaRect(outline.astype("f4"))
    heading = np.radians(angle)
    if length < width:
        return x, y, heading + np.pi / 2, width, length
    return x, y, heading, length, width


def _outline_points(box, grow, count=40):
    """Points on the outline of a box grown by ``grow`` metres, and the outward direction at each of them."""
    x, y, heading, length, width = box
    angle = np.linspace(0, 2 * np.pi, count, endpoint=False)
    u, v = np.clip(np.cos(angle) * 1.5, -1, 1), np.clip(np.sin(angle) * 1.5, -1, 1)
    out_u, out_v = np.where(np.abs(u) >= 1, np.sign(u), 0), np.where(np.abs(v) >= 1, np.sign(v), 0)
    u, v = u * (length / 2 + grow), v * (width / 2 + grow)
    cos, sin = np.cos(heading), np.sin(heading)
    points = np.c_[x + u * cos - v * sin, y + u * sin + v * cos]
    return points, np.c_[out_u * cos - out_v * sin, out_u * sin + out_v * cos]


def _edge(image, box, dx=0., dy=0.):
    """How sharply the photo changes across the outline of a box, moved by dx and dy."""
    points, out = _outline_points(box, 0)
    points = points + [dx, dy]
    inner, outer = points - out * .9, points + out * .9
    return np.median(np.abs(_sample(image, *inner.T) - _sample(image, *outer.T)))


def _stood_in_1960(image, box):
    """Whether the photo shows the house, and the brightness of its roof.

    A house has a sharp edge just where its outline is, sharper than the same outline moved a few metres. A field
    has no edge, and a wood has edges everywhere.
    """
    x, y, heading, length, width = box
    cos, sin = np.cos(heading), np.sin(heading)
    u, v = np.meshgrid(np.linspace(-.36, .36, 9) * length, np.linspace(-.36, .36, 7) * width)
    roof = _sample(image, (x + u * cos - v * sin).ravel(), (y + u * sin + v * cos).ravel())
    around = _sample(image, *_outline_points(box, 4, 24)[0].T)
    brightness = np.percentile(roof, 75)
    lighter = brightness - np.median(around)
    edge = _edge(image, box)
    moved = np.median([_edge(image, box, cos * a - sin * b, sin * a + cos * b)
                       for a, b in ((3, 0), (-3, 0), (0, 3), (0, -3))])
    sharper = edge - moved
    return bool(edge > 16 and sharper > 2 or lighter > 30 and edge > 14 and sharper > 0), brightness


def _height(box):
    """Height of the roof above the ground today, if the house still stands; otherwise None."""
    x, y, heading, length, width = box
    cos, sin = np.cos(heading), np.sin(heading)
    u, v = np.meshgrid(np.linspace(-.3, .3, 5) * length, np.linspace(-.25, .25, 3) * width)
    px, py = (x + u * cos - v * sin).ravel(), (y + u * sin + v * cos).ravel()
    above = np.percentile(surface_height(px, py) - route_height(px, py), 85)
    return round(float(above), 1) if 2.5 < above < 16 else None


def find_houses(inside):
    """The houses as [x, y, heading, length, width, roof brightness, height], where ``inside`` says yes."""
    image, known = route_photo()
    houses = []
    for outline in _outlines():
        box = _box(outline)
        x, y, heading, length, width = box
        if not inside(x, y) or length * width < 25 or length > 70 or width < 3.5:
            continue
        if _sample(known, [x], [y])[0] < .9:
            continue
        stood, brightness = _stood_in_1960(image, box)
        if not stood:
            continue
        house = [round(float(x), 1), round(float(y), 1), round(float(heading), 3), round(float(length), 1),
                 round(float(width), 1), int(np.clip(brightness, 40, 220))]
        top = _height(box)
        if top:
            house.append(top)
        houses.append(house)
    return houses
