"""The ground from Kirkebakken to Skoppum around 1960: today's laser heights, put back to how they were.

The new main road, its noise barrier and its cutting are taken away, and so is the level ground of
Glenne skole. The old road and the railway get even levels again, and the three bridges get their openings.
"""
from functools import lru_cache

import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config
from .raster import Canvas, blur, smooth_line
from .terrain import wide_height
from .terrain_lattice import dig_ponds

AREA = Canvas(west=-2790, north=1530, scale=1, width=2350, height=2160)
RAIL_HALF_WIDTH = 3.2  # metres from the middle of the track to the edge of the embankment
SLOPE = .62  # of embankments and cuttings
REACH = 14  # metres outside the edge where the ground may be changed
WALL = .75  # metres from the face of a bridge wall to where the ground behind it begins
WALL_SLOPE = 1.  # of the top of the walls beside a road bridge, down to the track
BANK_ROOM = .7  # from the face of those walls to the bank: a triangle of the fine tiles is as wide as this
BANK_SLOPE = .8  # of the cutting beside the track and behind those walls, if the bridge has no bankSlope
CUTTING = 34  # metres from a road bridge where the cutting is dug by cut_below_road
STATION_TRACKS = "mainLine", "loopLine", "goodsLine", "sidingLine"  # the tracks at Skoppum beside the Horten line


def dense(line, spacing=1.):
    """A smoothed line as evenly spaced points, and the direction in radians at each of them."""
    points = np.array(smooth_line(line), float)
    distance = np.r_[0, np.cumsum(np.hypot(*np.diff(points, axis=0).T))]
    wanted = np.arange(0, distance[-1], spacing)
    even = np.c_[np.interp(wanted, distance, points[:, 0]), np.interp(wanted, distance, points[:, 1])]
    step = np.gradient(even, axis=0)
    return even, np.arctan2(step[:, 1], step[:, 0])


def sample_raster(heights, x, y, area=AREA):
    """Heights of a raster at any points."""
    columns = np.asarray((x - area.west) * area.scale, "f4")
    rows = np.asarray((area.north - y) * area.scale, "f4")
    sampled = cv2.remap(heights, np.atleast_2d(columns), np.atleast_2d(rows), cv2.INTER_LINEAR,
                        borderMode=cv2.BORDER_REPLICATE)
    return sampled.reshape(columns.shape)


