"""The aerial photo from 1960 (norgeibilder.no) of the farms south of Kirkebakken, and what is wood in it."""
from functools import lru_cache

import cv2
import numpy as np

from .files import read_config
from .north_photo import compose_photo
from .raster import Canvas, blur

SOUTH = Canvas(west=-1700, north=-440, scale=1, width=1400, height=2000)
BLIND_SPOT = 12  # metres; the viewer hides more than this in the middle of a picture
BOUNDARY = 9  # metres; the viewer draws a dark line where one photo project ends


@lru_cache(maxsize=1)
def south_photo():
    """The grey picture, one pixel for each metre, with the marks of the map viewer painted over."""
    image, known = compose_photo(SOUTH, read_config("south-photos"), "skjermbilde_1960", ("landskap", "naer"))
    marks = (known < .5).astype(np.uint8)
    _, labels, stats, _ = cv2.connectedComponentsWithStats(marks)
    small = np.nonzero(stats[:, 4] < (4 * BLIND_SPOT) ** 2)[0]
    marks = np.isin(labels, small) & (marks > 0)
    for line in read_config("south")["boundary"]:
        marks |= SOUTH.stroke(line, BOUNDARY) > .5
    picture = np.clip(image, 0, 255).astype(np.uint8)
    marks = cv2.dilate(marks.astype(np.uint8), np.ones((3, 3)))
    return cv2.inpaint(picture, marks, 5, cv2.INPAINT_TELEA).astype("f4")


@lru_cache(maxsize=1)
def south_masks():
    """Where there is wood, open bog, old peat cuttings, tilled soil and water, each from 0 to 1.

    The trees had no leaves yet, so a wood of broadleaves is as light as a field. The open land was therefore drawn
    by hand.
    """
    config = read_config("south")
    masks = {name: SOUTH.polygon(config[name]) for name in ("bog", "peatCuttings")}
    masks["soil"] = SOUTH.draw_polygons(config["soil"]).astype("f4") / 255
    masks["water"] = SOUTH.polygon(config["pond"]["outline"])
    masks["open"] = SOUTH.draw_polygons(config["open"]).astype("f4") / 255
    masks["wood"] = 1 - np.max([masks[name] for name in ("open", "bog", "water")], axis=0)
    return masks


def dark_woods(image):
    """How dark the woods are around every point: 1 where there is spruce, and 0 for bare broadleaves."""
    return np.clip((102 - blur(image, 9)) / 16, 0, 1)
