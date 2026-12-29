"""Terrain of Borreparken and the shore as it was around 1960.

Today's laser heights, but without the new main road, and with the pier and the breakwater of 1964 in place
of today's marina.
"""
import cv2
import numpy as np

from .points import resolve_line
from .raster import Canvas, blur, smooth_line
from .roads import Road, road_line, shared_lines
from .seabed import shelving_bed
from .terrain import wide_height
from .west_terrain import dense, grade, levels_along

PARK = Canvas(west=200, north=330, scale=2, width=1500, height=2060)
PIER_WIDTH = 6.5
PIER_HEIGHT = 1.55
DECK_WIDTH = 2.4  # under the deck of concrete on the old pier, which is drawn by the web page
DECK_HEIGHT = .8
EVEN_ROADS = ("parkRoad", "railwayTrack")  # these go across the filled cutting of the new main road
HOLLOW_REACH = 27  # metres outside a burial mound where earth was dug for it


def park_roads(config):
    """The roads and paths of the park area."""
    shared = dict(shared_lines(), pier=config["pier"], breakwater=config["breakwater"])
    known = {name: road_line(name) for name in ("southEast", "parkRoad", "vicarageLane")}
    return [Road(road["name"], resolve_line(road["line"], shared=shared, roads=known), road["width"],
                 road["surface"]) for road in config["roads"]]


def pier_mask(config):
    """A mask of the pier with the filling outside its corner, and the breakwater."""
    return np.maximum.reduce([PARK.stroke(config[name], PIER_WIDTH) for name in ("pier", "pierCorner", "breakwater")])


def even_points(line, spacing=4.):
    """A smoothed line with a point about every ``spacing`` metres, for the 3D model."""
    points = np.array(smooth_line(line), float)
    distance = np.r_[0, np.cumsum(np.hypot(*np.diff(points, axis=0).T))]
    wanted = np.linspace(0, distance[-1], int(distance[-1] / spacing) + 1)
    return [[round(float(np.interp(value, distance, points[:, axis])), 1) for axis in (0, 1)]
            for value in wanted]


def _level_out(heights, road):
    """Remove something newer than 1960, where the mask is 1, by letting the terrain around it flow into the gap."""
    small = cv2.resize(heights, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    gap = cv2.resize(road, (small.shape[1], small.shape[0])) > .05
    gap = cv2.dilate(gap.astype(np.uint8), np.ones((5, 5))) > 0
    filled = small.copy()
    # Start from the typical height close to the road, and smooth until the gap has settled.
    rows, columns = np.indices(small.shape) - np.array([75, 110])[:, None, None]
    filled[gap] = np.median(small[~gap & (np.hypot(rows, columns) < 90)])
    for _ in range(1500):
        average = cv2.blur(filled, (3, 3))
        filled[gap] = average[gap]
    weight = np.clip(blur(cv2.dilate(road, np.ones((9, 9))), 4) * 1.3, 0, 1)
    filled = cv2.resize(filled, (PARK.width, PARK.height), interpolation=cv2.INTER_CUBIC)
    return heights * (1 - weight) + filled * weight


def _remove_modern_earthworks(heights, config):
    """Level out the new main road, and the bank against its noise around the garden of the vicarage."""
    heights = _level_out(heights, PARK.polygon(config["modernRoadArea"]))
    return _level_out(heights, PARK.stroke(config["modernBank"], 9))


def park_heights(config, pier):
    """Heights of every pixel on the park canvas."""
    heights = _remove_modern_earthworks(wide_height(*PARK.grid()), config)
    # Everything outside the shoreline of 1954 is sea; the marina came later.
    sea = PARK.polygon(config["seaSince1954"])
    heights = np.where((sea > .5) & (heights > -.6), -1.6, heights)
    water = heights < .3
    heights = shelving_bed(np.where(water, np.minimum(heights, -.2) - 1.2, heights), water, PARK.scale)
    for road in park_roads(config):
        if road.name in EVEN_ROADS:
            points, _ = dense(road.line)
            grade(heights, points, levels_along(heights, points, [], PARK), road.width / 2 + .7, PARK)
    heights = np.where(PARK.stroke(config["oldPier"], DECK_WIDTH) > .5, DECK_HEIGHT, heights)
    return np.where(pier > .5, PIER_HEIGHT, heights)


def mound_hollows(heights, mounds):
    """How many metres deep the ditches and pits around the burial mounds are, measured from their edges."""
    smooth = blur(heights, 2)
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57))
    depth = cv2.morphologyEx(smooth.astype("f4"), cv2.MORPH_CLOSE, disc) - smooth
    x, y = PARK.grid()
    near = np.maximum.reduce([np.clip((radius + HOLLOW_REACH - np.hypot(x - a, y - b)) / 6, 0, 1)
                              for a, b, radius in mounds])
    return depth * near
