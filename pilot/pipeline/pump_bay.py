"""Step ``pump-bay``: the bay of Borrevannet by the waterworks of Horten.

The outline of the lake in data/scene.json cut straight across the bay, so that the water ended forty metres from
the land. The shore in config/borrevannet.json was traced in the aerial photo of 18 May 1964 (norgeibilder.no) as
far as that goes, and from there in the laser data of today (Kartverket). The step gives the lake this shore, digs
the bottom of the bay and fills up the quay in data/borrevannet-land.json, and takes away the trees that would stand
in it.
"""
import cv2
import numpy as np

from .files import pack_heights, read_config, read_json, unpack_heights, write_json
from .paths import DATA
from .raster import Canvas


def _dig(tile, lake, level, quay):
    """Lower the ground under the lake in one tile, as the step ``nykirke`` does, and fill up behind the quay."""
    width, height = (int((tile[count] - 1) * tile["d"]) + 1 for count in ("nx", "ny"))
    canvas = Canvas(west=tile["x0"], north=tile["y0"], scale=1, width=width, height=height)
    wet = canvas.draw_polygons([lake]) > 127
    from_shore = cv2.distanceTransform(wet.astype(np.uint8), cv2.DIST_L2, 5)
    rows, columns = (np.round(np.arange(tile[n]) * tile["d"]).astype(int) for n in ("ny", "nx"))
    at = np.ix_(rows, columns)
    heights = unpack_heights(tile) / 100
    floor = level - .15 - np.minimum(from_shore[at] * .08, 3.8)
    heights = np.where(wet[at], np.minimum(heights, floor), heights)
    filled = canvas.draw_polygons([quay["outline"]]) > 127
    tile["h"] = pack_heights(np.where(filled[at], np.maximum(heights, quay["level"]), heights))


def _in_water(lake, x, y):
    """Tell whether a point lies in the lake."""
    return cv2.pointPolygonTest(np.array(lake, "f4"), (float(x), float(y)), False) > 0


def run():
    """Move the shore, and dig the bay."""
    config = read_config("borrevannet")
    scene = read_json(DATA / "scene.json")
    lake, (first, last) = scene["water"]["lake"], config["lakeShoreBetween"]
    if first in lake:
        scene["water"]["lake"] = lake = lake[:lake.index(first)] + config["lakeShore"] + lake[lake.index(last) + 1:]
        write_json(DATA / "scene.json", scene)
    land = read_json(DATA / "borrevannet-land.json")
    bay = next(tile for tile in land["tiles"] if tile["picture"] == "borrevannet3")
    _dig(bay, lake, scene["water"]["level"], config["quay"])
    dry = [tree for tree in land["trees"] if not _in_water(lake, *tree[1:3])]
    print(f"{len(land['trees']) - len(dry)} trees taken out of the bay")
    land["trees"] = dry
    write_json(DATA / "borrevannet-land.json", land)
