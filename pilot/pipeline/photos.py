"""The 1960 colour photos and the 1964 aerial photo as pictures seen straight from above."""
import cv2
import numpy as np

from .camera import PHOTO_NUMBERS, project
from .files import read_image
from .paths import INPUTS, OBLIQUE_PHOTOS
from .terrain import ground_height

PHOTO_SIZES = {1: (7835, 5435), 2: (7626, 5663), 3: (7816, 5986)}

# The mosaic of the 1964 aerial photo: pixels per metre and its north-west corner.
ORTHO_SCALE = 5
ORTHO_WEST, ORTHO_NORTH = -480, 220


def load_photo(photo):
    """The full scan of photo 1 or 2."""
    return read_image(OBLIQUE_PHOTOS / f"19600719_Kirkebakken_00{PHOTO_NUMBERS[photo]}.jpg")


def on_ground(x_grid, y_grid):
    """Points on the terrain for grids of x and y, one row per point."""
    x, y = x_grid.ravel(), y_grid.ravel()
    return np.c_[x, y, ground_height(x, y)]


def rectify(image, camera, west, south, east, north, scale):
    """Redraw an oblique photo as a map with ``scale`` pixels per metre."""
    x_grid, y_grid = np.meshgrid(np.arange(west, east, 1 / scale), np.arange(north, south, -1 / scale))
    pixels, _ = project(camera, on_ground(x_grid, y_grid))
    map_x = pixels[:, 0].reshape(x_grid.shape).astype("f4")
    map_y = pixels[:, 1].reshape(x_grid.shape).astype("f4")
    return cv2.remap(image, map_x, map_y, cv2.INTER_AREA)


def inside_frame(photo, pixels, left, right, top, bottom):
    """Which pixels are inside the usable part of a scan (the edges have a frame and text).

    ``left`` and ``right`` count from the left in a copy 1500 pixels wide; ``top`` and ``bottom`` are
    fractions of the height.
    """
    width, height = PHOTO_SIZES[photo]
    unit = width / 1500
    return ((pixels[:, 0] > left * unit) & (pixels[:, 0] < right * unit)
            & (pixels[:, 1] > top * height) & (pixels[:, 1] < bottom * height))


def ortho_1964(west, south, east, north, scale):
    """A cut-out of the 1964 mosaic in shades of grey, with ``scale`` pixels per metre."""
    image = read_image(INPUTS / "ortho-1964.png")
    rows = slice(int((ORTHO_NORTH - north) * ORTHO_SCALE), int((ORTHO_NORTH - south) * ORTHO_SCALE))
    columns = slice(int((west - ORTHO_WEST) * ORTHO_SCALE), int((east - ORTHO_WEST) * ORTHO_SCALE))
    size = int((east - west) * scale), int((north - south) * scale)
    resized = cv2.resize(image[rows, columns], size, interpolation=cv2.INTER_CUBIC)
    return cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
