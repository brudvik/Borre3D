"""Buildings from OpenStreetMap in local coordinates (© OpenStreetMap contributors, ODbL)."""
import numpy as np

from .files import read_json
from .paths import OSM_EXTRACT
from .projection import lat_lon_to_local


def way_line(way):
    """The points of an OpenStreetMap way in local metres."""
    return np.array([lat_lon_to_local(point["lat"], point["lon"]) for point in way["geometry"]])


def load_ways(tag):
    """All ways with a given tag, as (tags, line)."""
    elements = read_json(OSM_EXTRACT)["elements"]
    ways = [item for item in elements if item["type"] == "way" and "geometry" in item]
    return [(way["tags"], way_line(way)) for way in ways if tag in way.get("tags", {})]


def building_outlines():
    """The ground outline of every building today."""
    return [line for _, line in load_ways("building")]
