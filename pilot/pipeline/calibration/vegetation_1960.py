"""Places trees and bushes so they cover the same parts of the 1960 photos as the real ones did.

It starts from the trees that were placed by hand (``inputs/vegetation-seed.json``). Then it goes through the
ground from the camera and outwards, and puts a plant wherever the photo shows vegetation that no plant
covers yet. Roads and houses have been corrected since ``inputs/vegetation-1960.json`` was made, so a new run
gives a slightly different result.
"""
import cv2
import numpy as np

from . import output_folder
from .vegetation_mask import SHRINK, vegetation_mask
from ..camera import load_camera, project
from ..files import read_config, read_json, write_json
from ..houses import convex_hull, load_houses, roof_outline
from ..paths import INPUTS
from ..photos import PHOTO_SIZES
from ..raster import NEAR, blur
from ..roads import roads_mask
from ..terrain import ground_height

FOCAL_LENGTH = 19116  # pixels in the full scan
# How wide each kind of tree is compared to its height.
CROWN_WIDTH = dict(lightBroadleaf=1.02, broadleaf=.82, birch=.46, spruce=.44, conifer=.78, copperBeech=.86,
                   blossom=1.05, bush=1.25, whiteBush=1.2, fruit=1.1)
HEIGHTS = (15, 13, 11, 9, 7.5, 6, 4.8, 3.8, 3, 2.3, 1.7, 1.2)
MEMORIAL_PARK = [(-6, -55), (6, -39), (30, -36), (56, -41), (64, -50), (60, -68), (40, -100), (24, -106),
                 (0, -73)]
CHURCH = [(57, -19), (118, -19), (118, 12), (57, 12)]
# Yards that were open: x, y, radius.
OPEN_YARDS = ((-43, -3, 7), (-38, 5, 6), (-108, 22, 7), (-91, -151, 6), (-58, -7, 9), (-81, -163, 9),
              (-48, -8, 8), (-84, -150, 6), (-46, 72, 5))
USED_COLUMNS = {1: (110, 1395), 2: (125, 1385)}  # in a copy 1500 pixels wide


def blocked_ground(seed):
    """Where nothing can grow: roads, houses, the railway, greenhouses, the memorial park and yards."""
    blocked = (roads_mask(.6) > .3).astype(np.uint8)
    for house in load_houses():
        outline = NEAR.pixels(roof_outline(house["box"], margin=.5))
        cv2.fillConvexPoly(blocked, convex_hull(outline), 1)
    cv2.polylines(blocked, [NEAR.pixels(seed["railway"])], False, 1, 20)
    for start, end, width in seed["greenhouses"]:
        cv2.line(blocked, NEAR.pixel(start), NEAR.pixel(end), 1, int(width * 4 + 4))
    cv2.fillPoly(blocked, [NEAR.pixels(MEMORIAL_PARK)], 1)
    cv2.fillPoly(blocked, [NEAR.pixels(CHURCH)], 1)
    for car in seed["cars"]:
        cv2.circle(blocked, NEAR.pixel(car), 12, 1, -1)
    for x, y, radius in OPEN_YARDS:
        cv2.circle(blocked, NEAR.pixel((x, y)), radius * 4, 1, -1)
    return blocked


