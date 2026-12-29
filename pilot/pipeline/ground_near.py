"""Step ``ground-near``: the ground texture around Kirkebakken, 4 pixels per metre.

The lightness comes from the 1964 aerial photo, where houses and shadows are painted over. The colours come
from the 1960 colour photos. The roads are painted on last.
"""
import cv2
import numpy as np

from .area import SCALE, X_MAX, X_MIN, Y_MAX, Y_MIN
from .camera import load_camera, project
from .files import read_config, read_json, write_jpeg
from .ground_cleanup import remove_objects
from .houses import convex_hull, house_corners
from .paths import INPUTS, WORK
from .photos import inside_frame, load_photo, on_ground, ortho_1964, rectify
from .raster import NEAR, blur, noise
from .road_paint import paint_roads
from .verge_ground import paint_verges
from .vicarage_ground import paint_vicarage_fields

DEFAULT_GRASS = np.array([110, 122, 137], "f4")  # Lab

# Places with nothing standing in the way, where the colour photo is used as it is: the crossroads with the
# memorial park, and the fields in the north.
OPEN_CROSSROADS = [
    (-3, -52), (6, -37), (-4, -27), (-10, -20), (-26, -14), (-40, -8), (-28, -7), (-8, -6), (8, -2), (22, 6),
    (29, -6), (33, -22), (42, -33), (56, -42), (66, -52), (64, -66), (40, -98), (22, -103), (-2, -70),
    (-10, -62)]
OPEN_NORTH = [(-340, 122), (-300, 122), (-220, 146), (-120, 160), (-86, 166), (-30, 176), (10, 186),
              (20, 200), (-340, 200)]
# Trees in those fields: x, y, radius.
FIELD_TREES = [(-269, 176, 24), (-84, 184, 18)]
BARE_EARTH = np.array([129, 137], "f4")  # a and b in Lab
FADED = 2.5  # in the a value
GRASS_LIMIT = 129  # the a value in Lab that parts grass from earth in the faded photos
MEMORIAL = (34, -72)
WOOD_FLOOR = np.array([94, 122, 142], "f4")  # Lab, as in the woods that go on in the south


def _masked_blur(image, mask, sigma):
    """Blur a colour image using only the pixels in the mask. Also returns how much mask was nearby."""
    weight = blur(mask.astype("f4"), sigma) + 1e-4
    return blur(image.astype("f4") * mask[..., None], sigma) / weight[..., None], weight


def _colour_photo():
    """Both 1960 photos seen from above, and masks of what photo 1 and either photo covers."""
    bounds = X_MIN, Y_MIN, X_MAX, Y_MAX, SCALE
    points = on_ground(*NEAR.grid())
    pictures, masks = [], []
    for photo in (1, 2):
        camera = load_camera(photo)
        pictures.append(rectify(load_photo(photo), camera, *bounds))
        pixels, _ = project(camera, points)
        masks.append(inside_frame(photo, pixels, 105, 1405, .055, .925).reshape(NEAR.shape))
    first, second = masks
    return np.where(first[..., None], *pictures), first, first | second


def _hidden_by_houses():
    """The ground that is hidden behind houses in the photos."""
    hidden = np.zeros(NEAR.shape, np.uint8)
    for house in read_json(INPUTS / "photo-houses.json"):
        corners = np.array(list(house_corners(house["box"]).values()))
        ground = house["box"][5]
        position = load_camera(house["photo"])[:3]
        # Draw the line from the camera through each corner on to the ground.
        reach = (ground - position[2]) / (corners[:, 2] - position[2])
        shadow = position + (corners - position) * reach[:, None]
        outline = np.c_[(shadow[:, 0] - X_MIN) * SCALE, (Y_MAX - shadow[:, 1]) * SCALE]
        cv2.fillConvexPoly(hidden, convex_hull(outline), 255)
    return hidden


def _ground_colour(photo_lab, covered):
    """Smooth ground colours from the photos; plain grass where the photos do not reach."""
    not_white = ~(photo_lab[..., 0] > 185)  # walls and blossom must not colour the ground
    earthy = (photo_lab[..., 1] < 131) & (photo_lab[..., 2] > 126) & (photo_lab[..., 0] > 60)
    visible = _hidden_by_houses() == 0
    near, near_weight = _masked_blur(photo_lab, covered & not_white & visible & (photo_lab[..., 0] > 70), 5)
    wide, wide_weight = _masked_blur(photo_lab, covered & not_white & earthy, 30)
    near_weight = np.clip(near_weight * 2, 0, 1)[..., None]
    wide_weight = np.clip(wide_weight * 2, 0, 1)[..., None]
    colour = (near * near_weight + wide * (1 - near_weight)) * wide_weight + DEFAULT_GRASS * (1 - wide_weight)
    lightness = np.dstack([photo_lab[..., 0]] * 3)
    bright, bright_weight = _masked_blur(
        lightness, covered & not_white & visible & (photo_lab[..., 0] > 85), 6)
    return colour, bright[..., 0], np.clip(bright_weight * 2, 0, 1)


