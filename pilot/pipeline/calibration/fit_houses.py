"""Measures the houses in the 1960 photos.

``config/photo-measurements.json`` holds the corners of each house as read off enlarged cut-outs. This tool
finds the box (see ``houses.py``) whose corners fall closest to them.
"""
import json
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy.optimize import least_squares

from . import output_folder
from ..camera import load_camera, pixel_to_ground, project
from ..files import read_config
from ..houses import house_corners
from ..terrain import ground_height

# Rough heights of ground, eave and ridge, only used to find a starting position.
TYPICAL_HEIGHT = {"G": 0, "E": 4.5, "R": 7.5, "C": 7.5}
LOWEST = [-900, -900, -9, 3, 2.5, 0, 1.6, 2]
HIGHEST = [900, 900, 9, 24, 16, 99, 9, 13]


def fit_house(house, crops):
    """Return the house with its box and its mean error in pixels."""
    crop = crops[house["crop"]]
    camera = load_camera(crop["photo"])
    names = list(house["marks"])
    pixels = np.array([[start + value / crop["scale"] for start, value in zip(crop["origin"], mark)]
                       for mark in house["marks"].values()])
    middle = np.mean([pixel_to_ground(camera, pixel, TYPICAL_HEIGHT[name[0]])[0, :2]
                      for name, pixel in zip(names, pixels)], 0)

    def pixel_errors(box):
        """How far the corners of a box are from the marks in the photo."""
        corners = house_corners(box)
        return project(camera, np.array([corners[name] for name in names]))[0] - pixels

    def errors(box):
        """Pixel errors, and a mild preference for the size on the map and for normal heights."""
        x, y, _, length, width, ground, eave, ridge = box
        return np.r_[(pixel_errors(box) / 6).ravel(),
                     (length - house["length"]) / 2.5, (width - house["width"]) / 1.5,
                     (ground - ground_height(x, y)[0] - .1) / .35, (eave - 4) / 2.5, (ridge - eave - 3) / 1.2]

    best = None
    for turn in (-20, 0, 20):
        for eave in (2.5, 5):
            start = [*middle, np.radians(float(house["heading"]) + turn), float(house["length"]),
                     float(house["width"]), ground_height(*middle)[0], eave, eave + 3]
            result = least_squares(errors, start, loss="soft_l1", x_scale=[3, 3, .2, 2, 2, 1, 1, 1],
                                   bounds=(LOWEST, HIGHEST))
            if best is None or result.cost < best.cost:
                best = result
    return dict(name=house["name"], photo=crop["photo"], shape=house["shape"], wall=house["wall"],
                roof=house["roof"], box=[round(float(value), 3) for value in best.x],
                error=round(float(np.abs(pixel_errors(best.x)).mean()), 1))


def main():
    """Fit every house and write photo-houses.json, one house on each line."""
    config = read_config("photo-measurements")
    with ThreadPoolExecutor(4) as pool:
        houses = list(pool.map(lambda house: fit_house(house, config["crops"]), config["houses"]))
    lines = ",\n".join(json.dumps(house, ensure_ascii=False) for house in houses)
    (output_folder() / "photo-houses.json").write_text(f"[\n{lines}\n]\n", encoding="utf8", newline="\n")
    print(f"{len(houses)} houses, mean error {np.mean([house['error'] for house in houses]):.1f} pixels")


if __name__ == "__main__":
    main()
