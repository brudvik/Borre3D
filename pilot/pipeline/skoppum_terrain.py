"""The ground at Skoppum around 1960: today's laser heights, with the roads and railway bridges of the time.

The main line and the Horten line both pass over a road here, and the main road passes over the main line. The laser
heights have the openings of the two underpasses and the cutting at the bridge. Part of the step ``skoppum``.
"""
from functools import lru_cache

import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config
from .raster import Canvas
from .terrain import wide_height
from .terrain_lattice import dig_ponds
from .west_terrain import (RAIL_HALF_WIDTH, SLOPE, STATION_TRACKS, WALL, dense, describe_bridge, grade, lead_to_bridge,
                           levels_along, open_bridges, sample_raster, west_ground)

AREA = Canvas(west=-3140, north=1540, scale=1, width=1020, height=1500)
WEST_EDGE = -2780  # metres: the ground of west_terrain.py begins here
TRACKS = "railway", *STATION_TRACKS
AROUND_BRIDGE = 13  # metres from a bridge where the ground is left as it is today
OPENING = 12  # metres around an underpass where the laser saw the road and not the track
MAIN_ROADS = "sandeveien", "stasjonsveien"
WALL_SLOPE = 1.  # of the top of the walls beside a road bridge, down to the track
BANK_ROOM = .7  # from the face of those walls to the bank: a triangle of the fine tiles is as wide as this
BANK_SLOPE = .8  # of the cutting beside the track and behind those walls
TRACK_ROOM = 5  # metres from the middle of a track that belong to the railway


def own_roads():
    """The roads of Skoppum with the way there from Borre: name, line, width and surface of each."""
    config, west = read_config("skoppum"), read_config("west")
    return [("sandeveien", west["road"], west["roadWidth"], "asphalt"),
            ("stasjonsveien", west["stationRoad"], west["roadWidth"], "gravel"), *config["roads"]]


def _away_from_bridges(points, bridges):
    """Which points of a road are so far from every bridge that the ground may be made even."""
    away = [np.hypot(points[:, 0] - x, points[:, 1] - y) for x, y in (bridge["at"] for bridge in bridges)]
    return np.min(away, axis=0) > AROUND_BRIDGE


def _pave(heights, points, level, half_width):
    """Give a main road its own surface back, where a narrow road beside it was dug down along its edge."""
    rows, columns = np.nonzero(AREA.stroke(points[::8], 2 * half_width + 4) > .5)
    distance, nearest = cKDTree(points).query(np.c_[AREA.west + columns, AREA.north - rows])
    share = np.clip(half_width + 1 - distance, 0, 1)
    heights[rows, columns] = heights[rows, columns] * (1 - share) + level[nearest] * share


def _lay_tracks(heights, today, config, west):
    """Give the tracks an even bed, also above the underpasses. Returns points, directions and levels by name."""
    openings = [[x - OPENING, y - OPENING, x + OPENING, y + OPENING]
                for x, y in (bridge["at"] for bridge in config["bridges"] if bridge["over"] == "road")]
    tracks = {}
    for name in TRACKS:
        points, angles = dense(west[name])
        inside = (points[:, 0] > AREA.west + 4) & (points[:, 0] < AREA.west + AREA.width - 4)
        inside &= (points[:, 1] < AREA.north - 4) & (points[:, 1] > AREA.north - AREA.height + 4)
        points, angles = points[inside], angles[inside]
        level = levels_along(today, points, openings, AREA)
        for x, y in (bridge["at"] for bridge in config["bridges"] if bridge["over"] == "road"):
            near = np.hypot(points[:, 0] - x, points[:, 1] - y) < 40
            if near.any():
                grade(heights, points[near], level[near], RAIL_HALF_WIDTH, AREA)
        tracks[name] = points, angles, level
    return tracks


