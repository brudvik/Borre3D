"""The ground texture up to about a kilometre away, and the woods there."""
import cv2
import numpy as np

from . import area
from .aerial import overview
from .camera import load_camera, project
from .files import write_jpeg
from .paths import WORK
from .photos import load_photo, on_ground, rectify
from .raster import Canvas, blur
from .terrain import wide_height

FAR = Canvas(west=-1140, north=560, scale=1, width=2480, height=1140)
WOODLAND_TREES = 2000


def _tinted_aerial(aerial):
    """Colour the grey aerial photo: green grass, and light fields a little towards bare soil."""
    lightness = np.clip((aerial - 88) * 1.05 + 104, 40, 200)
    lab = np.dstack([lightness * 1.08, np.full_like(lightness, 121), np.full_like(lightness, 140)])
    soil = blur((aerial > 112).astype("f4"), 10)[..., None]
    lab[..., 1:] = lab[..., 1:] * (1 - soil * .5) + np.array([127, 138]) * soil * .5
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def _north_photo():
    """Photo 1 seen from above, and a soft mask of where it is used: the fields north of the railway."""
    camera = load_camera(1)
    picture = rectify(load_photo(1), camera, -880, -580, 880, 560, 1)
    picture = cv2.copyMakeBorder(picture, 0, 0, 260, 460, cv2.BORDER_CONSTANT)
    x, y = FAR.grid()
    pixels, depth = project(camera, on_ground(x, y))
    unit = 7835 / 1500
    seen = ((pixels[:, 0] > 110 * unit) & (pixels[:, 0] < 1400 * unit) & (pixels[:, 1] > 40 * unit)
            & (depth > 0)).reshape(FAR.shape)
    north_of_railway = y > .147 * x + 185
    return picture, blur((seen & north_of_railway).astype("f4"), 6)[..., None]


def _in_near_area(x, y):
    """Whether a point is in the near area or in the park, which get their trees elsewhere."""
    near = area.X_MIN + 4 < x < area.X_MAX - 4 and area.Y_MIN + 4 < y < area.Y_MAX - 4
    return near or (x > 330 and y < 325)


def _find_woodland(aerial):
    """Random trees where the aerial photo is mostly dark: [x, y, height]."""
    rng = np.random.default_rng(7)
    dark = cv2.blur((aerial < 82).astype("f4"), (15, 15))
    trees = []
    while len(trees) < WOODLAND_TREES:
        x, y = rng.uniform(-1130, 1100), rng.uniform(-570, 550)
        if _in_near_area(x, y):
            continue
        if dark[int(560 - y), int(x + 1140) - 1] > .33 and wide_height(x, y) > 1.2:
            trees.append([round(x), round(y), round(rng.uniform(9, 17))])
    return trees


def make_far_ground():
    """Write work/ground-far-clean.jpg and return the trees of the woods."""
    aerial = overview("1964-05-18", FAR)[0].astype("f4")
    picture, use_photo = _north_photo()
    image = _tinted_aerial(aerial) * (1 - use_photo) + np.clip(picture * 1.1 + 2, 0, 255) * use_photo
    write_jpeg(WORK / "ground-far-clean.jpg", np.rint(image).astype(np.uint8), 82)
    return _find_woodland(aerial)
