"""Blends the coloured landscape into the four ground textures and writes the finished files."""
import cv2
import numpy as np

from .area import SCALE, X_MIN, Y_MAX
from .files import read_image, write_jpeg
from .landscape_colour import crop_transform
from .park_terrain import PARK
from .paths import DATA, WORK

EDGE_WIDTH = 45  # metres


def smooth_step(value):
    """An S-curve from 0 to 1, so a blend has no visible start or end."""
    return value * value * (3 - 2 * value)


def distance_to_border(rows, columns):
    """How many cells every cell in a grid is from the nearest border."""
    row, column = np.arange(rows)[:, None], np.arange(columns)[None, :]
    return np.minimum(np.minimum(row, rows - 1 - row), np.minimum(column, columns - 1 - column))


def _read_lab(name):
    """One of the clean textures as Lab."""
    return cv2.cvtColor(read_image(WORK / f"{name}-clean.jpg"), cv2.COLOR_BGR2LAB).astype("f4")


def _write_lab(name, lab, quality):
    """Write a finished texture."""
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"{name}.jpg", image, quality)


def _cut(colours, weight, west, north, size, metres_per_pixel):
    """The part of the landscape that a texture covers, and how strongly the landscape is known there."""
    transform = crop_transform(west, north, metres_per_pixel)
    method = cv2.INTER_AREA if metres_per_pixel > 1.6 else cv2.INTER_CUBIC
    part = cv2.warpAffine(colours.astype("f4"), transform, size, flags=method)
    return part, cv2.warpAffine(weight, transform, size)[..., None]


def _blend_border(name, colours, weight, west, north, metres_per_pixel):
    """Let the outer part of a detailed texture fade into the landscape around it."""
    texture = _read_lab(name)
    rows, columns = texture.shape[:2]
    around, _ = _cut(colours, weight, west, north, (columns, rows), metres_per_pixel)
    distance = distance_to_border(rows, columns) * metres_per_pixel
    if name == "ground-park":  # the ground goes on in the same colours south of the park, in shore.py
        distance[-int(EDGE_WIDTH / metres_per_pixel):] = EDGE_WIDTH
    border = smooth_step(np.clip(1 - distance / EDGE_WIDTH, 0, 1))[..., None].astype("f4")
    _write_lab(name, texture * (1 - border) + around * border, 84)


def _cover(name, colours, weight, grid, cell_pixels, quality):
    """Replace a coarse texture with the landscape wherever the landscape is known."""
    size = (grid["nx"] - 1) * cell_pixels, (grid["ny"] - 1) * cell_pixels
    image = read_image(WORK / f"{name}-clean.jpg")
    # The wide texture is enlarged four times, so that one is smoothed as well.
    method = cv2.INTER_CUBIC if name == "ground-wide" else cv2.INTER_LINEAR
    texture = cv2.cvtColor(cv2.resize(image, size, interpolation=method), cv2.COLOR_BGR2LAB).astype("f4")
    part, known = _cut(colours, weight, grid["x0"], grid["y0"], size, grid["d"] / cell_pixels)
    _write_lab(name, texture * (1 - known) + part * known, quality)


def write_textures(colours, weight, scene):
    """Write the four ground textures to the data folder."""
    _blend_border("ground-near", colours, weight, X_MIN, Y_MAX, 1 / SCALE)
    _blend_border("ground-park", colours, weight, PARK.west, PARK.north, 1 / PARK.scale)
    _cover("ground-wide", colours, weight, scene["wideTerrain"], 12, 80)
    _cover("ground-far", colours, weight, scene["farTerrain"], 20, 82)
