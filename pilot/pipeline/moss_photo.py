"""The aerial photos of Moss from 1960 and of Jeløya from 1955 (norgeibilder.no), put together and coloured."""
import cv2
import numpy as np

from .files import read_image
from .north_photo import MIDDLE, usable_part
from .paths import AERIAL_SCREENSHOTS
from .raster import Canvas, blur

FOLDER = AERIAL_SCREENSHOTS / "1960_moss-havn"

EAST_SHORE = Canvas(west=7700, north=7500, scale=.6, width=3720, height=3600)

# Red, green and blue of woods, fields, and streets and yards.
WOOD, FIELD, STREET = np.array([[46, 62, 40], [100, 112, 66], [104, 102, 84]], "f4")


def _grey_part(picture):
    """Outside the old photo the map viewer shows today's, which has colours."""
    values = picture.astype("f4")
    coloured = blur((values.max(-1) - values.min(-1) > 9).astype("f4"), 5) > .25
    return cv2.erode((~coloured).astype(np.uint8), np.ones((9, 9), np.uint8)).astype("f4")


def compose(canvas, photos):
    """One grey picture on the canvas, and where there is a photo. Each photo is drawn over the ones before."""
    image, known = np.full(canvas.shape, 110, "f4"), np.zeros(canvas.shape, "f4")
    size = canvas.width, canvas.height
    for name, (x, y, pixel) in photos.items():
        picture = read_image(FOLDER / f"{name}.jpg")
        weight = usable_part(picture.shape[:2]) * _grey_part(picture)
        west, north = x - MIDDLE[0] * pixel, y + MIDDLE[1] * pixel
        transform = np.array([[pixel, 0, west - canvas.west], [0, pixel, canvas.north - north]], "f4") * canvas.scale
        grey = cv2.cvtColor(picture, cv2.COLOR_BGR2GRAY).astype("f4")
        # the photo from 1955 is much darker
        land = grey[(weight > .9) & (grey > 34)]
        grey *= 118 / np.median(land)
        way = cv2.INTER_AREA if pixel * canvas.scale < 1 else cv2.INTER_CUBIC
        share = cv2.warpAffine(weight, transform, size)
        image = image * (1 - share) + cv2.warpAffine(grey, transform, size, flags=way) * share
        known = np.maximum(known, share)
    return np.clip(image, 0, 255), known


def colour_photo(photo, woods, known, is_close=False):
    """The photo with colours: woods, even fields, and streets and yards."""
    wide = 9 if is_close else 3.5
    mean = blur(photo, wide)
    grain = np.sqrt(np.maximum(blur(photo * photo, wide) - mean * mean, 0))
    even = np.clip((15 - grain) / 6, 0, 1) * (0 if is_close else 1)
    wooded = np.clip(np.maximum(blur(woods.astype("f4"), 1), (mean < 78) * .7), 0, 1)
    colour = STREET + (FIELD - STREET) * (even * .85)[..., None]
    colour = colour + (WOOD - colour) * wooded[..., None]
    light = np.clip(photo / np.maximum(blur(photo, 60), 60), .5, 1.5)
    colour = colour * (.45 + .55 * light)[..., None]
    return colour * known[..., None] + FIELD * (1 - known[..., None])