def _remove_modern_ground(heights, polygon):
    """Let the terrain around a polygon flow evenly into it."""
    mask = AREA.polygon(polygon) > .5
    rows, columns = np.nonzero(mask)
    part = np.s_[max(0, rows.min() - 12):rows.max() + 12, max(0, columns.min() - 12):columns.max() + 12]
    small = cv2.resize(heights[part], None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    gap = cv2.resize(mask[part].astype("f4"), small.shape[::-1], interpolation=cv2.INTER_AREA) > .05
    small[gap] = np.median(small[~gap])
    for _ in range(4000):
        small[gap] = cv2.blur(small, (3, 3))[gap]
    filled = cv2.resize(small, heights[part].shape[::-1], interpolation=cv2.INTER_CUBIC)
    weight = np.clip(blur(mask[part].astype("f4"), 3) * 1.6, 0, 1)
    heights[part] = heights[part] * (1 - weight) + filled * weight


def level_yard(heights, place, area=AREA):
    """Raise or lower a yard to one height, with a slope of a few metres around it."""
    weight = np.clip(blur((area.polygon(place["area"]) > .5).astype("f4"), 2) * 1.8, 0, 1)
    heights += (place["level"] - heights) * weight


def railway_line(config, scene):
    """The Horten line: from Skoppum to Borre in the settings, and the rest as it is in the scene."""
    return config["railway"] + [point for point in scene["railway"] if point[0] > -480]


def levels_along(heights, points, unknown, area=AREA, even=9):
    """The height of a road or a track along its line. Where today's ground says nothing, it is even.

    ``even`` is how many metres of the line that are evened out together.
    """
    around = [sample_raster(heights, points[:, 0] + dx, points[:, 1] + dy, area)
              for dx, dy in ((0, 0), (1.5, 0), (-1.5, 0), (0, 1.5), (0, -1.5))]
    level = np.median(around, axis=0)
    known = np.ones(len(points), bool)
    for west, south, east, north in unknown:
        x, y = points.T
        known &= (x < west) | (x > east) | (y < south) | (y > north)
    place = np.arange(len(points))
    level = np.interp(place, place[known], level[known]).astype("f4")
    return cv2.GaussianBlur(level[:, None], (1, 0), sigmaX=1, sigmaY=even, borderType=cv2.BORDER_REPLICATE)[:, 0]


def grade(heights, points, level, half_width, area=AREA):
    """Build the ground up or dig it down to a level along a line, with slopes on both sides."""
    near = area.stroke(points[::8], 2 * (half_width + REACH)) > .5
    rows, columns = np.nonzero(near)
    distance, nearest = cKDTree(points).query(np.c_[area.west + columns / area.scale, area.north - rows / area.scale])
    rise = np.maximum(distance - half_width, 0) * SLOPE
    inside = distance < half_width + REACH
    graded = np.clip(heights[rows, columns], level[nearest] - rise, level[nearest] + rise)
    heights[rows[inside], columns[inside]] = graded[inside]


def grade_side_roads(heights, roads, area):
    """Give narrow roads even levels, one after the other: points, angles, level and width of each.

    ``roads`` lists line and width. A line shorter than five metres is left as it is.
    """
    graded = []
    for line, width in roads:
        points, angles = dense(line)
        if len(points) > 4:
            level = levels_along(heights, points, [], area)
            grade(heights, points, level, width / 2 + .5, area)
            graded.append((points, angles, level, width))
    return graded


def crossing_point(lines, near):
    """Where the road and the railway cross, close to a point."""
    road, railway = (lines[name][0] for name in ("road", "railway"))
    road = road[np.hypot(*(road - near).T) < 60]
    distance, nearest = cKDTree(railway).query(road)
    closest = np.argmin(distance)
    return np.round((road[closest] + railway[nearest[closest]]) / 2, 1).tolist()


def describe_bridge(config, lines):
    """A bridge with the direction of the way below it and the levels of both ways."""
    x, y = config["at"]
    ways = {}
    for name in ("road", "railway"):
        points, _, level = lines[name]
        nearest = np.argmin(np.hypot(points[:, 0] - x, points[:, 1] - y))
        # the bridge is straight, also where the way bends a little
        ahead, behind = points[min(nearest + 11, len(points) - 1)], points[max(nearest - 11, 0)]
        ways[name] = float(np.arctan2(*(ahead - behind)[::-1])), float(level[nearest])
    over = config["over"]
    below, level = ways[over] if over in ways else (ways["railway"][0] + np.pi / 2, config["level"])
    across, upper = ways["railway" if over != "railway" else "road"]
    across = config.get("across", round(across, 4))  # measured, where the road bends close to the bridge
    return dict(config, below=round(below, 4), level=round(level, 2), across=across, upper=round(upper, 2))


def lead_to_bridge(road, bridge):
    """Let the road climb or dip evenly to its level at the bridge."""
    points, _, level = road
    away = np.hypot(points[:, 0] - bridge["at"][0], points[:, 1] - bridge["at"][1])
    share = np.clip(1 - (away - 8) / 45, 0, 1)
    level += (bridge["roadLevel"] - level) * share * share * (3 - 2 * share)


@lru_cache(maxsize=1)
def west_ground():
    """The whole 1 m raster, and the bridges."""
    config = read_config("west")
    heights = wide_height(*AREA.grid()).astype("f4")
    for polygon in config["modernGround"]:
        _remove_modern_ground(heights, polygon)
    for place in config["levelled"]:
        level_yard(heights, place)
    tracks = [dense(config[name])[0] for name in STATION_TRACKS]
    lines = {}
    for name, line, unknown in (("road", config["road"] + config["stationRoad"][1:], config["unknownRoadLevels"]),
                                ("railway", config["railway"], config["unknownRailLevels"])):
        points, angles = dense(line)
        lines[name] = points, angles, levels_along(heights, points, unknown)
    for bridge in config["bridges"]:
        if bridge["over"] != "stream" and "halfWidth" not in bridge:  # the others are measured in the photo
            bridge["at"] = crossing_point(lines, bridge["at"])
        if "roadLevel" in bridge:
            lead_to_bridge(lines["road"], bridge)
    for points in tracks:
        grade(heights, points, levels_along(heights, points, []), RAIL_HALF_WIDTH)
    grade(heights, lines["road"][0], lines["road"][2], config["roadWidth"] / 2 + 1)
    points, _, level = lines["railway"]
    cast = [bridge["at"] for bridge in config["bridges"] if "halfWidth" in bridge]
    open_line = np.min([np.hypot(*(points - at).T) for at in cast], axis=0) > CUTTING
    grade(heights, points[open_line], level[open_line], RAIL_HALF_WIDTH)
    dig_ponds(heights, AREA, config["ponds"])
    platform = config["platform"]
    heights[AREA.polygon(platform["corners"]) > .5] = platform["level"]
    return heights, [describe_bridge(bridge, lines) for bridge in config["bridges"]], lines


def cut_below_road(ground, bridge, road, x, y):
    """Lead the road up to its bridge on a bank, and dig the cutting for the track.

    Walls hold the bank back. Their tops slope down along the track, to where the cutting is only a slope.
    """
    dx, dy = x - bridge["at"][0], y - bridge["at"][1]
    cos, sin = np.cos(bridge["below"]), np.sin(bridge["below"])
    along, beside = dx * cos + dy * sin, -dx * sin + dy * cos
    close = np.hypot(dx, dy) < CUTTING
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
    behind = top + np.maximum(beside - bridge["clear"] - BANK_ROOM, 0) * bridge.get("bankSlope", BANK_SLOPE)
    bank = level[nearest] - .02 - np.maximum(away - 3.4, 0) * SLOPE
    # by the road, today's ground was dug away together with the bridge
    held = np.minimum(np.maximum(ground[close], bank), behind)
    ground[close] = np.where(beside < bridge["clear"] + BANK_ROOM, np.minimum(bridge["level"], held), held)
    return ground


def open_bridges(ground, bridges, road, x, y):
    """Dig the ways below the bridges into the ground at these points, and let the road meet every bridge evenly."""
    points, _, level = road
    for bridge in bridges:
        if "halfWidth" in bridge:
            ground = cut_below_road(ground, bridge, road, x, y)
            continue
        dx, dy = x - bridge["at"][0], y - bridge["at"][1]
        along = dx * np.cos(bridge["below"]) + dy * np.sin(bridge["below"])
        beside = np.abs(-dx * np.sin(bridge["below"]) + dy * np.cos(bridge["below"]))
        close = np.hypot(dx, dy) < 34
        if bridge["over"] != "stream" and close.any():
            away, nearest = cKDTree(points).query(np.c_[x[close], y[close]])
            rise = np.maximum(away - 3.4, 0) * SLOPE
            if bridge["over"] == "railway":  # the road was dug away by the track: fill in behind the walls
                outside = np.where(np.abs(along) < bridge["reach"], np.inf,
                                   bridge["level"] + np.maximum(beside - RAIL_HALF_WIDTH, 0) * SLOPE)
                ground[close] = np.maximum(ground[close], np.minimum(level[nearest] - .02 - rise, outside[close]))
            else:  # the foot of the embankment lay on the road
                foot = np.where(np.abs(along[close]) < bridge["reach"], np.inf, level[nearest] + 2 * rise)
                ground[close] = np.minimum(ground[close], foot)
        share = np.clip((beside - bridge["clear"] - WALL + .5) / .5, 0, 1)
        opened = np.minimum(bridge["level"], ground) * (1 - share) + ground * share
        ground = np.where(np.abs(along) < bridge["reach"], opened, ground)
    return ground


def west_height(x, y):
    """Heights at any points, with the openings of the bridges."""
    heights, bridges, lines = west_ground()
    x, y = np.asarray(x, "f4"), np.asarray(y, "f4")
    return open_bridges(sample_raster(heights, x, y), bridges, lines["road"], x, y)
