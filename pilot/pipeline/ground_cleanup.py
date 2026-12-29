"""Removes houses, cars and shadows from the 1964 aerial photo, so only the ground is left."""
import cv2
import numpy as np

from .files import read_config
from .houses import convex_hull, load_houses, roof_outline
from .raster import NEAR, blur, noise

# Opposite corners (x, y, x, y) of buildings in the aerial photo that need more than their own outline: the
# church, the rectory, and newer houses and sheds that are not in the model.
OTHER_BUILDINGS = [
    (-450, -150, -363, -92), (-335, -208, -309, -178), (-422, -250, -383, -214), (-372, -297, -342, -256),
    (-460, -330, -360, -255), (-415, -160, -386, -144), (-395, -222, -374, -210), (64, -17, 113, 10),
    (127, 18, 155, 36), (-46, 28, -31, 49), (-52, 60, -24, 125), (-42, 5, -27, 28), (-33, -39, -24, -20),
    (-128, -109, -103, -128), (-180, -58, -160, -42), (-163, -94, -146, -70), (18, 28, 46, 50),
    (-4, 28, 22, 37), (-196, 55, -176, 75), (-263, 18, -250, 38), (156, -44, 170, -30)]


def _building_mask():
    """The houses with their shadows, and the other buildings."""
    mask = np.zeros(NEAR.shape, np.uint8)
    for house in load_houses():
        x, y = roof_outline(house["box"]).T
        corners = np.c_[(x - NEAR.west) * NEAR.scale, (NEAR.north - y) * NEAR.scale]
        shadow = np.array([-5.5, -5.5]) * NEAR.scale * house["box"][7] / 7
        cv2.fillConvexPoly(mask, convex_hull(np.vstack([corners, corners + shadow])), 255)
    mask = cv2.dilate(mask, np.ones((13, 13), np.uint8))
    for x1, y1, x2, y2 in OTHER_BUILDINGS:
        north_west = NEAR.pixel((min(x1, x2), max(y1, y2)))
        south_east = NEAR.pixel((max(x1, x2), min(y1, y2)))
        cv2.rectangle(mask, north_west, south_east, 255, -1)
    return mask


def _add_small_objects(mask, image):
    """Add small, compact spots much lighter or darker than their surroundings, such as cars and sheds."""
    small = cv2.resize(image, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    typical = cv2.medianBlur(np.clip(small, 0, 255).astype(np.uint8), 41).astype("f4")
    for differs, smallest, largest in ((small - typical > 20, 14, 320), (typical - small > 24, 10, 320)):
        spots = cv2.morphologyEx(differs.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        count, labels, stats, _ = cv2.connectedComponentsWithStats(spots)
        chosen = []
        for label in range(1, count):
            _, _, width, height, size = stats[label]
            if smallest < size < largest and max(width, height) < 26 and size > .3 * width * height:
                chosen.append(label)
        objects = cv2.resize(np.isin(labels, chosen).astype(np.uint8), (NEAR.width, NEAR.height),
                             interpolation=cv2.INTER_NEAREST)
        mask[cv2.dilate(objects, np.ones((9, 9), np.uint8)) > 0] = 255


def fill_building_sites(image, canvas):
    """Turn the building sites of the 1964 photo back into the fields of the photos from June 1959."""
    rng = np.random.default_rng(1959)
    for outline in read_config("landscape")["builtAfter1959"]:
        inside = canvas.polygon(outline)
        darkest, lightest = np.percentile(image[inside > .5], (30, 60))
        field = blur(np.clip(image, darkest, lightest).astype("f4"), 15 * canvas.scale)
        weight = blur(inside.astype("f4"), 3 * canvas.scale)
        image = image * (1 - weight) + (field + noise(rng, canvas.shape, 1.1, 6)) * weight
    return image


def remove_objects(image):
    """Fill everything that is not ground with the soft average of the ground around it, plus grain."""
    image = fill_building_sites(image, NEAR)
    mask = _building_mask()
    _add_small_objects(mask, image)
    ground = mask == 0
    visible = ground.astype("f4")
    # A wide blur with a small weight fills the middle of large areas, where the narrow one is empty.
    average = ((blur(image * ground, 14) + .02 * blur(image * ground, 60))
               / (blur(visible, 14) + .02 * blur(visible, 60) + 1e-6))
    grain = noise(np.random.default_rng(3), NEAR.shape, 1.1, 14)
    soft_mask = blur((mask > 0).astype("f4"), 3)
    return image * (1 - soft_mask) + (average + grain) * soft_mask
