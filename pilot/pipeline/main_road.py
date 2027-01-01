"""The ground beside the railway from Eik to Steinsnes, before today's main road was dug there.

The laser heights are of today, where the road runs up to six metres below the land around it. In the photos from before
May 1964 there is a level field. This step fills the cutting in the tiles of ``data/scene.json`` that are there, and
touches nothing else. Run again, it changes nothing that can be seen. The outline is read off profiles across the line.
"""
import cv2
import numpy as np

from .files import pack_heights, read_config, read_json, unpack_heights, write_json
from .paths import DATA
from .raster import Canvas
from .terrain_lattice import even_out
from .west_terrain import level_yard, sample_raster

LEAST_CHANGE = .02  # metres; smaller changes are left out, so that the edges stay as they are


def _points(tile):
    """The x and y of every point in a tile."""
    return np.meshgrid(tile["x0"] + tile["d"] * np.arange(tile["nx"]), tile["y0"] - tile["d"] * np.arange(tile["ny"]))


def _raster(tiles, canvas):
    """The heights of the tiles with one point for each metre, and the mean where there is no tile."""
    x, y = canvas.grid()
    heights = np.full(canvas.shape, np.nan, "f4")
    for tile in tiles:
        columns, rows = ((x - tile["x0"]) / tile["d"]).astype("f4"), ((tile["y0"] - y) / tile["d"]).astype("f4")
        inside = (columns >= 0) & (columns <= tile["nx"] - 1) & (rows >= 0) & (rows <= tile["ny"] - 1)
        part = cv2.remap(unpack_heights(tile).astype("f4") / 100, columns, rows, cv2.INTER_LINEAR)
        heights[inside] = part[inside]
    return np.where(np.isnan(heights), np.nanmean(heights), heights).astype("f4")


def run():
    """Fill the cutting, and write the tiles back."""
    config = read_config("main-road")
    scene = read_json(DATA / "scene.json")
    west, south, east, north = config["area"]
    canvas = Canvas(west, north, 1, east - west, north - south)
    tiles = [tile for tile in scene["westTiles"] if tile["picture"] in config["tiles"] and not tile.get("fine")]
    before = _raster(tiles, canvas)
    after = before.copy()
    even_out(after, canvas, config["dugOutlines"])
    for yard in config["levelled"]:
        level_yard(after, yard, canvas)
    change = after - before
    for tile in tiles:
        x, y = _points(tile)
        known = (x >= west) & (x <= east - 2) & (y <= north) & (y >= south + 2)
        lift = np.where(known, sample_raster(change, x, y, canvas), 0)
        lift[np.abs(lift) < LEAST_CHANGE] = 0
        tile["h"] = pack_heights(unpack_heights(tile) / 100. + lift)
        print(f"{tile['picture']}: {np.count_nonzero(lift)} points, {lift.min():.1f} to {lift.max():.1f} m")
    write_json(DATA / "scene.json", scene)
