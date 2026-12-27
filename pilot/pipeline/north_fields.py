"""Step ``north-fields``: the fields north of the railway as the 1960 photos show them, seen from above.

The ``landscape`` step uses them to tell bare fields from green ones.
"""
import cv2
import numpy as np

from .camera import load_camera, project
from .paths import WORK
from .photos import inside_frame, load_photo, on_ground, rectify
from .raster import Canvas

FIELDS = Canvas(west=-1000, north=1400, scale=.5, width=850, height=605)


def field_paths(photo):
    """Where the picture from one photo, and the mask of what it covers, are kept."""
    return WORK / f"north-fields-{photo}.png", WORK / f"north-fields-{photo}-mask.png"


def run():
    """Write one picture and one mask for each of the two photos."""
    points = on_ground(*FIELDS.grid())
    south = FIELDS.north - FIELDS.height / FIELDS.scale
    east = FIELDS.west + FIELDS.width / FIELDS.scale
    for photo in (1, 2):
        camera = load_camera(photo)
        picture = rectify(load_photo(photo), camera, FIELDS.west, south, east, FIELDS.north, FIELDS.scale)
        pixels, _ = project(camera, points)
        covered = inside_frame(photo, pixels, 120, 1390, .065, .92).reshape(FIELDS.shape)
        picture_path, mask_path = field_paths(photo)
        cv2.imwrite(str(picture_path), picture)
        cv2.imwrite(str(mask_path), covered.astype(np.uint8) * 255)
