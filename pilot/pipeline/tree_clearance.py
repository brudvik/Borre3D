"""Moves trees that stand inside houses out past the nearest wall. The trees keep their number and order, since the
page draws its random numbers in that order."""

import math

from .files import read_json
from .paths import DATA

#: Metres from a wall to the nearest trunk.
CLEARANCE = 2.0

#: Metres from the edge of a street to a tree.
TO_TREE = .6

#: Lists of trees in scene.json.
TREE_LISTS = ("trees", "distantTrees", "parkTrees", "wideTrees", "westTrees")

#: Houses drawn by hand on the page: x, y, angle, length and width. The goods house and the station in Horten,
#: the storehouse of the vicarage, the toilets in Borreparken with room in front of the doors,
#: the hut in the field, the shed by the sea, the three houses of Granly skole, the farm at
#: Sandeveien 28 with the ramp of the barn, and Tonsåsen with its yard, where shadows were taken for trees.
DRAWN_HOUSES = [(1820, 3212, 1.195, 34, 12), (1758, 3188, 1.195, 22, 9.5), (280.6, 104.9, 1.08, 7, 7),
                (676.5, 254.3, 1.4, 15, 11),
                (436, 122, -0.455, 22, 20), (727.5, -288, 0.67, 12, 12),
                (353.6, 1673.4, -0.14, 21.4, 11.9), (346.3, 1713, 1.43, 30, 10.5), (332.2, 1726.3, -0.14, 21.4, 10.6),
                (-541.7, -31.4, -.03, 14, 11), (-558, -40.4, 1.517, 21, 10), (-553.2, -39.7, 0, 6, 6),
                (-535.2, -44.6, -.27, 6, 5), (-566, -106.7, -.62, 9.5, 7.8),
                (-549.4, -72, -.05, 7.4, 7.6),
                (-1209.5, -120, -1.45, 24, 19)]

#: Side of a square in the index of houses, in metres. No house is longer than two of them.
SQUARE = 60


def _push_out(x, y, house):
    """The point itself, or where it comes out when it stands in the house."""
    centre_x, centre_y, angle, length, width = house
    cos, sin = math.cos(angle), math.sin(angle)
    along = (x - centre_x) * cos + (y - centre_y) * sin
    across = -(x - centre_x) * sin + (y - centre_y) * cos
    if abs(along) >= length / 2 or abs(across) >= width / 2:
        return x, y
    if length / 2 - abs(along) < width / 2 - abs(across):
        along = math.copysign(length / 2 + CLEARANCE, along)
    else:
        across = math.copysign(width / 2 + CLEARANCE, across)
    return centre_x + along * cos - across * sin, centre_y + along * sin + across * cos


def _in_street(x, y, streets):
    """Whether a tree stands in one of the streets of Horten: their lines with the points close together."""
    for _, line, width, *_ in streets:
        for (ax, ay), (bx, by) in zip(line, line[1:]):
            long = (bx - ax) ** 2 + (by - ay) ** 2
            along = min(max(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long, 0), 1) if long else 0
            if math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay)) < width / 2 + TO_TREE:
                return True
    return False


def clear_houses(scene):
    """Changes the trees of the scene in place, and returns how many were moved. Those that end in a street go."""
    houses = [tuple(house[:5]) for house in scene["farHouses"]] + DRAWN_HOUSES
    houses += [tuple(house["box"][:5]) for house in read_json(DATA / "buildings.json")]
    squares = {}
    for house in houses:
        squares.setdefault((int(house[0] // SQUARE), int(house[1] // SQUARE)), []).append(house)
    moved = 0
    for name in TREE_LISTS:
        in_the_way = []
        for tree in scene[name]:
            first = 1 if isinstance(tree[0], str) else 0
            start = place = (tree[first], tree[first + 1])
            for _ in range(4):  # it may come out into the next house
                before = place
                column, row = int(place[0] // SQUARE), int(place[1] // SQUARE)
                for i in (-1, 0, 1):
                    for j in (-1, 0, 1):
                        for house in squares.get((column + i, row + j), []):
                            place = _push_out(*place, house)
                if place == before:
                    break
            if place != start:
                tree[first : first + 2] = [round(value, 1) for value in place]
                moved += 1
                if _in_street(*place, scene.get("hortenStreets", [])):
                    in_the_way.append(id(tree))
        scene[name] = [tree for tree in scene[name] if id(tree) not in in_the_way]
    return moved