def _combine(aerial, colour, photo_lightness, photo_weight):
    """Lightness from the aerial photo, a little adjusted to the colour photo, with the ground colours."""
    lightness = np.clip((aerial - 88) * 1.05 + 98, 45, 205)
    colour = colour.copy()
    # Light areas in the aerial photo are roads and yards; they get the colour of gravel.
    bare = blur(np.clip((aerial - 128) / 22, 0, 1).astype("f8"), 1.5)
    # Dry grass was as light in 1964. The colour photos show which places were green.
    green = blur(np.clip((GRASS_LIMIT - colour[..., 1]) / 2.4, 0, 1), 4) * photo_weight
    colour[..., 1] -= FADED * green  # the greens have faded more than the other colours
    bare = (bare * (1 - green))[..., None]
    colour[..., 1:] = colour[..., 1:] * (1 - bare * .75) + BARE_EARTH * bare * .75
    share = photo_weight * (.45 + .25 * green)
    lightness = lightness * (1 - share) + np.clip(photo_lightness, 70, 165) * share
    # In the colour photos even the bare soil of the gardens is darker than the roads, which are painted on later.
    lightness = np.minimum(lightness, 205 - 82 * photo_weight)
    return np.dstack([lightness, colour[..., 1:]])


def _open_ground(covered):
    """A soft mask of the places where the colour photo can be used directly."""
    mask = np.zeros(NEAR.shape, "f4")
    for polygon in (OPEN_CROSSROADS, OPEN_NORTH):
        cv2.fillPoly(mask, [NEAR.pixels(polygon)], 1)
    for x, y, radius in FIELD_TREES:
        cv2.circle(mask, NEAR.pixel((x, y)), radius * SCALE, 0, -1)
    mask *= covered
    return blur(cv2.erode(mask, np.ones((41, 41))), 5)[..., None]


def _photo_without_memorial(photo):
    """The memorial and its bushes stand up in the photo, so grass is painted over them."""
    mask = np.zeros(NEAR.shape, np.uint8)
    cv2.ellipse(mask, NEAR.pixel(MEMORIAL), (34, 26), 35, 0, 360, 255, -1)
    return cv2.cvtColor(cv2.inpaint(photo, mask, 5, cv2.INPAINT_TELEA), cv2.COLOR_BGR2LAB).astype("f4")


def _grade(lab):
    """The final look: a little lighter, stronger colours, and all greens pulled towards one grass green."""
    lab[..., 0] = lab[..., 0] * 1.1 + 2
    lab[..., 1:] = 128 + (lab[..., 1:] - 128) * 1.35
    greenness = np.clip((132.6 - blur(lab[..., 1], 4)) / 11, 0, 1.15)
    lab[..., 1] = 131 - 12 * greenness
    lab[..., 2] = 141 + np.clip(blur(lab[..., 2], 4) - 140, -3, 5)
    return lab


def _lay_wood_floor(lab):
    """Needles and old leaves where the wood stood until the houses came."""
    woods = blur(NEAR.draw_polygons(read_config("landscape")["woods1954"]).astype("f4") / 255, 8)[..., None]
    spots = noise(np.random.default_rng(1954), NEAR.shape, 12, 160)[..., None] * np.array([1, .1, .1], "f4")
    return lab * (1 - woods) + (WOOD_FLOOR + spots) * woods


def run():
    """Write work/ground-near-clean.jpg. The ``landscape`` step blends its edges and writes the final file."""
    aerial = ortho_1964(X_MIN, Y_MIN, X_MAX, Y_MAX, SCALE).astype("f4")
    photo, covered_by_first, covered = _colour_photo()
    photo_lab = cv2.cvtColor(photo, cv2.COLOR_BGR2LAB).astype("f4")
    colour, photo_lightness, photo_weight = _ground_colour(photo_lab, covered)
    texture = _combine(remove_objects(aerial), colour, photo_lightness, photo_weight)
    open_ground = _open_ground(covered_by_first)
    texture = texture * (1 - open_ground) + _photo_without_memorial(photo) * open_ground
    texture = _lay_wood_floor(_grade(texture)).astype("f4")
    texture = paint_roads(paint_vicarage_fields(texture, NEAR))
    paint_verges(texture, NEAR)
    image = cv2.cvtColor(np.clip(texture, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(WORK / "ground-near-clean.jpg", image, 86)
