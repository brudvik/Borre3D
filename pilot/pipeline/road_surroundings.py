"""Keeps trees away from the main roads, and finds the roads that run where the detailed terrain ends."""
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, read_json
from .paths import DATA
from .west_terrain import dense

#: Lists of trees in scene.json that are found in aerial photos. Those in the village are placed one by one.
TREE_LISTS = ("distantTrees", "wideTrees", "westTrees")

#: Metres from the edge of the road to a trunk, and what the crown adds for each metre of the height of the tree.
VERGE, CROWN = 1.8, .2

#: Metres inside the border of the detailed terrain where the coarse terrain may show above it.
BORDER = 45


def _main_roads(scene):
    """The lines and widths of the main roads."""
    village, south, route = read_json(DATA / "roads.json"), read_config("south"), read_config("aasgaardstrand")
    roads = [(village["raveien"], 6.2), (village["sandeveien"], 5.7), (south["road"], south["roadWidth"]),
             (scene["northRoad"], read_config("north")["roadWidth"])]
    return roads + [(route[name], route[f"{name}Width"]) for name in ("raveien", "kjaerveien", "coastRoad")]


def clear_main_roads(scene):
    """Move trees whose crowns hang over a main road away from it, and return how many. They keep their order.

    A dark top in an aerial photo is the crown and its shadow, so the place of the trunk is only known roughly.
    """
    roads = [(dense(line)[0], width / 2) for line, width in _main_roads(scene)]
    points = np.vstack([line for line, _ in roads])
    halves = np.concatenate([np.full(len(line), half) for line, half in roads])
    lines, moved = cKDTree(points), 0
    for name in TREE_LISTS:
        for tree in scene[name]:
            first = 1 if isinstance(tree[0], str) else 0
            start = place = np.array(tree[first:first + 2], float)
            for _ in range(4):  # where the road bends, it may come nearer to another part of it
                away, nearest = lines.query(place)
                wanted = halves[nearest] + VERGE + CROWN * tree[first + 2]
                if away >= wanted - .05:
                    break
                outwards = (place - points[nearest]) / away if away > .3 else np.array([.7, .7])
                place = points[nearest] + outwards * wanted
            if place is not start:
                tree[first:first + 2] = [round(float(value), 1) for value in place]
                moved += 1
    return moved


def roads_at_borders():
    """The parts of the side roads and streets that lie near the border of a tile, as lines with whole metres."""
    south, route = read_config("south"), read_config("aasgaardstrand")
    tiles = np.array([tile["area"] for tile in south["tiles"] + route["tiles"]])
    parts = []
    for line in [road[0] for road in south["sideRoads"] + route["streets"]]:
        points = dense(line, 6.)[0]
        x, y = points[:, :1], points[:, 1:]
        west, south_edge, east, north = tiles.T
        deep = ((x > west + BORDER) & (x < east - BORDER) & (y > south_edge + BORDER) & (y < north - BORDER)).any(1)
        for part in np.split(np.arange(len(points)), np.nonzero(np.diff(deep.astype(int)))[0] + 1):
            if len(part) > 1 and not deep[part[0]]:
                parts.append(np.round(points[part]).astype(int).tolist())
    return parts
