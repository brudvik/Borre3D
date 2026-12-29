"""Step ``vegetation``: trees and bushes outside the 1960 photos.

They are found as dark, uneven spots in the aerial photo from 18 May 1964.
"""
import cv2
import numpy as np

from .area import SCALE, X_MAX, X_MIN, Y_MAX, Y_MIN
from .camera import load_camera, project
from .files import read_config, write_json
from .houses import convex_hull, load_houses, roof_outline
from .paths import WORK
from .photos import inside_frame, on_ground, ortho_1964
from .raster import Canvas, blur
from .roads import roads_mask

HALF = Canvas(X_MIN, Y_MAX, SCALE / 2, (X_MAX - X_MIN) * SCALE // 2, (Y_MAX - Y_MIN) * SCALE // 2)

RAILWAY = [(-500, 68), (-360, 105), (-198, 136), (-36, 160), (60, 169), (137, 179), (214, 190.6),
           (276, 201.3), (345, 223)]

# West, south, east, north of places where dark spots are something else: buildings and the churchyard.
NOT_VEGETATION = [(-243, -283, -196, -236), (-440, -140, -385, -92), (-335, -208, -309, -178),
                  (-422, -250, -383, -214), (-372, -297, -342, -256), (-460, -330, -360, -255),
                  (40, -60, 160, 35)]

# Large trees that were identified by eye: kind, x, y, height.
KNOWN_TREES = [["conifer", -244, -291, 14], ["conifer", -302, -316, 18], ["conifer", -254, -308, 11],
               ["broadleaf", -133, -225, 12]]
MAX_PLANTS = 1500


def _mark_houses(blocked):
    """Block the houses and their shadows (the light came from the south-east)."""
    for house in load_houses():
        outline = roof_outline(house["box"], margin=1)
        shadow = outline + np.array([-1, 1]) * house["box"][7] * .95
        shapes = np.vstack([HALF.pixels(outline), HALF.pixels(shadow)])
        cv2.fillConvexPoly(blocked, convex_hull(shapes), 1)


def _blocked_area():
    """Where no plants are looked for: roads, houses, the railway and all the 1960 photos cover."""
    blocked = (cv2.resize(roads_mask(1.2), (HALF.width, HALF.height)) > .25).astype(np.uint8)
    _mark_houses(blocked)
    cv2.polylines(blocked, [HALF.pixels(RAILWAY)], False, 1, 14)
    for west, south, east, north in NOT_VEGETATION:
        cv2.rectangle(blocked, HALF.pixel((west, north)), HALF.pixel((east, south)), 1, -1)
    config = read_config("landscape")
    for outline in config["builtAfter1959"] + config["woods1954"]:
        blocked[HALF.polygon(outline) > .5] = 1  # gardens that were fields and woods in 1960
    points = on_ground(*HALF.grid())
    for photo in (1, 2):
        pixels, depth = project(load_camera(photo), points)
        seen = (depth > 0) & inside_frame(photo, pixels, 110, 1390, .055, .925) & (depth < 620)
        blocked |= seen.reshape(HALF.shape).astype(np.uint8)
    return blocked


def _dark_spots(image):
    """Uneven areas clearly darker than their surroundings."""
    smooth = blur(image, 1.6)
    small = np.clip(cv2.resize(image, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), 0, 255)
    surroundings = cv2.medianBlur(small.astype(np.uint8), 61)
    surroundings = cv2.resize(surroundings, (HALF.width, HALF.height)).astype("f4")
    deviation = np.sqrt(np.maximum(blur(image * image, 3) - blur(image, 3)**2, 0))
    spots = ((surroundings - smooth > 14) & (deviation > 6.5)).astype(np.uint8)
    spots = cv2.morphologyEx(spots, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return cv2.morphologyEx(spots, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))


def _choose_kind(height, rng):
    """Pick a plausible kind for a height. The photo does not show the species."""
    if height > 5.4:
        return ["broadleaf", "broadleaf", "conifer"][int(rng.integers(3))]
    if height > 1.9:
        return ["bush", "bush", "fruit", "blossom"][int(rng.integers(4))]
    return "bush"


def _fill_with_plants(spots):
    """Fill the spots with plants, the largest first, and return trees and bushes."""
    distance = cv2.distanceTransform(spots, cv2.DIST_L2, 5) / HALF.scale
    rng = np.random.default_rng(9)
    trees, bushes = [list(tree) for tree in KNOWN_TREES], []
    while len(trees) + len(bushes) < MAX_PLANTS:
        row, column = divmod(int(distance.argmax()), HALF.width)
        radius = float(distance[row, column])
        if radius < .7:
            break
        x = column / HALF.scale + HALF.west
        y = HALF.north - row / HALF.scale
        height = min(12, radius * 2.7 * rng.uniform(.9, 1.15) + .5)
        # The spot includes the shadow, so the plant stands a little to the south-east of its middle.
        plant = [_choose_kind(height, rng), round(x + 1, 1), round(y - 1, 1), round(height, 1)]
        (trees if height > 5.4 else bushes).append(plant)
        cv2.circle(distance, (column, row), max(2, int(radius * 1.45 * HALF.scale)), 0, -1)
    return trees, bushes


def run():
    """Write work/vegetation-1964.json."""
    image = ortho_1964(X_MIN, Y_MIN, X_MAX, Y_MAX, SCALE)
    image = cv2.resize(image, (HALF.width, HALF.height), interpolation=cv2.INTER_AREA).astype("f4")
    spots = _dark_spots(image)
    spots[_blocked_area() > 0] = 0
    for _, x, y, height in KNOWN_TREES:
        cv2.circle(spots, HALF.pixel((x, y)), int(height * .55 * HALF.scale), 0, -1)
    trees, bushes = _fill_with_plants(spots)
    write_json(WORK / "vegetation-1964.json", dict(trees=trees, bushes=bushes))
    print(f"{len(trees)} trees and {len(bushes)} bushes")
