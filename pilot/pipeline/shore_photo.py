"""The sharp aerial photo of 1964 around Steinbrygga, without its houses and their shadows."""
import cv2
import numpy as np

from .files import read_image, read_json, write_json
from .paths import AERIAL_SCREENSHOTS, WORK
from .period import HOUSE_FILES, standing_houses
from .raster import blur, noise

PICTURE = AERIAL_SCREENSHOTS / "1964_vestfold/nib1964_steinbrygga_190_-810_780_-440.png"  # west, south, east, north
WEST, NORTH, PIXELS_PER_METRE = 190, -440, 4
PHOTO_DAY = "1964-05-18"
SHADOW = -.62, .78  # metres of shadow to the east and north for each metre of height
MARGIN = 1.6  # metres outside the walls
TONES = WORK / "shore-tones.json"


def _covered_ground(canvas):
    """Where houses, hotbeds and greenhouses hide the ground, from the files in data/borre."""
    outlines = []
    for house in standing_houses(HOUSE_FILES, PHOTO_DAY):
        garden = house.get("garden", {})
        boxes = [building["box"] for building in house["buildings"]]
        for (x1, y1), (x2, y2), width, *_ in garden.get("glasshouses", []):
            boxes.append([(x1 + x2) / 2, (y1 + y2) / 2, np.arctan2(y2 - y1, x2 - x1), np.hypot(x2 - x1, y2 - y1),
                          width, 2, 3])
        for x, y, angle, length, rows, *_ in garden.get("hotbeds", []):
            middle = (min(rows) + max(rows)) / 2
            boxes.append([x - np.sin(angle) * middle, y + np.cos(angle) * middle, angle, length,
                          max(rows) - min(rows) + 2, 0, 0])
        for x, y, angle, length, width, _, ridge in boxes:
            cos, sin = np.cos(angle), np.sin(angle)
            corners = [(x + cos * u - sin * v, y + sin * u + cos * v)
                       for u in (-length / 2 - MARGIN, length / 2 + MARGIN)
                       for v in (-width / 2 - MARGIN, width / 2 + MARGIN)]
            moved = [(a + SHADOW[0] * ridge, b + SHADOW[1] * ridge) for a, b in corners]
            hull = cv2.convexHull(np.array(corners + moved, "f4"))[:, 0]
            outlines.append(hull)
    return canvas.draw_polygons(outlines) > 127 if outlines else np.zeros(canvas.shape, bool)


def shore_photo(canvas):
    """The ground on a canvas, from 0 to 255, and how strongly the sharp photo is known there, from 0 to 1."""
    image = read_image(PICTURE, cv2.IMREAD_GRAYSCALE)
    scale = canvas.scale / PIXELS_PER_METRE
    small = cv2.resize(image.astype("f4"), None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    known = cv2.resize((image > 0).astype("f4"), small.shape[::-1], interpolation=cv2.INTER_AREA)
    transform = np.array([[1, 0, (WEST - canvas.west) * canvas.scale], [0, 1, (canvas.north - NORTH) * canvas.scale]],
                         "f4")
    size = canvas.width, canvas.height
    photo, known = [cv2.warpAffine(part, transform, size) for part in (small, known)]
    hidden = _covered_ground(canvas)
    visible = ((known > .98) & ~hidden).astype("f4")
    # a wide blur with a small weight fills the middle of large houses, where the narrow one is empty
    near, far = 4 * canvas.scale, 16 * canvas.scale
    average = ((blur(photo * visible, near) + .02 * blur(photo * visible, far))
               / (blur(visible, near) + .02 * blur(visible, far) + 1e-6))
    average += noise(np.random.default_rng(12), canvas.shape, 1.1, 9)
    soft = blur(hidden.astype("f4"), canvas.scale * .6)
    photo = photo * (1 - soft) + average * soft
    edge = cv2.distanceTransform((known > .98).astype(np.uint8), cv2.DIST_L2, 5) / canvas.scale
    return photo, np.clip(edge / 12, 0, 1)


def with_sharp_photo(photos, canvas):
    """Put the sharp photo into the overviews of the park, with the same tones as they have. Remembers the tones."""
    sharp, weight = shore_photo(canvas)
    inside = weight > .9
    finished, tones = [], []
    for photo in photos:
        photo = photo.astype("f4")
        contrast = float(np.std(photo[inside]) / np.std(sharp[inside]))
        shift = float(np.mean(photo[inside]) - np.mean(sharp[inside]) * contrast)
        tones.append([contrast, shift])
        finished.append(photo * (1 - weight) + (sharp * contrast + shift) * weight)
    write_json(TONES, tones)
    return finished


def in_park_tones(photo):
    """The sharp photo twice, as the two overviews would show the same ground."""
    return [photo * contrast + shift for contrast, shift in read_json(TONES)]
