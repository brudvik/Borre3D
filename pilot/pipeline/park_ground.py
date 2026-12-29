"""The ground texture of Borreparken: the aerial photos from 1954 and 1964 together, in colour."""
import cv2
import numpy as np

from .files import write_jpeg
from .park_terrain import PARK
from .paths import WORK
from .raster import blur, noise
from .verge_ground import paint_verges
from .vicarage_ground import paint_vicarage_fields


def _blend(lab, mask, lightness, green_red, blue_yellow):
    """Cover the texture with a colour where the mask is 1. The texture is changed in place."""
    mask = mask[..., None]
    ones = np.ones(mask.shape[:2], "f4")
    lab[:] = lab * (1 - mask) + np.dstack([lightness * ones, green_red * ones, blue_yellow * ones]) * mask


def open_land(photo_1954, photo_1964, forest):
    """Grass with the details of the photos; light fields get a warmer colour."""
    lightness = photo_1954.astype("f4") * .5 + photo_1964.astype("f4") * .5
    lightness = np.clip((blur(lightness, 1.5) - 88) * 1.05 + 100, 60, 190)
    # The photos are from May and June, when much of the soil was bare. In the summer the fields were green.
    lightness = np.minimum(lightness, 112 + (lightness - 112) * .6)
    lab = np.dstack([lightness * .94, np.full_like(lightness, 117.), np.full_like(lightness, 145.)])
    fields = blur((photo_1954 > 123).astype("f4"), 8) * (1 - forest)
    lab[..., 1] += fields * 2
    lab[..., 0] += fields * 4
    return lab


def _add_forest_floor(lab, photo_1954, forest, grain, patches):
    """The floor of the forest: brown under dense trees, greener in the glades."""
    weight = blur(forest, 2)
    light = np.clip((blur(photo_1954.astype("f4"), 6) - 78) / 26, 0, 1)
    floor = 101 + 30 * light + grain + patches * .8
    lab[..., 0] = lab[..., 0] * (1 - weight) + floor * weight
    lab[..., 1] = lab[..., 1] * (1 - weight) + (122.5 - 5 * light) * weight
    lab[..., 2] = lab[..., 2] * (1 - weight) + 141 * weight


def add_beach(lab, canvas, heights, pier, grain, patches):
    """Sand and stones close to sea level, darker where it is wet."""
    x, y = canvas.grid()
    beach = np.clip(1 - np.abs(heights - .9) / .75, 0, 1) * ((x > 480) | (y < -600) & (x > 340)) * (y < -190)
    beach = blur(np.maximum(beach, (heights < .3) * 1.), 1.5) * (pier < .5)
    wetness = np.clip((.9 - heights) / .7, 0, 1)
    _blend(lab, beach * .92, 150 + grain * 1.6 + patches * .4 - 28 * wetness, 130.5, 141)


def _add_roads(lab, road_depth, paths, pier, grain):
    """Roads with a dark verge, paths of trodden earth, and the stone of the pier.

    The page draws gravel on the roads, but trodden earth where this picture is brown.
    """
    verge = np.clip((road_depth + .55) / .5, 0, 1)
    _blend(lab, blur(verge, 1.2) * .8, 92 + grain, 131, 138)
    _blend(lab, np.clip(road_depth / .5, 0, 1), 146 + grain, 130, 136)
    _blend(lab, blur(paths, 1), 92 + grain, 134, 148)
    _blend(lab, pier, 150 + grain * 1.5, 128.5, 131)


def _darken_hollows(image, hollows, road_depth):
    """Damp, dark ground with moss and leaves in the ditches around the burial mounds."""
    dark = np.clip((hollows - .06) / .5, 0, 1) * (road_depth < 0)
    image *= 1 - blur(dark, 1.5)[..., None] * np.array([.40, .32, .38], "f4")  # blue, green and red


def make_park_ground(photos, heights, forest, road_depth, paths, pier, trees, hollows, rng):
    """Write work/ground-park-clean.jpg. The ``landscape`` step blends its edges."""
    photo_1954, photo_1964 = photos
    grain = noise(rng, PARK.shape, 1, 9)
    patches = noise(rng, PARK.shape, 12, 90)
    lab = open_land(photo_1954, photo_1964, forest)
    _add_forest_floor(lab, photo_1954, forest, grain, patches)
    paint_vicarage_fields(lab, PARK, blur(forest.astype("f4"), 2))
    add_beach(lab, PARK, heights, pier, grain, patches)
    _add_roads(lab, road_depth, paths, pier, grain)
    paint_verges(lab)
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype("f4")
    # A soft shadow under every tree.
    shadow = np.zeros(PARK.shape, "f4")
    for _, x, y, height in trees:
        cv2.circle(shadow, PARK.pixel((x, y)), int(height * .23 * PARK.scale), 1, -1)
    image *= (1 - .24 * blur(shadow, 2.5))[..., None]
    _darken_hollows(image, hollows, road_depth)
    write_jpeg(WORK / "ground-park-clean.jpg", np.clip(image, 0, 255).astype(np.uint8), 84)
