"""Ground that is held up by a low wall, with a flight of steps through it.

The laser heights of today round off a wall that is less than a metre high. Here the ground is cut sharp again: on
one side it is as high as the road, on the other nearly as high as the wall. Part of the step ``landscape``. The walls
are ``retained`` in config/aasgaardstrand.json:

* ``line``: the foot of the wall as x, y, height of the road and height of the ground behind it, with that ground to
  the left of the line
* ``steps``: the two ends of the lowest step (``front``), its ``foot`` and the ``top`` of the flight, and how ``deep``
  the whole flight is
"""
import numpy as np

ROAD_REACH, GROUND_REACH = 6., 3.5  # metres from the wall to where the ground is as the laser saw it
ROAD_EVEN = 1.  # so far out the road is not higher than at the wall: the laser saw bushes and benches there
INTO_WALL = .3  # the cut is this far behind the face of the wall, so that it is hidden in the stones
GROUND_EVEN = .8  # so far in the garden is just below the top of the wall
UNDER_STEPS = .05  # the ground lies this much below the treads


def _nearest(line, x, y):
    """The distance to the line, positive to the left of it, and the two heights at the nearest point."""
    best = np.full(x.shape, np.inf)
    side, road, ground = np.zeros(x.shape), np.zeros(x.shape), np.zeros(x.shape)
    for (x0, y0, road0, ground0), (x1, y1, road1, ground1) in zip(line, line[1:]):
        dx, dy = x1 - x0, y1 - y0
        share = np.clip(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        away = np.hypot(x - x0 - share * dx, y - y0 - share * dy)
        near = away < best
        best = np.where(near, away, best)
        side = np.where(near, np.sign(dx * (y - y0) - dy * (x - x0)), side)
        road = np.where(near, road0 + share * (road1 - road0), road)
        ground = np.where(near, ground0 + share * (ground1 - ground0), ground)
    return best * side, road, ground


def _lay_flight(heights, steps, x, y):
    """The slope under a flight of steps."""
    (x0, y0), (x1, y1) = steps["front"]
    long = np.hypot(x1 - x0, y1 - y0)
    along, across = (x1 - x0) / long, (y1 - y0) / long
    u = (x - x0) * along + (y - y0) * across
    inward = (y - y0) * along - (x - x0) * across
    share = inward / steps["deep"]
    slope = steps["foot"] + (steps["top"] - steps["foot"]) * share - UNDER_STEPS
    return np.where((u > -.2) & (u < long + .2) & (share > 0) & (share < 1), slope, heights)


def hold_ground(heights, x, y, walls):
    """The heights at x and y with the ground cut at every wall."""
    for wall in walls:
        distance, road, ground = _nearest(wall["line"], x, y)
        out = np.clip((-distance - ROAD_EVEN) / (ROAD_REACH - ROAD_EVEN), 0, 1)
        out = out * out * (3 - 2 * out)
        inside = np.clip((distance - GROUND_EVEN) / (GROUND_REACH - GROUND_EVEN), 0, 1)
        low = np.minimum(heights, road) * (1 - out) + heights * out
        high = ground * (1 - inside) + heights * inside
        heights = np.where(distance > INTO_WALL, high, low)
        if "steps" in wall:
            heights = _lay_flight(heights, wall["steps"], x, y)
    return heights
