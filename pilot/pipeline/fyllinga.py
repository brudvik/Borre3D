"""Step ``fyllinga``: the two sunken gun places of Fyllingbatteriet, as a fine tile in data/lystlunden-land.json.

The heights are today's (Kartverket), and the walls stand where the ground goes straight down. The step lays the tile on
what the step ``lystlunden`` wrote, and does not need its photos.
"""
import cv2
import numpy as np
from scipy.ndimage import map_coordinates

from .files import pack_heights, read_config, read_json, terrain_grid, unpack_heights, write_json
from .navy_ground import navy_height
from .paths import DATA

GRASS_REACH = 1.9  # metres around a point of the coarse tile
SPACING, STITCH = .625, 2.5  # metres between the points, and how wide the border is that joins the ground around


def _inside(outline, x, y):
    """Which points lie inside an outline."""
    corners = np.array(outline, "f4").reshape(-1, 1, 2)
    flat = [cv2.pointPolygonTest(corners, (float(a), float(b)), False) >= 0 for a, b in zip(x.flat, y.flat)]
    return np.reshape(flat, x.shape)


def dig(config, x, y, heights):
    """The ground with the two pits, the slope up to the command post, and the earth above the magazine."""
    for pit in config["pits"]:
        heights = np.where(_inside(pit["outline"], x, y), pit["level"], heights)
    for slope in config["slopes"]:
        (west, low), (east, high) = slope["from"], slope["to"]
        level = low + (high - low) * np.clip((x - west) / (east - west), 0, 1)
        heights = np.where(_inside(slope["outline"], x, y), level, heights)
    for earth in config["above"]:
        heights = np.where(_inside(earth["outline"], x, y), np.clip(heights, earth["least"], earth["most"]), heights)
    ring = config["round"]
    across, up = x - ring["at"][0], y - ring["at"][1]
    turn = np.degrees(np.arctan2(up, across)) % 360
    near, opening = np.hypot(across, up) < ring["radius"], (turn > ring["open"][0]) & (turn < ring["open"][1])
    return np.where(near, np.where(opening, np.minimum(heights, ring["level"]), ring["level"]), heights)


def sink_grass(config, whole, x, y, heights):
    """Lower the tile below the fine one to the foot of the walls. The grass stands on it, and would hang in the air."""
    west, south, east, north = config["area"]
    packed = unpack_heights(whole) / 100
    for row, column in np.ndindex(packed.shape):
        at = whole["x0"] + column * whole["d"], whole["y0"] - row * whole["d"]
        if not (west < at[0] < east and south < at[1] < north):
            continue
        level = heights[np.hypot(x - at[0], y - at[1]) < GRASS_REACH].min()
        floors = (np.hypot(at[0] - a, at[1] - b) < radius for a, b, radius in config["bare"])
        packed[row, column] = level - any(floors)
    return pack_heights(packed)


def run():
    """Write the fine tile."""
    config = read_config("fyllinga")
    file = DATA / "lystlunden-land.json"
    land = read_json(file)
    whole = next(tile for tile in land["tiles"] if tile["picture"] == config["picture"] and not tile.get("fine"))
    west, south, east, north = config["area"]
    x, y = np.meshgrid(np.arange(west, east + .01, SPACING), np.arange(north, south - .01, -SPACING))
    places = [(whole["y0"] - y) / whole["d"], (x - whole["x0"]) / whole["d"]]
    around = map_coordinates(unpack_heights(whole) / 100, places, order=1)
    border = np.minimum(np.minimum(x - west, east - x), np.minimum(y - south, north - y))
    share = np.clip(border / STITCH, 0, 1)
    heights = dig(config, x, y, navy_height(x, y)) * share + around * (1 - share)
    tile = dict(terrain_grid(float(west), float(north), x.shape[1], x.shape[0], SPACING, heights),
                picture=config["picture"], fine=True)
    whole["h"] = sink_grass(config, whole, x, y, heights)
    others = [old for old in land["tiles"] if not (old.get("fine") and old["picture"] == config["picture"])]
    write_json(file, dict(land, tiles=[tile, *others]))
