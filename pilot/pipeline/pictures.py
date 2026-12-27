"""Step ``pictures``: pictures that are used directly in the model.

* the Start memorial: its front and side, straightened from two close-ups
* the church windows, which were prepared by hand
* the photo from 1960 that the reader can compare the model with
"""
import shutil

import cv2
import numpy as np

from .camera import load_camera
from .files import read_image, write_jpeg
from .paths import DATA, FACEBOOK_PHOTOS, INPUTS
from .photos import PHOTO_SIZES, load_photo

# The part of photo 1 that is shown: its middle and half size, in a copy 1500 pixels wide.
COMPARISON_CENTRE = 754, 508
COMPARISON_HALF_SIZE = 655, 485

MEMORIAL_HEIGHT = 1904


def _straighten(name, corners, width):
    """Turn a leaning rectangle in a photo into an upright one; corners clockwise from the upper left."""
    target = [[0, 0], [width, 0], [width, MEMORIAL_HEIGHT], [0, MEMORIAL_HEIGHT]]
    transform = cv2.getPerspectiveTransform(np.float32(corners), np.float32(target))
    return cv2.warpPerspective(read_image(FACEBOOK_PHOTOS / name), transform, (width, MEMORIAL_HEIGHT),
                               flags=cv2.INTER_AREA)


def _start_memorial():
    """Front and side next to each other, with the side matched to the colours of the front."""
    front = _straighten("fb_borre_150.jpg", [(368, 58), (759, 54), (822, 1922), (420, 1926)], 448)
    side = _straighten("fb_borre_149.jpg", [(1006, 172), (1069, 166), (1067, 806), (1010, 813)], 160)
    side_lab = cv2.cvtColor(side, cv2.COLOR_BGR2LAB).astype("f4")
    front_lab = cv2.cvtColor(front, cv2.COLOR_BGR2LAB).astype("f4")
    for i in range(3):
        channel, wanted = side_lab[..., i], front_lab[..., i]
        contrast = 1 if i else min(1.3, wanted.std() / channel.std())
        side_lab[..., i] = (channel - channel.mean()) * contrast + wanted.mean()
    side = cv2.cvtColor(np.clip(side_lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    side = cv2.resize(side, (320, MEMORIAL_HEIGHT), interpolation=cv2.INTER_AREA)
    return np.clip(255 * (np.hstack([front, side]) / 255.)**.72, 0, 255).astype(np.uint8)


def comparison_crop():
    """Left, right, top and bottom in full pixels of the part of photo 1 that is shown."""
    unit = PHOTO_SIZES[1][0] / 1500
    (x, y), (half_width, half_height) = COMPARISON_CENTRE, COMPARISON_HALF_SIZE
    return (int((x - half_width) * unit), int((x + half_width) * unit),
            int((y - half_height) * unit), int((y + half_height) * unit))


def comparison_camera():
    """The camera of the comparison photo, in the form the web page uses."""
    camera = load_camera(1)
    left, right, top, bottom = comparison_crop()
    return dict(p=[float(value) for value in camera[:3]], yaw=float(camera[3]), pitch=float(camera[4]),
                roll=float(camera[5]), f=float(camera[6]), w=right - left, h=bottom - top)


def _comparison_photo():
    """The shown part of photo 1, 2000 pixels wide and slightly brightened."""
    left, right, top, bottom = comparison_crop()
    size = 2000, int(2000 * (bottom - top) / (right - left))
    image = cv2.resize(load_photo(1)[top:bottom, left:right], size, interpolation=cv2.INTER_AREA)
    return np.clip((image / 255.)**.88 * 262 - 2, 0, 255).astype(np.uint8)


def run():
    """Write start-memorial.jpg, church-glass.jpg and photo-1960.jpg."""
    write_jpeg(DATA / "start-memorial.jpg", _start_memorial(), 86)
    shutil.copy(INPUTS / "church-glass.jpg", DATA / "church-glass.jpg")
    write_jpeg(DATA / "photo-1960.jpg", _comparison_photo(), 84)
