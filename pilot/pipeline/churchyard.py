"""The graves in Borre churchyard, found in the aerial photo of 18 May 1964: data/churchyard.json.

A stone is a small dark spot, with a shadow to the northwest. A plot with a kerb and gravel, or with bare earth, is a
light patch, and the stone stands at the west end of it. Under the trees nothing is seen, and there are no graves.
The graves around the church in Nykirke were found the same way, and are in the settings.
"""
import cv2
import numpy as np

from .files import read_config, write_json
from .paths import DATA
from .photos import ortho_1964
from .raster import blur

DETAIL = 8  # pixels for each metre
APART = .95  # metres between two stones, at least
DARK = 1.55  # a stone is this many times darker than the ground varies
LIGHT = 1.25  # and a plot this many times lighter


def _mask(shape, corner, areas):
    """The outlines as a mask, where the corner is metres east and north."""
    mask = np.zeros(shape, np.uint8)
    for area in areas:
        points = (np.array(area, "f4") - corner) * [DETAIL, -DETAIL]
        cv2.fillPoly(mask, [points.round().astype("i4")], 255)
    return mask > 0


def _find_stones(photo, open_ground):
    """Rows and columns of the dark spots."""
    spots = blur(photo, .2 * DETAIL) - blur(photo, .75 * DETAIL)
    spread = np.sqrt(blur(spots ** 2, 6 * DETAIL)) + .1
    around = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(APART * DETAIL * 2) | 1,) * 2)
    lowest = spots <= cv2.erode(spots, around)
    return np.nonzero(lowest & (spots < -DARK * spread) & open_ground)


def _find_plots(photo, open_ground):
    """Column, row, width and height of the light patches, in pixels."""
    ground = blur(photo, 2.2 * DETAIL)
    spread = np.sqrt(blur((photo - ground) ** 2, 8 * DETAIL))
    light = (blur(photo, .15 * DETAIL) - ground > LIGHT * spread) & open_ground
    light = cv2.morphologyEx(light.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    for left, top, width, height, area in cv2.connectedComponentsWithStats(light)[2][1:]:
        if .7 < area / DETAIL ** 2 < 14 and min(width, height) > .7 * DETAIL:
            yield left, top, width, height


def run():
    """Find the graves and write them down."""
    config = read_config("churchyard")
    outline = np.array(config["graves"][0], "f4")
    (west, south), (east, north) = np.floor(outline.min(0)) - 5, np.ceil(outline.max(0)) + 5
    photo = np.asarray(ortho_1964(int(west), int(south), int(east), int(north), DETAIL)).astype("f4")
    corner = np.array([west, north], "f4")
    open_ground = _mask(photo.shape, corner, config["graves"]) & ~_mask(photo.shape, corner, config["graveless"])
    shade = blur(photo, 1.6 * DETAIL)
    open_ground &= shade > np.percentile(shade[open_ground], 9)

    plots = [
        [round(float(value), 1) for value in (
            west + (left + width / 2) / DETAIL, north - (top + height / 2) / DETAIL, width / DETAIL, height / DETAIL)]
        for left, top, width, height in _find_plots(photo, open_ground)
    ]
    stones = []
    for row, column in zip(*_find_stones(photo, open_ground)):
        x, y = west + column / DETAIL + .25, north - row / DETAIL - .1
        # the dark edge in the east of a light plot is not a stone
        if any(-.3 < x - (a + width / 2) < .9 and abs(y - b) < height / 2 + .3 for a, b, width, height in plots):
            continue
        stones.append([round(float(x), 1), round(float(y), 1)])
    nykirke = {key: config["nykirke"][key] for key in ("stones", "plots")}
    write_json(DATA / "churchyard.json", {"stones": stones, "plots": plots, "nykirke": nykirke})
    print(f"   {len(stones)} stones and {len(plots)} light plots")