class PhotoCover:
    """Keeps track of which vegetation in one photo is still not covered by a plant."""

    def __init__(self, photo, blocked, rng):
        """Find the vegetation, without what is on blocked ground."""
        self.camera = load_camera(photo)
        self.blocked = blocked
        small, green, blossom, houses = vegetation_mask(photo)
        self.shape = green.shape
        self.lab = blur(cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype("f4"), 2)
        self.houses = houses > 0
        self.blossom = blossom & (self._blocked_in_photo(rng) == 0)
        self.uncovered = ((green | self.blossom) & ~self.houses).astype(np.uint8)
        self.zones = read_config("vegetation-zones")[str(photo)]
        self.zone_map = np.zeros(self.shape, np.uint8)
        for number, zone in enumerate(self.zones, 1):
            cv2.fillPoly(self.zone_map, [(np.array(zone["area"]) / SHRINK).astype(int)], number)

    def _blocked_in_photo(self, rng):
        """The blocked ground as seen in the photo."""
        rows, columns = np.nonzero(self.blocked)
        # The draw keeps the random numbers further on the same as in the original run.
        rng.permutation(len(rows))
        x, y = columns / 4 + NEAR.west, NEAR.north - rows / 4
        pixels, depth = project(self.camera, np.c_[x, y, ground_height(x, y)])
        pixels = (pixels / SHRINK).astype(int)
        height, width = self.shape
        inside = ((pixels[:, 0] >= 0) & (pixels[:, 0] < width) & (pixels[:, 1] >= 0)
                  & (pixels[:, 1] < height) & (depth > 0))
        mask = np.zeros(self.shape, np.uint8)
        mask[pixels[inside, 1], pixels[inside, 0]] = 1
        return cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))

    def is_free(self, x, y):
        """Whether a point is on open ground in the near area."""
        row, column = (NEAR.north - y) * 4, (x - NEAR.west) * 4
        inside = 0 <= row < NEAR.height and 0 <= column < NEAR.width
        return inside and self.blocked[int(row), int(column)] == 0

    def upright(self, x, y, height):
        """Foot and top of a plant in the photo, and pixels per metre there."""
        ground = ground_height(x, y)[0]
        pixels, depth = project(self.camera, np.array([[x, y, ground], [x, y, ground + height]]))
        return pixels / SHRINK, FOCAL_LENGTH / depth[0] / SHRINK

    def cover_plant(self, plant):
        """Mark what a plant hides in the photo as covered."""
        kind, x, y, height = plant
        (foot, top), unit = self.upright(x, y, height)
        if unit <= 0:
            return
        visible = foot[1] - top[1]
        centre = int((foot[0] + top[0]) / 2), int(foot[1] - visible * .55)
        axes = max(1, int(CROWN_WIDTH[kind] * height * unit * .46)), max(1, int(visible * .47))
        cv2.ellipse(self.uncovered, centre, axes, 0, 0, 360, 0, -1)

    def cover_hedge(self, line, height):
        """Mark what a hedge hides as covered."""
        points = np.concatenate([np.linspace(start, end, 40) for start, end in zip(line[:-1], line[1:])])
        for x, y in points:
            (foot, top), unit = self.upright(x, y, height)
            cv2.circle(self.uncovered, tuple(map(int, (foot + top) / 2)), int(1.0 * unit), 0, -1)

    def expected(self, x, y):
        """The tallest plant that is possible here, and the known kinds, from the zones drawn by hand."""
        (foot, _), unit = self.upright(x, y, 1.)
        row = int(foot[1] - 2.5 * unit)
        zone = 0
        if 0 <= row < self.shape[0]:
            zone = self.zone_map[row, int(np.clip(foot[0], 0, self.shape[1] - 1))]
        if -32 < x < 14 and -9 < y < 4:
            return 1.9, None  # the garden of the shop had only low bushes
        if zone:
            return self.zones[zone - 1]["maxHeight"], self.zones[zone - 1]["kinds"]
        return 4.6, None

    def fit_plant(self, x, y, limit, is_birch, rng):
        """The tallest plant that mostly covers uncovered vegetation: its height and window, or None."""
        rows, columns = self.shape
        for height in HEIGHTS:
            if height > limit * 1.05:
                continue
            height *= rng.uniform(.9, 1.08)
            (foot, top), unit = self.upright(x, y, height)
            visible = foot[1] - top[1]
            half_width = (.46 if is_birch else .9) * height * unit * .46 * .85
            y0, y1 = int(top[1] + visible * .08), int(foot[1] - visible * (.22 if height > 3 else .08))
            x0, x1 = int(foot[0] - half_width), int(foot[0] + half_width)
            if y0 < 0 or x0 < 0 or x1 >= columns or y1 >= rows or y1 - y0 < 3 or x1 - x0 < 3:
                continue
            window = np.s_[y0:y1, x0:x1]
            houses = self.houses[window]
            if 1 - houses.mean() < .45:
                continue
            if self.uncovered[window].sum() / (~houses).sum() > (.8 if height > 3 else .72):
                return height, window
        return None


