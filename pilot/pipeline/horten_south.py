"""Storgata from Torget and southwards, and Borreveien on to the main road from Tveiten.

Measured in the aerial photo of 18 May 1964, where the gardens and the walls along the street show how wide it was.
In the colour photos of 1960 there is a pale pavement along the west side, and a narrow one along the other. Storgata
is as brown as granite in them, and the newspaper tells that it had setts from Tveiten to Torget until August 1965.
"""
from functools import lru_cache

import numpy as np

from .files import read_config, read_json
from .horten_streets import town_config
from .paths import DATA
from .road_mask import edge_distance
from .roads import ASPHALT, GRAVEL, SETTS, Road
from .west_terrain import dense, grade, levels_along

TO_YARD = .5  # metres from the wall of a house to the paving of a yard
LEAST_SETTS = 100  # square metres: a tile with less than this has none of its own
STATUE = 2  # what is shorter than this in the files of the houses is a statue, in metres
TO_FENCE = .8  # metres behind the pavement that are level with it
MEETS = 9  # metres: a side street that ends this near meets the street
STEP = 8  # metres between the points of a street for the page, which draws straight lines between them
SHOWN = 40  # metres of a side street where the pavement must stop for it


@lru_cache(maxsize=1)
def south_config():
    """The file config/horten-south.json."""
    return read_config("horten-south")


def _whole_width(width, pavement):
    """The width of a street with its pavements, and how far its middle lies to the left of the carriageway's."""
    left, right = np.broadcast_to(pavement, 2)
    return float(width + left + right), float(left - right) / 2


def _beside(line, offset):
    """The line that lies this many metres to the left."""
    points = np.array(line, "f8")
    ahead = np.gradient(points, axis=0)
    ahead /= np.linalg.norm(ahead, axis=1)[:, None]
    return np.round(points + offset * np.c_[-ahead[:, 1], ahead[:, 0]], 2).tolist()


def _smooth(line):
    """The line with its bends rounded, as it is in the road mask."""
    points, _ = dense(line)
    return np.round(np.vstack([points[:-STEP // 2:STEP], line[-1]]), 1).tolist()


def south_roads():
    """The streets as roads as wide as they are with their pavements."""
    roads = []
    for name, line, width, surface, pavement, _ in south_config()["streets"]:
        whole, offset = _whole_width(width, pavement)
        roads.append(Road(name, _beside(line, offset), whole, GRAVEL if surface == SETTS else surface))
    return roads


def setts_on(canvas):
    """Where there are setts in Storgata, with its pavements, from 0 to 1."""
    setts = np.zeros(canvas.shape, "f4")
    for _, line, width, surface, pavement in town_config()["streets"]:
        if surface == SETTS:
            setts = np.maximum(setts, canvas.stroke(line, width + 2 * np.max(pavement)))
    for road, street in zip(south_roads(), south_config()["streets"]):
        if street[3] == SETTS:
            setts = np.maximum(setts, canvas.stroke(road.line, road.width))
    return setts


def lay_setts(channels, canvas, beyond=()):
    """Put the setts in the blue channel, instead of how worn the roads are. Tells whether there are any.

    ``beyond`` are roads with setts that go on out of the town. Where there is no street of the town, the road mask
    marks them in its own way, see ``road_channels``.
    """
    setts = setts_on(canvas)
    if setts.sum() < LEAST_SETTS * canvas.scale ** 2:
        return False
    for road in beyond:
        setts = np.maximum(setts, canvas.stroke(road.line, road.width))
    channels[..., 0] = edge_distance(setts, canvas.scale)
    channels[..., 1] *= channels[..., 0] < .5
    return True


def _houses_on(canvas):
    """Where the houses with files stand, with half a metre around them, from 0 to 1.

    Halls that one can walk into from the yard are left out, so that no grass grows through their floors, and so are
    houses marked ``paved``, where the asphalt goes up to the walls."""
    outlines = []
    for file in sorted([*(DATA / "horten").glob("*.json"), *(DATA / "granly").glob("*.json")]):
        for x, y, angle, length, width, *_ in (building["box"] for building in read_json(file)["buildings"]
                                               if not (building.get("walkIn") or building.get("paved"))):
            if max(length, width) < STATUE:
                continue  # the gravel goes up to the stone
            cos, sin = np.cos(angle), np.sin(angle)
            outlines.append(np.array([(x + cos * u - sin * v, y + sin * u + cos * v) for u, v in (
                np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]) * (length / 2 + TO_YARD, width / 2 + TO_YARD))], "f4"))
    return canvas.draw_polygons(outlines) / 255


def lay_yards(channels, canvas, yards):
    """Draw yards and forecourts in the road mask, around the houses: outlines, with what they are covered with."""
    open_ground = 1 - _houses_on(canvas) if yards else 1
    for outline, surface in yards:
        channel = 1 if surface == ASPHALT else 2
        yard = edge_distance(canvas.polygon(outline) * open_ground, canvas.scale)
        channels[..., channel] = np.maximum(channels[..., channel], yard)


def level_south_streets(heights, raster):
    """Make the ground below the streets level from side to side, and give back their points, angles and levels."""
    ways = []
    for road in south_roads():
        points, angles = dense(road.line)
        level = levels_along(heights, points, [], raster)
        grade(heights, points, level, road.width / 2 + TO_FENCE, raster)
        ways.append((points, angles, level, road.width + 2 * TO_FENCE))
    return ways


def streets_for_page(side_streets):
    """The streets that get pavements, and without pavement the ends of the side streets that they stop for."""
    streets = [[name, _smooth(line), *rest] for name, line, *rest in south_config()["streets"]]
    middle = np.vstack([dense(street[1])[0] for street in streets])
    ends = []
    for line, width, surface in side_streets:
        points, _ = dense(line)
        away = np.array([np.hypot(*(middle - point).T).min() for point in points[[0, -1]]])
        if away.min() > MEETS:
            continue
        near = points if away[0] <= away[1] else points[::-1]
        ends.append(["side street", np.round(near[:SHOWN:6], 1).tolist(), width, surface, 0])
    return streets + ends
