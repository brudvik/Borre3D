"""The ground around Fagerlund, Vestmannrød, Fjugstad and Adalstjernet in 1960: its heights and its colours."""
from functools import lru_cache

import cv2
import numpy as np

from .files import read_config, read_image, write_jpeg
from .granly import stretch
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .paths import DATA
from .raster import blur, noise
from .south_photo import SOUTH, dark_woods, south_masks, south_photo
from .terrain import wide_height
from .terrain_lattice import dig_ponds
from .west_terrain import dense, grade, grade_side_roads, levels_along, sample_raster

# Lab colours. The bog is yellow with last year's grass, which the model only draws where green is strongest. The peat
# in the cuttings is darker.
SPRUCE_FLOOR = np.array([84, 123, 141], "f4")
LEAF_FLOOR = np.array([102, 122, 143], "f4")
BOG = np.array([120, 118.5, 151], "f4")
PEAT = np.array([88, 128, 143], "f4")
SOIL = np.array([98, 132, 144], "f4")
PHOTO_1964_ENDS = -900  # metres north; the photo of the whole landscape does not reach farther south
FADE = 70  # metres at the edge of the photo where the colours meet the drawn landscape


@lru_cache(maxsize=1)
def south_ground():
    """Heights with one point for each metre, and the roads: points, directions, levels and widths, the main one first.

    The university, its car parks and the roundabout are taken away: the ground there is laid evenly between the
    edges. Fagerlund stood where the university is today.
    """
    config = read_config("south")
    heights = wide_height(*SOUTH.grid()).astype("f4")
    for polygon in config["modernGround"]:
        stretch(heights, SOUTH.polygon(polygon) > .5)
    points, angles = dense(config["road"])
    level = levels_along(heights, points, [], SOUTH)
    grade(heights, points, level, config["roadWidth"] / 2 + 1, SOUTH)
    sides = grade_side_roads(heights, [side[:2] for side in config["sideRoads"]], SOUTH)
    grade(heights, points, level, config["roadWidth"] / 2 + 1, SOUTH)
    dig_ponds(heights, SOUTH, [config["pond"]])
    return heights, [(points, angles, level, config["roadWidth"]), *sides]


def south_height(x, y):
    """Heights at any points."""
    return sample_raster(south_ground()[0], np.asarray(x, "f4"), np.asarray(y, "f4"), SOUTH)


def _corners(house, margin):
    """The corners of a house in metres."""
    x, y, heading, length, width = house[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + cos * u * half - sin * v * across, y + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _open_land(image, houses, open_land):
    """Colours of fields and gardens, from how light they are in the photo compared to the land around."""
    built = SOUTH.draw_polygons([_corners(house, 2.5) for house in houses]) > 127
    # the shadows of houses fall to the north-west
    hidden = built | np.roll(np.roll(built, -5, 0), -4, 1) | (open_land < .5)
    weight = blur((~hidden).astype("f4"), 9) + 1e-3
    typical = blur(np.where(hidden, 0, image), 9) / weight
    picture = np.where(hidden, typical, image)
    surroundings = np.maximum(blur(np.where(weight > .02, picture, 125), 90), 70)
    dark = blur(picture, 1.2) / surroundings < .74  # single trees stand there themselves
    tone = np.clip(np.where(dark, typical, picture) / surroundings, .7, 1.34)
    lab = np.dstack([np.interp(tone, FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    return lab


def _lay(lab, colour, mask):
    """Paint a colour over the ground where a mask is 1."""
    return lab * (1 - mask[..., None]) + colour * mask[..., None]


@lru_cache(maxsize=1)
def south_colours():
    """The ground in colour (Lab, float), one pixel for each metre."""
    config, image, masks = read_config("south"), south_photo(), south_masks()
    rng = np.random.default_rng(1960)
    spots, fine = noise(rng, SOUTH.shape, 3, 40), noise(rng, SOUTH.shape, .8, 7)
    detail = np.clip(image - blur(image, 8), -25, 25)
    grain = np.array([1, .1, .1], "f4")
    drawn = [(*house[:3], house[3] + 1, house[4] + 1) for house in config["drawnHouses"]]
    lab = _open_land(image, config["houses"] + drawn, masks["open"])
    spruce = dark_woods(image)[..., None]
    floor = SPRUCE_FLOOR * spruce + LEAF_FLOOR * (1 - spruce) + spots[..., None] * grain
    lab = _lay(lab, floor, blur(masks["wood"], 2))
    cuttings = PEAT * .5 + BOG * .5 + (spots * .5 + detail)[..., None] * grain
    lab = _lay(lab, cuttings, blur(masks["peatCuttings"], 5) * .8)
    bog = BOG + (detail * .8 + spots * .4)[..., None] * grain
    lab = _lay(lab, bog, blur(masks["bog"], 3))
    wet = cv2.dilate(masks["water"], np.ones((9, 9)))
    lab = _lay(lab, PEAT, blur(wet, 1.5) * .8)
    lab = _lay(lab, SOIL + (detail * .7)[..., None] * grain, blur(masks["soil"], .8))
    lab[..., 0] += fine
    return lab


def paint_wide_ground(grid, roads):
    """Paint the photo into the picture of the wide landscape, so that the fields go on outside the tiles."""
    path = DATA / "ground-wide.jpg"
    wide = cv2.cvtColor(read_image(path), cv2.COLOR_BGR2LAB).astype("f4")
    colours, masks = south_colours().copy(), south_masks()
    # from afar the woods are the tops of the trees
    tops = np.dstack([62 + np.clip(south_photo() - 80, -25, 45) * .5, np.full(SOUTH.shape, 119.),
                      np.full(SOUTH.shape, 139.)])
    colours = _lay(colours, tops.astype("f4"), blur(masks["wood"], 2))
    for road in roads:
        colours = _lay(colours, np.array([150, 128, 134], "f4"), SOUTH.stroke(road.line, road.width))
    metres = (grid["nx"] - 1) * grid["d"] / wide.shape[1]
    rows, columns = np.arange(SOUTH.height)[:, None], np.arange(SOUTH.width)[None, :]
    edge = np.minimum(np.minimum(columns, SOUTH.width - 1 - columns), SOUTH.height - 1 - rows)
    edge = np.minimum(edge, rows - (SOUTH.north - PHOTO_1964_ENDS - FADE))
    transform = np.array([[1 / metres, 0, (SOUTH.west - grid["x0"]) / metres],
                          [0, 1 / metres, (grid["y0"] - SOUTH.north) / metres]], "f4")
    size = wide.shape[1], wide.shape[0]
    share = cv2.warpAffine(np.clip(edge / FADE, 0, 1).astype("f4"), transform, size)
    # the picture has fewer pixels than the photo, so it is made softer first
    painted = cv2.warpAffine(blur(colours.astype("f4"), metres / 2.4), transform, size, flags=cv2.INTER_LINEAR)
    lab = _lay(wide, painted, share)
    write_jpeg(path, cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), 80)
