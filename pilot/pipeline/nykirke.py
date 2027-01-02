"""Step ``nykirke``: the ground from Nykirke and Kopstad to Falkensten, and along Vikveien.

It writes data/nykirke-land.json, kopstad-land.json, falkensten-land.json, vikveien-land.json, borrevannet-land.json
(the farms east of the lake), keisemark-land.json (the town from Apenes to Keisemark, with its simple houses),
skogland-land.json and keisemarkskogen-land.json (the woods between the others, with fewer points), the pictures of
their tiles, and data/west-country.json with the coarse land around them (west_country.py). The roads, the drives, the
yards, the ponds and the shore are in the files of the same names in config/. They were traced in the aerial photos of
18 May 1964 and, west of Nykirke, of 14 June 1954 (norgeibilder.no), from lines in OpenStreetMap. The heights are
today's (Kartverket, in UTM zone 33). What was built after 1964, the motorway most of all, is evened out of them. The
rest is told in farmland.py.

The step takes the simple trees out of data/scene.json where its tiles lie, and writes the main line through Nykirke and
the two other tracks of the station there.
"""
from functools import lru_cache

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

from .brooks import dig_brooks
from .farmland import Farmland, make_farmland
from .files import read_config, read_json
from .langgrunn import SEA_BED, SHORE
from .paths import DATA, TERRAIN_MODELS
from .raster import Canvas
from .skoppum_north import main_line_north
from .terrain_lattice import dig_ponds, even_out
from .west_country import make_west_country
from .west_terrain import cut_below_road, dense, grade, grade_side_roads, levels_along, sample_raster

LASER_WEST, LASER_NORTH = -6300, 8000  # the corner of the height models in local metres
TRACK_HALF_WIDTH, TRACK_EVEN = 4.2, 40  # metres from the track to the edge of the bank, and how far it is evened out
SIDE_TRACK_HALF_WIDTH = 2.6
CUTTING = 34  # metres from the road bridge where the cutting is dug by cut_below_road
RAMP = 120  # metres of road that climb to the bridge
SHALLOWS, STEEPNESS = (25, .045), .15  # metres out and how steep the sea floor is there, and how steep farther out
FILLED, FILLING, BANK = .9, 5000, .32  # land where there was sea: lowest height and square metres; slope of the bank
AREAS = {
    "nykirke": Canvas(west=-4380, north=7120, scale=1, width=1860, height=4540),
    "kopstad": Canvas(west=-5900, north=7360, scale=1, width=1560, height=4840),
    "falkensten": Canvas(west=-2780, north=6866, scale=1, width=3580, height=2020),
    "vikveien": Canvas(west=-2160, north=5480, scale=1, width=840, height=2900),
    "borrevannet": Canvas(west=-1020, north=4700, scale=1, width=780, height=2120),
    "skogland": Canvas(west=-4080, north=7780, scale=1, width=4040, height=5200),
    "keisemark": Canvas(west=-100, north=5124, scale=1, width=1700, height=3044),
    "keisemarkskogen": Canvas(west=-280, north=4900, scale=1, width=500, height=2800),
}


@lru_cache(maxsize=2)
def _laser(kind):
    """A model as an image with the north up: "dtm" is bare ground, "dom" has trees and houses."""
    heights = np.array(Image.open(TERRAIN_MODELS / f"{kind}1_utm33_nykirke.tif")).astype("f4")
    return np.where((heights > -50) & (heights < 400), heights, 0)


def _laser_height(x, y, kind="dtm"):
    """Heights of today at any points in the area."""
    return map_coordinates(_laser(kind), [LASER_NORTH - .5 - y, x - LASER_WEST - .5], order=1, mode="nearest")


def _bank_by_filling(filled):
    """The highest the land may be near a shore that was filled up later: it slopes evenly to where the water was."""
    _, parts, stats, _ = cv2.connectedComponentsWithStats(filled.astype(np.uint8))
    large = [part for part in range(1, len(stats)) if stats[part, cv2.CC_STAT_AREA] > FILLING]
    away = np.ones(filled.shape, np.uint8)
    away[np.isin(parts, large)] = 0
    return SHORE + .1 + cv2.distanceTransform(away, cv2.DIST_L2, 5) * BANK if large else np.inf


def _sea_floor(heights, seas, canvas):
    """Give the sea a floor, and the land along it a beach."""
    sea = canvas.draw_polygons(seas) > 127
    if not sea.any():
        return heights
    from_shore = cv2.distanceTransform(sea.astype(np.uint8), cv2.DIST_L2, 5)
    from_water = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    wide, slope = SHALLOWS
    floor = -.1 - np.minimum(from_shore, wide) * slope - np.maximum(from_shore - wide, 0) * STEEPNESS
    lowest = SHORE + np.minimum(from_water * .07, .9)
    land = np.maximum(np.minimum(heights, _bank_by_filling(sea & (heights > FILLED))), lowest)
    return np.where(sea, np.maximum(floor, SEA_BED), land).astype("f4")


