"""The roads, tracks and footpaths of the near area, and masks of where they are.

The centre lines were read off the 1964 map and checked in the 1960 photos. The edges of the asphalt were
measured in the photos; outside them the road follows today's road, which fits well elsewhere.
"""
from dataclasses import dataclass
from functools import lru_cache

import numpy as np

from .files import read_config
from .houses import clear_houses
from .points import resolve_line
from .raster import NEAR

ASPHALT, GRAVEL, FOOTPATH, SETTS = "asphalt", "gravel", "footpath", "setts"


@dataclass(frozen=True)
class Road:
    """One road: its centre line in metres, its width and its surface."""

    name: str
    line: list
    width: float
    surface: str


@lru_cache(maxsize=1)
def shared_lines():
    """Lines used by more than one road, such as the main road north of the crossroads."""
    return read_config("roads")["sharedLines"]


@lru_cache(maxsize=1)
def near_roads():
    """All roads of the near area. The order matters: later roads are painted over earlier ones."""
    return [Road(road["name"], resolve_line(road["line"], shared=shared_lines()), road["width"],
                 road["surface"]) for road in read_config("roads")["roads"]]


@lru_cache(maxsize=1)
def near_drives():
    """The roads and paths that lead from the road to one house. Fences and hedges open for them."""
    drives = {road["name"] for road in read_config("roads")["roads"] if road.get("drive")}
    return [road for road in near_roads() if road.name in drives]


def road_line(name):
    """The centre line of one road."""
    return next(road.line for road in near_roads() if road.name == name)


def squares_mask():
    """The open squares: the crossroads, in front of Herredshuset and at the station."""
    squares = read_config("roads")["squares"]
    return clear_houses(NEAR.draw_polygons(squares.values())).astype("f4") / 255


def roads_mask(extra=0):
    """All roads and squares together, each road ``extra`` metres wider than it is."""
    mask = squares_mask()
    for road in near_roads():
        mask = np.maximum(mask, NEAR.stroke(road.line, road.width + extra))
    return clear_houses(mask)
