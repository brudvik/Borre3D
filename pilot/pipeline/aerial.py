"""Overview screenshots of the aerial photos from 1954 and 1964 (norgeibilder.no), in local coordinates."""
import cv2
import numpy as np

from .files import read_image
from .paths import AERIAL_SCREENSHOTS

METRES_PER_PIXEL = 1.619133

# Rows and columns covered by the buttons and texts of the map viewer.
VIEWER_CONTROLS = [np.s_[:64, :366], np.s_[:160, :48], np.s_[:64, 1304:], np.s_[263:464, 1522:],
                   np.s_[680:, :118], np.s_[708:], np.s_[52:110, 638:928], np.s_[353:394, 768:808]]

# The local origin in the screenshot. Its middle, pixel (784, 363), is 100 m east and 10 m south of it.
ORIGIN_COLUMN = (242100 - 242200) / METRES_PER_PIXEL + 784
ORIGIN_ROW = 363 - 10 / METRES_PER_PIXEL


def overview(date, canvas):
    """The overview from a date ("1954-06-14" or "1964-05-18") drawn on a canvas.

    Also returns the raw picture of what is real photo (255) and what was filled in behind the controls (0).
    """
    image = read_image(AERIAL_SCREENSHOTS / f"skjermbilde_{date}_oversikt.jpg", cv2.IMREAD_GRAYSCALE)
    controls = np.zeros_like(image)
    for region in VIEWER_CONTROLS:
        controls[region] = 1
    image = cv2.inpaint(image, controls, 4, cv2.INPAINT_TELEA)
    pixel = METRES_PER_PIXEL * canvas.scale
    transform = np.array([[pixel, 0, (-canvas.west - ORIGIN_COLUMN * METRES_PER_PIXEL) * canvas.scale],
                          [0, pixel, (canvas.north - ORIGIN_ROW * METRES_PER_PIXEL) * canvas.scale]], "f4")
    size = canvas.width, canvas.height
    photo = cv2.warpAffine(image, transform, size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    real = cv2.warpAffine((1 - controls).astype(np.uint8) * 255, transform, size)
    return photo, real