def choose_kind(height, kinds, blossom_share, green_red, rng):
    """Pick the kind from the zone, the blossom, the colour and the height."""
    if blossom_share > .3:
        kind = "blossom" if height > 2.8 else "whiteBush"
    elif kinds:
        kind = kinds[int(rng.integers(len(kinds)))]
    elif green_red > 126.2 and height > 1.6:
        kind = "fruit"
    else:
        kind = "broadleaf" if height > 3.4 else "bush"
    if kind == "birch" and height < 5:
        kind = "bush" if height < 3.4 else "broadleaf"
    return "bush" if kind == "spruce" and height < 4 else kind


def add_plants(photo, cover, railway, rng):
    """Go through the ground, nearest first, and return the new plants."""
    x, y = np.meshgrid(np.arange(0, NEAR.width, 8) / 4 + NEAR.west,
                       NEAR.north - np.arange(0, NEAR.height, 8) / 4)
    points = np.c_[x.ravel(), y.ravel(), ground_height(x.ravel(), y.ravel())]
    pixels, depth = project(cover.camera, points)
    pixels = pixels / SHRINK
    left, right = [column * PHOTO_SIZES[photo][0] / 1500 / SHRINK for column in USED_COLUMNS[photo]]
    rows = cover.shape[0]
    plants = []
    for i in np.argsort(depth + rng.uniform(-1.5, 1.5, len(depth))):
        x, y = points[i, 0] + rng.uniform(-.9, .9), points[i, 1] + rng.uniform(-.9, .9)
        u, v = pixels[i]
        in_photo = left < u < right and rows * .05 < v < rows * .935
        if depth[i] < 20 or not in_photo or not cover.is_free(x, y):
            continue
        limit, kinds = cover.expected(x, y)
        found = cover.fit_plant(x, y, limit, bool(kinds) and kinds[0] == "birch", rng)
        if not found:
            continue
        height, window = found
        reach = min(height * .42, 2.2)
        if not all(cover.is_free(x + a * reach, y + b * reach)
                   for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            continue
        blossom = cover.blossom[window].mean()
        railway_y = np.interp(x, railway[:, 0], railway[:, 1])
        # A little white is often a path or a wall, and white beyond the railway is sky or fields.
        if blossom > .25 and (height <= 2.8 and blossom < .7 or y > railway_y - (26 if x > -140 else 9)):
            continue
        green_red = cover.lab[window].reshape(-1, 3).mean(0)[1]
        kind = choose_kind(height, kinds, blossom, green_red, rng)
        plant = [kind, round(float(x), 1), round(float(y), 1), round(float(height), 1)]
        plants.append(plant)
        cover.cover_plant(plant)
    return plants


def main():
    """Write vegetation-1960.json. The step ``buildings`` must have been run first."""
    seed = read_json(INPUTS / "vegetation-seed.json")
    rng = np.random.default_rng(5)
    trees, plants = seed["trees"], []
    conifers = [tree for tree in trees if tree[0] == "conifer" and tree[2] < 20 and tree[1] < -100]
    for number, tree in enumerate(conifers, 1):
        if number % 5 in (0, 2, 3):
            tree[0] = "broadleaf"  # the row was mixed
    blocked = blocked_ground(seed)
    railway = np.array(seed["railway"], float)
    for photo in (1, 2):
        cover = PhotoCover(photo, blocked, rng)
        for plant in trees + plants:
            cover.cover_plant(plant)
        for line, height, _ in seed["hedges"]:
            cover.cover_hedge(np.array(line), height)
        new = add_plants(photo, cover, railway, rng)
        plants += new
        print(f"photo {photo}: {len(new)} new plants")
    write_json(output_folder() / "vegetation-1960.json", dict(trees=trees, plants=plants))


if __name__ == "__main__":
    main()