def _lake_floor(heights, canvas):
    """Give the lake a floor. The laser measured only its surface."""
    water = read_json(DATA / "scene.json")["water"]
    lake = canvas.draw_polygons([water["lake"]]) > 127
    from_shore = cv2.distanceTransform(lake.astype(np.uint8), cv2.DIST_L2, 5)
    return np.where(lake, water["level"] - .15 - np.minimum(from_shore * .08, 3.8), heights).astype("f4")


def _climb_to_bridge(road, bridge):
    """Let a road climb evenly to its level at the bridge."""
    points, _, level, _ = road
    away = np.hypot(points[:, 0] - bridge["at"][0], points[:, 1] - bridge["at"][1])
    share = np.clip(1 - (away - 12) / RAMP, 0, 1)
    level += (bridge["roadLevel"] - level) * share * share * (3 - 2 * share)


def _grade_railway(heights, config, canvas):
    """The bed of the railway. At the road bridge, the cutting is dug later."""
    points, _ = dense(main_line_north())
    x, y = points.T
    column, row = x - canvas.west, canvas.north - y
    inside = (column > 0) & (column < canvas.width) & (row > 0) & (row < canvas.height)
    if inside.sum() < 30:
        return
    points = points[inside]
    level = levels_along(heights, points, config["unknownRailLevels"], canvas, TRACK_EVEN)
    for line in config.get("sideTracks", []):
        beside, _ = dense(line)
        nearest = np.argmin(np.hypot(*(beside[:, None] - points[None]).transpose(2, 0, 1)), axis=1)
        grade(heights, beside, level[nearest], SIDE_TRACK_HALF_WIDTH, canvas)
    open_line = np.ones(len(points), bool)
    for bridge in config.get("bridges", []):
        away = np.hypot(*(points - bridge["at"]).T)
        level += (bridge["level"] - level) * np.clip(2.5 - away / CUTTING, 0, 1)  # the track is level below the bridge
        open_line &= away > CUTTING
    grade(heights, points[open_line], level[open_line], TRACK_HALF_WIDTH, canvas)


def _ground(config, canvas):
    """The heights with one point for each metre, and every road as points, angles, level and width."""
    heights = _laser_height(*canvas.grid()).astype("f4")
    even_out(heights, canvas, config["changedSince"])
    heights = _sea_floor(heights, config.get("seas", []), canvas)
    if config.get("lake"):
        heights = _lake_floor(heights, canvas)
    dig_ponds(heights, canvas, config["ponds"])
    dig_brooks(heights, canvas)
    lines = [road[1:3] for road in config["roads"]] + [drive[:2] for drive in config["drives"] if drive[1] >= 2.6]
    roads = grade_side_roads(heights, lines, canvas)
    for bridge in config.get("bridges", []):
        _climb_to_bridge(roads[0], bridge)
        grade(heights, roads[0][0], roads[0][2], roads[0][3] / 2 + 1, canvas)
    _grade_railway(heights, config, canvas)
    return heights, roads


def _bridged(config, heights, roads):
    """The heights with the cutting below the bridge where the trunk road crosses the railway, and the bridge."""
    canvas = AREAS["kopstad"]
    bridges = []
    for bridge in config["bridges"]:
        x, y = bridge["at"]
        points, angles, level, _ = roads[0]
        nearest = np.argmin(np.hypot(points[:, 0] - x, points[:, 1] - y))
        track, turns = dense(main_line_north())
        close = np.argmin(np.hypot(track[:, 0] - x, track[:, 1] - y))
        bridges.append(dict(bridge, below=round(float(turns[close]), 4), across=round(float(angles[nearest]), 4),
                            upper=round(float(level[nearest]), 2)))
    road = roads[0][:3]

    def height_at(x, y):
        ground = sample_raster(heights, x, y, canvas)
        for bridge in bridges:
            ground = cut_below_road(ground, bridge, road, np.asarray(x, "f4"), np.asarray(y, "f4"))
        return ground

    return height_at, bridges


def make_place(name, coarse):
    """Write the terrain and the trees of one of the areas, and the pictures of its tiles."""
    config = read_config(name)
    lines = {key: config[key] for key in ("nykirkeLoop", "nykirkeGoods") if key in config}
    if name == "nykirke":
        lines["northLine"] = main_line_north()
    others = ("skoppum-north", "solhoiden", "islands", "apenes", "semb", "lystlunden",
              *(other for other in AREAS if other != name))
    beside = tuple(other for other in others if (DATA / f"{other}-land.json").exists())
    return make_farmland(Farmland(
        name=name, photos="nykirke", area=AREAS[name], laser=_laser_height, ground=_ground, tracks=lines,
        passing=(main_line_north(),), houses=("nykirke", "falkensten", "keisemark"), beside=beside,
        spacing=config["spacing"], coarse=coarse, bridged=_bridged if config.get("bridges") else None))


def run():
    """Write the areas, one after the other, so that each meets the ground of those before it."""
    coarse = make_west_country(read_json(DATA / "scene.json"), _laser_height)
    for name in AREAS:
        make_place(name, coarse)
