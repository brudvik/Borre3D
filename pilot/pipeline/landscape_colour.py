"""Colours the grey mosaic: one even tone for each field, with the details of the photo kept.

All colours are in OpenCV's Lab scale from 0 to 255.
"""
import cv2
import numpy as np

from . import north_fields
from .area import X_MIN, Y_MAX
from .files import read_config, read_image
from .landscape_mosaic import LANDSCAPE, PIXEL
from .paths import WORK
from .raster import blur, noise
from .vicarage_ground import paint_vicarage_fields

# How the lightness of a field compared to its surroundings (first row) is turned into a colour.
FIELD_TONES = [.62, .78, .9, 1., 1.1, 1.24, 1.4]
FIELD_LIGHTNESS = [92, 101, 108, 116, 126, 137, 146]
FIELD_GREEN_RED = [128, 119, 115, 114, 116, 120, 123]
FIELD_BLUE_YELLOW = [140, 142, 145, 147, 149, 150, 146]
FOREST_FLOOR = 99, 122.5, 141  # Lab, as in Borreparken

# The part of the landscape that the near ground texture also covers, in whole metres.
OVERLAP_SIZE = 830, 550


def _soft_variation(rng, sigma, amount):
    """Slow random variation over the landscape with the given standard deviation."""
    height, width = LANDSCAPE.shape
    small = blur(rng.normal(0, 1, (height // 4, width // 4)).astype("f4"), sigma / 4)
    image = cv2.resize(small, (width, height), interpolation=cv2.INTER_CUBIC)
    return image / image.std() * amount


def _field_colours(image, woods, rng):
    """Colours for open land, and the fine details and roads that were found."""
    surroundings = np.maximum(blur(np.where(woods, 112, image).astype("f4"), 130), 40)
    relative = np.clip(image / surroundings, .45, 1.7)
    fields = cv2.medianBlur(np.clip(relative * 110, 0, 255).astype(np.uint8), 13)
    fields = cv2.bilateralFilter(fields, 9, 14, 9).astype("f4") / 110
    tone = fields + _soft_variation(rng, 60, .035)
    lightness = np.interp(tone, FIELD_TONES, FIELD_LIGHTNESS)
    green_red = np.interp(tone, FIELD_TONES, FIELD_GREEN_RED)
    blue_yellow = np.interp(tone, FIELD_TONES, FIELD_BLUE_YELLOW)
    # Some of the dark fields were newly ploughed.
    ploughed = (np.clip((_soft_variation(rng, 150, 1) - .55) / .5, 0, 1)
                * np.clip((.95 - blur(tone.astype("f4"), 4)) / .12, 0, 1))
    green_red = green_red * (1 - ploughed) + 128.5 * ploughed
    blue_yellow = blue_yellow * (1 - ploughed) + 142 * ploughed
    details = relative - fields
    # Thin, light lines are roads.
    roads = np.clip((image - blur(image, 7) - 13) / 12, 0, 1) * np.clip((image - 118) / 18, 0, 1)
    lightness = lightness + details * 95 + roads * 10
    green_red += (127.5 - green_red) * roads * .8
    blue_yellow += (135 - blue_yellow) * roads * .8
    return np.dstack([lightness, green_red, blue_yellow]), details, roads


def _wood_colours(image, rng):
    """Colours for woods: dark green, a little yellower in the light parts."""
    lightness = np.clip(64 + (image - 72) * .62, 38, 112)
    green_red = 118.5 + _soft_variation(rng, 12, 1.6)
    blue_yellow = 138.5 + _soft_variation(rng, 20, 1.6)
    light = np.clip((blur(image, 2) - 92) / 30, 0, 1)
    green_red -= light * 1.5
    blue_yellow += light * 4
    return np.dstack([lightness, green_red, blue_yellow])


def _match_near_ground(colours, woods, wood_weight):
    """Give the fields the same tones as the near ground, measured on open fields they both cover."""
    near = cv2.cvtColor(read_image(WORK / "ground-near-clean.jpg"), cv2.COLOR_BGR2LAB).astype("f4")[:2200]
    near = cv2.resize(near, OVERLAP_SIZE, interpolation=cv2.INTER_AREA)
    here = cv2.warpAffine(colours.astype("f4"), crop_transform(X_MIN, Y_MAX, 1.), OVERLAP_SIZE,
                          flags=cv2.INTER_CUBIC)
    to_overlap = np.array([[PIXEL, 0, LANDSCAPE.west - X_MIN], [0, PIXEL, Y_MAX - LANDSCAPE.north]], "f4")
    no_woods = cv2.warpAffine(blur(woods.astype("f4"), 3), to_overlap, OVERLAP_SIZE) < .05
    open_land = np.zeros(OVERLAP_SIZE[::-1], bool)
    open_land[330:, 300:] = 1  # south
    open_land[:90] = 1  # north
    open_land[250:, :200] = 1  # south-west
    open_land &= no_woods
    in_woods = wood_weight[..., 0] > .5
    for i in range(3):
        channel, ours, wanted = colours[..., i], here[..., i][open_land], near[..., i][open_land]
        shift = (wanted.mean() - ours.mean()) * (.35 if i else .5)
        contrast = 1.55 if i == 0 else 1.9
        matched = (channel - ours.mean()) * contrast + wanted.mean()
        colours[..., i] = np.where(in_woods, channel + shift, matched)
    # Soil must be brown and never purple.
    colours[..., 1] = np.minimum(colours[..., 1], 130.5)
    colours[..., 2] = np.maximum(colours[..., 2], np.where(colours[..., 1] > 123, 139, 133))


def _bare_fields_1960():
    """How bare the fields in the north were in the 1960 photos, and where the photos show them."""
    shape = north_fields.FIELDS.shape
    bare_sum = np.zeros(shape, "f4")
    seen = bare_sum.copy()
    for photo in (1, 2):
        picture_path, mask_path = north_fields.field_paths(photo)
        lab = cv2.cvtColor(read_image(picture_path), cv2.COLOR_BGR2LAB).astype("f4")
        covered = read_image(mask_path, cv2.IMREAD_GRAYSCALE) > 0
        trees = cv2.dilate((lab[..., 0] < 112).astype(np.uint8), np.ones((5, 5))).astype(bool)
        usable = covered & ~trees
        bare_sum += np.clip((lab[..., 1] - 121) / 5, 0, 1) * usable
        seen += usable
    bare = blur(bare_sum, 2.5) / (blur(seen, 2.5) + 1e-3)
    nearby = blur(bare_sum, 14) / (blur(seen, 14) + 1e-4)
    bare = np.where(blur(seen, 2.5) > .05, bare, nearby)

    def extend_south(mask):
        """Repeat the last row, so the south edge does not count as an edge."""
        return cv2.copyMakeBorder(mask, 0, 60, 0, 0, cv2.BORDER_REPLICATE)

    area = cv2.dilate((seen > 0).astype(np.uint8), np.ones((15, 15)))
    area = cv2.erode(extend_south(area), np.ones((9, 9)))[:shape[0]]
    distance = cv2.distanceTransform(extend_south(area), cv2.DIST_L2, 5)[:shape[0]]
    return np.clip(bare, 0, 1), np.clip(distance / 22, 0, 1)


def _apply_1960_fields(colours, details, wood_weight, rng):
    """Bare soil or green in the fields north of the railway, as the 1960 photos show."""
    fields = north_fields.FIELDS
    size = LANDSCAPE.width, LANDSCAPE.height
    transform = np.array([[2 / PIXEL, 0, (fields.west - LANDSCAPE.west) / PIXEL],
                          [0, 2 / PIXEL, (LANDSCAPE.north - fields.north) / PIXEL]], "f4")
    bare, known = [cv2.warpAffine(mask.astype("f4"), transform, size) for mask in _bare_fields_1960()]
    open_land = 1 - wood_weight[..., 0]
    bare_weight = (bare * known * open_land)[..., None]
    green_weight = ((1 - bare) * known * open_land)[..., None]
    soil = np.dstack([143 + details * 70 + _soft_variation(rng, 25, 2.5),
                      129.3 + _soft_variation(rng, 40, .5), 138.5 + _soft_variation(rng, 40, .8)])
    colours = colours * (1 - bare_weight) + soil * bare_weight
    colours[..., 1:] = (colours[..., 1:] * (1 - green_weight * .7)
                        + np.array([117.5, 144], "f4") * green_weight * .7)
    return colours


def crop_transform(west, north, metres_per_pixel):
    """The transform from the landscape to a texture with this north-west corner."""
    scale = PIXEL / metres_per_pixel
    return np.array([[scale, 0, (LANDSCAPE.west - west) / metres_per_pixel],
                     [0, scale, (north - LANDSCAPE.north) / metres_per_pixel]], "f4")


def _lay_lawns(colours):
    """Grass in the gardens where a photo from the ground shows a lawn, but the grey aerial photo looks bare."""
    for outline in read_config("landscape")["lawns"]:
        weight = blur(LANDSCAPE.polygon(outline), .7)[..., None]
        lawn = np.array([118, 116.5, 146], "f4") + (colours - 118) * np.array([.3, 0, 0], "f4")
        colours = colours * (1 - weight) + lawn * weight
    return colours


def colour_landscape(image, woods):
    """Return the coloured landscape (Lab, float) and the roads that were found."""
    rng = np.random.default_rng(3)
    wood_weight = blur(woods.astype("f4"), 2.2)[..., None]
    fields, details, roads = _field_colours(image, woods, rng)
    colours = fields * (1 - wood_weight) + _wood_colours(image, rng) * wood_weight
    _match_near_ground(colours, woods, wood_weight)
    colours = _lay_lawns(_apply_1960_fields(colours, details, wood_weight, rng)).astype("f4")
    return paint_vicarage_fields(colours, LANDSCAPE, wood_weight[..., 0]), roads


def paint_open_land(image, woods, shadows, rng, fill=0.):
    """Ground in colour (Lab, float) from a grey photo with one pixel for each metre.

    Fields and gardens get their colour from how light they are compared to the land around. The woods get the colour of
    the forest floor, and nothing is taken from where ``shadows`` hide the ground. Far from open land, ``fill`` is used
    as the tone: without it, a field alone in a wood looks lighter than it was.
    """
    open_land = ~woods & ~shadows
    weight = blur(open_land.astype("f4"), 12) + 1e-3
    typical = (blur(np.where(open_land, image, 0), 12) + 1e-3 * fill) / weight
    surroundings = np.maximum(blur(np.where(open_land, image, typical), 90), 60)
    relative = np.where(open_land, image, typical) / surroundings
    relative = np.where(blur(relative, 1.2) < .72, typical / surroundings, relative)  # single trees stand there
    tone = np.clip(relative, .62, 1.4)
    lab = np.dstack([np.interp(tone, FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    wooded = blur(woods.astype("f4"), 2)[..., None]
    floor = np.array(FOREST_FLOOR, "f4") + noise(rng, image.shape, 3, 40)[..., None] * np.array([1, .1, .1], "f4")
    lab = lab * (1 - wooded) + floor * wooded
    lab[..., 0] += noise(rng, image.shape, .8, 7)
    return lab
