"""The centre lines of the two paved roads, for the cars that drive in the model."""
from .files import read_config, write_json
from .paths import DATA
from .roads import road_line

# Points closer than this to the one before them are left out: they give a kink in the car's path.
SHORTEST_STEP = 2.0


def _smooth_line(name):
    """The line of a road, rounded to decimetres, without points that lie on top of each other."""
    line = []
    for x, y in road_line(name):
        if not line or (x - line[-1][0]) ** 2 + (y - line[-1][1]) ** 2 > SHORTEST_STEP ** 2:
            line.append([round(float(x), 1), round(float(y), 1)])
    return line


def run():
    """Write data/roads.json."""
    west = read_config("west")
    onward = [point for point in west["road"] + west["stationRoad"][1:] if point[0] < -506]
    write_json(DATA / "roads.json", {"raveien": _smooth_line("mainRoad") + read_config("south")["road"][1:],
                                     "sandeveien": onward[::-1] + _smooth_line("westRoad")})
