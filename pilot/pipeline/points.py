"""Positions in the config files.

A line in a config file is a list of items. Each item is one of:

* ``[x, y]``: local metres.
* ``{"photo": 1, "pixels": [[u, v], ...]}``: points read off a 1960 photo and placed on the ground.
  ``base`` tells that the pixels were read from a copy of the photo scaled to that width.
* ``{"ref": name, "reversed": true}``: a shared line, whole or backwards.
* ``{"road": name}``: the line of another road.
* ``{"circle": {"centre": [x, y], "radius": r, "points": n}}``: a closed circle.
"""
import numpy as np

from .camera import load_camera, pixel_to_ground
from .photos import PHOTO_SIZES


def _photo_points(item, decimals):
    """Ground positions of the pixels in a photo item."""
    pixels = np.array(item["pixels"], float)
    if "base" in item:
        pixels = pixels * PHOTO_SIZES[item["photo"]][0] / item["base"]
    points = pixel_to_ground(load_camera(item["photo"]), pixels)[:, :2]
    if decimals is None:
        return [tuple(point) for point in points]
    return [[round(float(value), decimals) for value in point] for point in points]


def _circle_points(circle):
    """The points of a closed circle."""
    x, y = circle["centre"]
    radius = circle["radius"]
    angles = np.linspace(0, 2 * np.pi, circle["points"])
    return [(x + radius * np.cos(angle), y + radius * np.sin(angle)) for angle in angles]


def resolve_line(items, shared=None, roads=None, decimals=None):
    """Turn the items of a line into points in metres.

    ``shared`` and ``roads`` hold the lines that references point to. ``decimals`` rounds only the points
    that come from a photo; the others are already as exact as they were measured.
    """
    line = []
    for item in items:
        if not isinstance(item, dict):
            line.append(item)
        elif "pixels" in item:
            line += _photo_points(item, decimals)
        elif "ref" in item:
            points = resolve_line(shared[item["ref"]])
            line += points[::-1] if item.get("reversed") else points
        elif "road" in item:
            line += roads[item["road"]]
        else:
            line += _circle_points(item["circle"])
    return line


def resolve_point(item, decimals=1):
    """Turn one item into a single [x, y]."""
    return resolve_line([item], decimals=decimals)[0]
