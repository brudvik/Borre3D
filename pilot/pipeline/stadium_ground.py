"""The ground of the stadium in Lystlunden: the field, the running track and the banks around it.

The shape was measured in the aerial photo of 18 May 1964. The banks that still stand gave their height. Part of the
step ``lystlunden``. The page builds the stands from the same numbers, which are written to data/lystlunden-land.json.
"""
import cv2
import numpy as np

from .raster import blur, signed_distance

LEVEL_AROUND = 7  # metres outside the banks before the ground is as it was
BELOW_STEPS = .16  # metres from the smooth slope up to the steps that lie on it
CREST = 3  # metres that a bank is level on top
BACK = 8  # metres that it needs to come down again
BANKS = [
    # where: side, from and to in metres along the field or in degrees around its ends, and how deep the steps are
    ("southwest", -61.3, 53.4, 7.6),
    ("northeast", -58, 48, 8.4),
    ("northwest", 129, 216, 8.8),
]


def along_and_across(stadium, x, y):
    """Metres from the middle of the field, along it towards the south-east, and across it towards the north-east."""
    angle = np.radians(stadium["heading"])
    east, north = np.asarray(x) - stadium["middle"][0], np.asarray(y) - stadium["middle"][1]
    return east * np.cos(angle) + north * np.sin(angle), north * np.cos(angle) - east * np.sin(angle)


def _place(stadium, points):
    """The opposite: from metres along and across the field to metres east and north."""
    angle = np.radians(stadium["heading"])
    u, v = np.array(points, float).T
    x, y = stadium["middle"]
    return np.round(np.c_[x + u * np.cos(angle) - v * np.sin(angle), y + u * np.sin(angle) + v * np.cos(angle)], 2)


def rail_line(stadium):
    """The white rail outside the track. The track is wider where the sprinters run, and in the bends beside them."""
    half, outer = stadium["straight"], stadium["outer"]

    def bend(side, degrees):
        radians = np.radians(degrees)
        share = np.clip(-np.minimum(degrees, 0) / 60, 0, 1)
        radius = outer + stadium["wider"] * share * share * (3 - 2 * share)
        return np.c_[side * (half + radius * np.cos(radians)), radius * np.sin(radians)]

    turn = np.arange(-60, 91, 3)
    corners = [[stadium["sprintTo"], -stadium["sprint"]], [stadium["sprintFrom"], -stadium["sprint"]]]
    line = np.vstack([corners[1], bend(-1, turn), bend(1, turn[::-1]), corners[0]])
    return _place(stadium, line)


def inner_edge(stadium):
    """The edge between the track and the grass."""
    half, inner = stadium["straight"], stadium["inner"]
    turn = np.radians(np.arange(-90, 91, 4))
    right = np.c_[half + inner * np.cos(turn), inner * np.sin(turn)]
    return _place(stadium, np.vstack([right, -right]))


def cinder_outlines(stadium):
    """The track, and the bend in the south-east where they jump and throw. The grass lies on top."""
    half, inner, edge = stadium["straight"], stadium["inner"], stadium["grassTo"]
    turn = np.radians(np.arange(90, 271, 4))
    left = np.c_[-half + inner * np.cos(turn), inner * np.sin(turn)]
    across = np.sqrt(inner ** 2 - (edge - half) ** 2)
    grass = np.vstack([left, [[half, -inner], [edge, -across], [edge, across], [half, inner]]])
    return rail_line(stadium), _place(stadium, grass)


def raise_stadium(heights, canvas, stadium):
    """Level the field and the track, and raise the banks for the spectators around them."""
    x, y = canvas.grid()
    u, v = along_and_across(stadium, x, y)
    outside = -signed_distance(canvas.polygon(rail_line(stadium)), canvas.scale)
    share = np.clip(outside / LEVEL_AROUND, 0, 1)
    share = share * share * (3 - 2 * share)
    ground = stadium["level"] * (1 - share) + heights * share
    around = np.degrees(np.arctan2(v, u + stadium["straight"])) % 360
    places = {"southwest": (u, v < -40), "northeast": (u, v > 38), "northwest": (around, u < -stadium["straight"])}
    for side, start, end, deep in BANKS:
        where, is_there = places[side]
        weight = blur(((where > start) & (where < end) & is_there).astype("f4"), 1.1 * canvas.scale)
        weight = np.clip(weight * 1.5 - .25, 0, 1)
        up = np.clip(outside / deep, 0, 1)
        top = stadium["level"] + stadium["high"] * up - BELOW_STEPS * ((up > 0) & (up < 1))
        down = np.clip((outside - deep - CREST) / BACK, 0, 1)
        down = down * down * (3 - 2 * down)
        bank = np.maximum(ground, top * (1 - down) + ground * down)
        ground = np.where(outside > 0, ground * (1 - weight) + bank * weight, ground)
    heights[:] = ground.astype("f4")


def bank_masks(canvas, stadium):
    """Where the earth on the banks is bare, from 0 to 1: the steps, and the path on top of them."""
    x, y = canvas.grid()
    u, v = along_and_across(stadium, x, y)
    outside = -signed_distance(canvas.polygon(rail_line(stadium)), canvas.scale)
    around = np.degrees(np.arctan2(v, u + stadium["straight"])) % 360
    west = (around > 124) & (around < 214) & (u < -stadium["straight"]) & (outside < 9.4)
    northeast = (v > 38) & (u > -stadium["straight"] - 24) & (u < 52) & (outside < 10) & (around < 124)
    southwest = (v < -40) & (u > -62) & (u < 55) & (outside < 8)
    bare = (outside > 0) & (west | northeast | southwest)
    # a narrow strip of gravel around the bend in the south-east, where people stood
    bare |= (outside > 0) & (outside < 3.4) & (u > 44) & (v > -47)
    return cv2.GaussianBlur(bare.astype("f4"), (0, 0), .4 * canvas.scale)
