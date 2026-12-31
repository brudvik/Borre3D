"""Trees and bushes of the near area: collected from the photos, and moved away from walls and houses.

A plant is [kind, x, y, height].
"""
import cv2
import numpy as np

from .files import read_config, read_json
from .paths import INPUTS, WORK
from .points import resolve_line
from .vicarage_ground import outside_open_fields

TREE_KINDS = ("birch", "spruce", "conifer", "lightBroadleaf")
# The footpath from the crossroads to the church gate, which must be clear.
CHURCH_PATH = [(24, -16), (38.2, -12.4), (44, -10.6), (64.5, -8.3)]
WOOD_SPACING = 6.2  # metres between the trees in a wood
EYDE_MAUSOLEUM = (163.4, -37.2)
CHURCHYARD_MIDDLE = np.array([80, -8])


def distance_to_line(x, y, line):
    """The shortest distance in metres from a point to a line."""
    shortest = 9e9
    for (x1, y1), (x2, y2) in zip(line[:-1], line[1:]):
        along = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1)**2 + (y2 - y1)**2)
        along = min(1, max(0, along))
        shortest = min(shortest, np.hypot(x - x1 - along * (x2 - x1), y - y1 - along * (y2 - y1)))
    return shortest


def _inside_house(x, y, margin, houses):
    """Whether a point is inside a special house or closer to it than ``margin``."""
    for house in houses:
        hx, hy, heading, length, width = house["box"][:5]
        cos, sin = np.cos(heading), np.sin(heading)
        dx, dy = x - hx, y - hy
        if abs(dx * cos + dy * sin) < length / 2 + margin and abs(-dx * sin + dy * cos) < width / 2 + margin:
            return True
    return False


def _move_into_churchyard(trees, wall):
    """Trees that ended up on the road just outside the churchyard wall belong inside it."""
    outline = np.array(wall, "f4")
    for tree in trees:
        x, y = tree[1:3]
        inside = cv2.pointPolygonTest(outline, (float(x), float(y)), False) > 0
        distance = distance_to_line(x, y, wall)
        if distance < 9 and not inside and x < 62 and -46 < y < 22:
            direction = np.array([CHURCHYARD_MIDDLE[0] - x, CHURCHYARD_MIDDLE[1] - y])
            direction /= np.linalg.norm(direction)
            moved = np.array((x, y)) + direction * (distance + 2.2)
            tree[1], tree[2] = [round(float(value), 1) for value in moved]


def _away_from(plants, point, distance):
    """The plants that are more than ``distance`` metres from a point."""
    return [plant for plant in plants if np.hypot(plant[1] - point[0], plant[2] - point[1]) > distance]


def _plant_woods():
    """Trees in the woods of 1954 that were felled for houses, in uneven rows."""
    rng = np.random.default_rng(1954)
    trees = []
    for outline in read_config("landscape")["woods1954"]:
        corners = np.array(outline, "f4")
        (west, south), (east, north) = corners.min(0), corners.max(0)
        for y in np.arange(south, north, WOOD_SPACING):
            for x in np.arange(west, east, WOOD_SPACING):
                x1, y1 = np.array((x, y)) + rng.uniform(-2.2, 2.2, 2)
                if cv2.pointPolygonTest(corners, (float(x1), float(y1)), True) > 1:
                    kind = ("spruce", "spruce", "broadleaf", "birch")[int(rng.integers(4))]
                    trees.append([kind, round(float(x1), 1), round(float(y1), 1), round(rng.uniform(10, 16), 1)])
    return trees


def _plant_garden(garden, trees, bushes):
    """The plants read off a photo one by one take the place of those found by the computer close to them."""
    pixels = dict(garden, pixels=[plant[1:3] for plant in garden["plants"]])
    planted = [[kind, x, y, height]
               for (kind, *_, height), (x, y) in zip(garden["plants"], resolve_line([pixels], decimals=1))]
    new_trees = [plant for plant in planted if plant[3] > 5.4 or plant[0] in TREE_KINDS]
    for plant in planted:
        trees = _away_from(trees, plant[1:3], 5 if plant in new_trees else 1.5)
        bushes = _away_from(bushes, plant[1:3], 2)
    return trees + new_trees, bushes + [plant for plant in planted if plant not in new_trees]


def _clear(plants, outlines):
    """The plants that are outside all the outlines."""
    outlines = [np.array(outline, "f4") for outline in outlines]
    return [plant for plant in plants
            if all(cv2.pointPolygonTest(outline, (float(plant[1]), float(plant[2])), False) < 0
                   for outline in outlines)]


def collect_plants(config):
    """Return the trees and the bushes of the near area."""
    from_photos = read_json(INPUTS / "vegetation-1960.json")
    from_aerial = read_json(WORK / "vegetation-1964.json")
    houses = read_json(WORK / "special-houses.json")
    wall = config["churchyardWall"]

    trees, bushes = from_photos["trees"], []
    for plant in from_photos["plants"]:
        (trees if plant[3] > 5.4 or plant[0] in TREE_KINDS else bushes).append(plant)
    trees += from_aerial["trees"]
    bushes += from_aerial["bushes"]

    trees = [t for t in trees if distance_to_line(t[1], t[2], CHURCH_PATH) > 1.9]
    bushes = [b for b in bushes if distance_to_line(b[1], b[2], CHURCH_PATH) > 1.2 + b[3] * .45]
    _move_into_churchyard(trees, wall)
    trees = [t for t in trees if distance_to_line(t[1], t[2], wall) > .9
             and not _inside_house(t[1], t[2], 1.2, houses)]
    bushes = [b for b in bushes if distance_to_line(b[1], b[2], wall) > .5 + b[3] * .35
              and not _inside_house(b[1], b[2], .4 + b[3] * .4, houses)]

    trees = _away_from(trees + config["vassbaannLindens"], EYDE_MAUSOLEUM, 7.5)
    bushes = _away_from(bushes, EYDE_MAUSOLEUM, 5.5)
    trees += config["treesFrom1959"] + config["treesFrom1964"] + _plant_woods()
    trees, bushes = [outside_open_fields(_clear(plants, config["clearedGardens"]), 1) for plants in (trees, bushes)]
    for garden in config["gardenPlants"]:
        trees, bushes = _plant_garden(garden, trees, bushes)
    churchyard = np.array(wall, "f4")
    trees = [t for t in trees if cv2.pointPolygonTest(churchyard, (float(t[1]), float(t[2])), False) < 0]
    trees += config["churchyardTrees"]
    bushes += [["bush", x, y, round(radius * 1.05, 1)] for x, y, radius in config["memorialBushes"]]
    return trees, bushes
