"""The shape of a house, and the list of all houses.

A box is [x, y, heading, length, width, ground, eave, ridge]: the centre in metres, the direction of the
ridge in radians, the size of the plan, the height of the ground above the sea, and the heights of the eave
and the ridge above the ground.
"""
import cv2
import numpy as np

from .files import read_json
from .paths import WORK
from .period import HOUSE_FILES, standing_houses
from .raster import NEAR, SUBPIXEL_BITS

EAVE_OVERHANG = .45
ROOF_CORNERS = ("E++", "E+-", "E--", "E-+")


def house_corners(box):
    """Named corners in 3D: G = ground, E = eave, R = ridge end, C = top of a hipped roof.

    The signs tell which end along the ridge (+/-) and which side of it (+/-).
    """
    x, y, heading, length, width, ground, eave, ridge = box
    along = np.array([np.cos(heading), np.sin(heading)])
    across = np.array([-along[1], along[0]])
    centre = np.array([x, y])
    slope = (ridge - eave) / (width / 2)
    corners = {}
    for end, end_sign in ((1, "+"), (-1, "-")):
        for side, side_sign in ((1, "+"), (-1, "-")):
            wall = centre + along * end * length / 2 + across * side * width / 2
            roof = (centre + along * end * (length / 2 + EAVE_OVERHANG)
                    + across * side * (width / 2 + EAVE_OVERHANG))
            corners["G" + end_sign + side_sign] = np.r_[wall, ground]
            corners["E" + end_sign + side_sign] = np.r_[roof, ground + eave - EAVE_OVERHANG * slope]
        corners["R" + end_sign] = np.r_[centre + along * end * (length / 2 + EAVE_OVERHANG), ground + ridge]
    corners["C"] = np.r_[centre, ground + ridge]
    return corners


def roof_outline(box, margin=0):
    """The four corners of the roof seen from above, for a house made ``margin`` metres larger."""
    box = list(box)
    box[3] += margin
    box[4] += margin
    corners = house_corners(box)
    return np.array([corners[name][:2] for name in ROOF_CORNERS])


def convex_hull(points):
    """The convex hull in whole pixels, ready for ``cv2.fillConvexPoly``."""
    return cv2.convexHull(np.asarray(points).astype("f4")).astype(int)


def load_houses():
    """All ordinary and special houses, as written by the ``buildings`` step."""
    return read_json(WORK / "houses.json")


def clear_houses(mask, margin=.35):
    """Set a near-area mask to zero under every house. The mask is changed and returned.

    A house with a file of its own may be larger than it was measured to be, so its buildings are cleared too.
    """
    boxes = [house["box"] for house in load_houses()]
    boxes += [building["box"] for house in standing_houses(HOUSE_FILES) for building in house["buildings"]]
    for x, y, heading, length, width, *_ in boxes:
        cos, sin = np.cos(heading), np.sin(heading)
        half_length = length / 2 + margin
        half_width = width / 2 + margin
        outline = [(x + cos * a * half_length - sin * b * half_width,
                    y + sin * a * half_length + cos * b * half_width)
                   for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]
        cv2.fillPoly(mask, [NEAR.subpixels(outline)], 0, cv2.LINE_AA, SUBPIXEL_BITS)
    return mask
