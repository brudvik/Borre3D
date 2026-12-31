"""Granly skole and the houses around it, as they stood in May 1960.

Everything was measured in Widerøe's colour photos 002589 and 002603, after their cameras had been fitted to the
aerial photo of 1964. The houses and trees of ``north`` come from the photo of 1964 and from today's map, so some
of them have to go: they were built, or grew up, after 1960. ``forecourts`` in the settings are yards and drives as the
aerial photo of 1964 shows them. The step ``north`` lays them in the road mask.
"""
import cv2
import numpy as np
from scipy.sparse import csr_matrix, identity
from scipy.sparse.linalg import spsolve

from .files import read_config
from .roads import ASPHALT, GRAVEL, Road


def granly_roads(streets):
    """The streets of ``north`` with the crossroad paved, and the gravel of the school yard and the road.

    Borreveien was widened from Tveiten to the school by July 1962 (Gjengangeren, 4 July 1961 and 9 July 1962).
    """
    config = read_config("granly")
    crossroad = config["crossroad"]
    roads = [Road("street", line, *((crossroad["width"], ASPHALT) if line[0] == crossroad["startsAt"]
                                    else (width, surface)))
             for line, width, surface in streets]
    roads.append(Road("widened", config["widened"]["line"], config["widened"]["width"], ASPHALT))
    grounds = [Road("granlyYard", line, width, GRAVEL) for line, width in config["yards"]]
    return roads + grounds + [Road("granlyShoulder", line, width, GRAVEL) for line, width in config["shoulders"]]


def stretch(heights, area):
    """Lay the ground inside a mask as evenly as a skin that is fastened along the edge."""
    rows, columns = np.nonzero(area)
    number = np.full(area.shape, -1)
    number[rows, columns] = np.arange(len(rows))
    known, entries = np.zeros(len(rows)), []
    for down, right in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        beside = number[rows + down, columns + right]
        inner = beside >= 0
        known += np.where(inner, 0, heights[rows + down, columns + right])
        entries.append(np.c_[np.nonzero(inner)[0], beside[inner]])
    pairs = np.vstack(entries)
    links = csr_matrix((np.ones(len(pairs)), (pairs[:, 0], pairs[:, 1])), shape=(len(rows),) * 2)
    heights[rows, columns] = spsolve((identity(len(rows)) * 4 - links).tocsc(), known)


def restore_ground(heights, canvas):
    """Take away in place what was dug and filled around the school after 1960."""
    for change in read_config("granly")["ground"]:
        area = canvas.polygon(change["area"]) > .5
        if "held" in change:
            held = canvas.polygon(change["held"]["area"]) > .5
            heights[held] = change["held"]["level"]
            area &= ~held
        stretch(heights, area)


def _inside(areas, x, y):
    """Whether a point lies in any of the polygons."""
    return any(cv2.pointPolygonTest(np.array(area, "f4"), (float(x), float(y)), False) >= 0 for area in areas)


def add_granly(scene):
    """Replace houses and trees around the school, and add the small things. It comes after ``north``."""
    config = read_config("granly")
    gone = {tuple(map(float, place)) for place in config["goneHouses"]}
    kept = [house for house in scene["farHouses"] if (float(house[0]), float(house[1])) not in gone]
    if len(scene["farHouses"]) - len(kept) != len(gone):
        raise ValueError("a house in goneHouses in granly.json does not stand in north.json")
    scene["farHouses"] = kept + config["houses"]
    scene["westTrees"] = [tree for tree in scene["westTrees"]
                          if not _inside(config["clearTrees"], tree[1], tree[2])] + config["trees"]
    scene["fences"] += config["fences"]
    scene["cars"] += config["cars"]
    first = len(scene["poles"])
    scene["poles"] += config["poles"]
    scene["wires"] = [[first + a, first + b] for a, b in config["wires"]]
    scene["granly"] = {name: config[name] for name in ("bushes", "greenhouses", "greenhouseChimney")}