@lru_cache(maxsize=1)
def skoppum_ground():
    """The 1 m raster, the bridges with the road at each of them, and the roads as points, angles, level and width."""
    config, west = read_config("skoppum"), read_config("west")
    x, y = AREA.grid()
    today = wide_height(x, y).astype("f4")
    heights = np.where(x > WEST_EDGE, sample_raster(west_ground()[0], x, y), today).astype("f4")
    tracks = _lay_tracks(heights, today, config, west)
    dig_ponds(heights, AREA, config["ponds"])
    before = heights.copy()
    through = {bridge["road"] for bridge in config["bridges"] if bridge["over"] == "road"}
    roads, main = {}, []
    for name, line, width, _ in own_roads():
        points, angles = dense(line)
        if len(points) < 5:
            continue
        level = levels_along(today if name in through else heights, points, config["unknownLevels"], AREA,
                             even=3 if name in through else 9)
        for bridge in config["bridges"]:
            if bridge["road"] == name and "roadLevel" in bridge:
                lead_to_bridge((points, angles, level), bridge)
        # the main road runs past the underpasses, and only the bridge over the railway carries it
        keep = _away_from_bridges(points, [bridge for bridge in config["bridges"]
                                           if name not in MAIN_ROADS or bridge["over"] == "railway"])
        if keep.sum() > 5:
            grade(heights, points[keep], level[keep], width / 2 + .5, AREA)
        roads.setdefault(name, []).append((points, angles, level, width))
        if name in MAIN_ROADS:
            main.append((points[keep], level[keep], width / 2))
    for points, level, half_width in main:
        _pave(heights, points, level, half_width)
    # the railway was there first: the roads do not dig into its bed
    beds = np.vstack([points for points, _, _ in tracks.values()])
    near = AREA.stroke(tracks["mainLine"][0][::8], 60) + AREA.stroke(tracks["railway"][0][::8], 60) > .5
    rows, columns = np.nonzero(near)
    close = cKDTree(beds).query(np.c_[AREA.west + columns, AREA.north - rows])[0] < TRACK_ROOM
    heights[rows[close], columns[close]] = before[rows[close], columns[close]]
    for place in config["levelled"]:
        inside = AREA.polygon(place["area"]) > .5
        if "slope" in place:  # the hillside behind it was dug away
            away = cv2.distanceTransform((~inside).astype(np.uint8), cv2.DIST_L2, 5)
            heights = np.minimum(heights, place["level"] + away * place["slope"])
        heights[inside] = place["level"]
    bridges = []
    for bridge in config["bridges"]:
        road = roads[bridge["road"]][0][:3]
        described = describe_bridge(bridge, {"road": road, "railway": tracks[bridge["track"]]})
        described["across"] = bridge.get("across", described["across"])  # where the road bends close to the bridge
        settings_only = "road", "track", "roadLevel"
        bridges.append(({key: value for key, value in described.items() if key not in settings_only}, road))
    return heights, bridges, [road for named in roads.values() for road in named]


def _open_underpass(ground, bridge, road, x, y):
    """Dig the opening below the railway down to the road, which slopes on its way through."""
    dx, dy = x - bridge["at"][0], y - bridge["at"][1]
    along = dx * np.cos(bridge["below"]) + dy * np.sin(bridge["below"])
    beside = np.abs(-dx * np.sin(bridge["below"]) + dy * np.cos(bridge["below"]))
    close = np.hypot(dx, dy) < 34
    if not close.any():
        return ground
    points, _, level = road
    away, nearest = cKDTree(points).query(np.c_[x[close], y[close]])
    floor, ground = level[nearest], np.array(ground)
    inside = np.abs(along[close]) < bridge["reach"]
    share = np.clip((beside[close] - bridge["clear"] - WALL + .5) / .5, 0, 1)
    opened = np.minimum(floor, ground[close]) * (1 - share) + ground[close] * share
    # outside the walls, the foot of the embankment does not lie on the road
    foot = np.minimum(ground[close], floor + 1.4 * np.maximum(away - 2.4, 0))
    ground[close] = np.where(inside, opened, foot)
    return ground


def _cut_below_road(ground, bridge, road, x, y):
    """Lead the road up to its bridge on a bank, and dig the cutting for the track.

    Walls hold the bank back. Their tops slope down along the track, to where the cutting is only a slope.
    """
    dx, dy = x - bridge["at"][0], y - bridge["at"][1]
    cos, sin = np.cos(bridge["below"]), np.sin(bridge["below"])
    along, beside = dx * cos + dy * sin, -dx * sin + dy * cos
    close = np.hypot(dx, dy) < 34
    if not close.any():
        return ground
    points, _, level = road
    away, nearest = cKDTree(points).query(np.c_[x[close], y[close]])
    along, beside, ground = along[close], beside[close], np.array(ground)
    turn = bridge["across"] - bridge["below"]
    middle = np.sign(beside) * bridge["clear"] / np.tan(turn)  # the road crosses the track at a slant
    past = np.abs(along - middle) - bridge["halfWidth"] / abs(np.sin(turn)) - .4
    top = np.maximum(bridge["upper"] - np.maximum(past, 0) * WALL_SLOPE, bridge["level"])
    beside = np.abs(beside)
    behind = top + np.maximum(beside - bridge["clear"] - BANK_ROOM, 0) * BANK_SLOPE
    bank = level[nearest] - .02 - np.maximum(away - 3.4, 0) * SLOPE
    # by the road, today's ground was dug away together with the bridge
    held = np.minimum(np.maximum(ground[close], bank), behind)
    ground[close] = np.where(beside < bridge["clear"] + BANK_ROOM, np.minimum(bridge["level"], held), held)
    return ground


def skoppum_height(x, y):
    """Heights at any points, with the openings of the bridges."""
    heights, bridges, _ = skoppum_ground()
    x, y = np.asarray(x, "f4"), np.asarray(y, "f4")
    ground = sample_raster(heights, x, y, AREA)
    for bridge, road in bridges:
        if bridge["over"] == "road":
            ground = _open_underpass(ground, bridge, road, x, y)
        else:
            ground = _cut_below_road(ground, bridge, road, x, y)
    _, west_bridges, lines = west_ground()
    return open_bridges(ground, [bridge for bridge in west_bridges if bridge["over"] == "stream"], lines["road"], x, y)
