"""Reading and writing JSON, images and packed terrain grids."""
import base64
import json

import cv2
import numpy as np

from .paths import CONFIG


def read_json(path):
    """Return the contents of a UTF-8 JSON file."""
    return json.loads(path.read_text(encoding="utf8"))


def write_json(path, value):
    """Write compact UTF-8 JSON with the same line endings on every system."""
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    path.write_text(text, encoding="utf8", newline="\n")


def read_config(name):
    """Return one of the hand-made tables in ``pipeline/config``."""
    return read_json(CONFIG / f"{name}.json")


def read_image(path, mode=cv2.IMREAD_COLOR):
    """Read an image, and fail loudly where OpenCV would return None."""
    image = cv2.imread(str(path), mode)
    if image is None:
        raise FileNotFoundError(path)
    return image


def write_jpeg(path, image, quality):
    """Write a JPEG with the given quality; the values are clipped to 0-255 by the caller."""
    path.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(path), image, [cv2.IMWRITE_JPEG_QUALITY, quality])


def pack_heights(heights):
    """Pack heights in metres as base64 text: little-endian 16-bit centimetres."""
    return base64.b64encode((np.clip(heights, -300, 300) * 100).astype("<i2").tobytes()).decode()


def unpack_heights(grid):
    """Return the heights of a terrain grid from scene.json in centimetres, one row per y."""
    values = np.frombuffer(base64.b64decode(grid["h"]), "<i2")
    return values.reshape(grid["ny"], grid["nx"])


def terrain_grid(x0, y0, columns, rows, spacing, heights):
    """Describe a terrain grid whose first point (x0, y0) is the north-west corner."""
    return dict(x0=x0, y0=y0, nx=columns, ny=rows, d=spacing, h=pack_heights(heights))
