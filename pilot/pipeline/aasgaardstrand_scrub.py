"""The scrub and the small woods in Åsgårdstrand, for data/scrub.json.

The aerial photo of 1960 was taken before the leaves came out, and the search in aasgaardstrand_town_trees.py finds
only the trees that are dark in it. The colour photos of Widerøe from the summers of 1960 and 1963 show the slopes
covered in leaves. The outlines of what was overgrown are in config/aasgaardstrand.json (``scrub``), from those
photos. Inside them, the gaps between the trees that were found one by one are filled here, first where the aerial
photo is darkest. So the extent is known, but the place of each of these trees is assumed.
"""
import numpy as np
from scipy.spatial import cKDTree

from .aasgaardstrand_photo import ROUTE, route_photo
from .aasgaardstrand_town_trees import _corners, _town_files
from .files import read_config, read_json, write_json
from .paths import DATA
from .raster import blur
from .west_terrain import dense

STEP = .8  # metres between the places that are tried
SMALL = 4.5  # lower than this, it is a bush without a trunk
BIRCHES = .16


def _known(files, scene):
    """The trees that the model shows already. Those of our time are left out where a house file clears them."""
    planted = [tree[1:4] for file in files for name in ("trees", "bushes")
               for tree in (file.get("garden") or {}).get(name, [])]
    outlines = [line for file in files for line in (file.get("garden") or {}).get("clear", [])]
    cleared = ROUTE.draw_polygons(outlines) > 127
    found = [tree[1:4] for tree in scene["westTrees"]
             if not cleared[int((ROUTE.north - tree[2]) * ROUTE.scale) % len(cleared),
                            int((tree[1] - ROUTE.west) * ROUTE.scale) % cleared.shape[1]]]
    return np.array(planted + found, float)


def _taken(config, files):
    """Where nothing grows: houses with some room around them, streets and yards."""
    taken = ROUTE.draw_polygons([_corners(b["box"]) for f in files for b in f["buildings"]]) > 127
    taken |= ROUTE.draw_polygons([yard[0] for yard in config["yards"]]) > 127
    return taken


def _fill(place, darkness, known, rng):
    """New trees in one outline: ``spacing`` metres apart, with heights between ``low`` and ``high``.

    With ``darker``, plants only grow where the photo is that much darker than the ground around: then the bushes stand
    where they stood, close together or far apart. The darkest places get the highest bushes. ``spruce`` is the share of
    the trees that are spruces.
    """
    points = np.array(place["outline"], float)
    (west, south), (east, north) = points.min(0), points.max(0)
    x, y = (values.ravel() for values in np.meshgrid(np.arange(west, east, STEP), np.arange(south, north, STEP)))
    x, y = (values + rng.uniform(-STEP / 2, STEP / 2, len(x)) for values in (x, y))
    rows, columns = ((ROUTE.north - y) * ROUTE.scale).astype(int), ((x - ROUTE.west) * ROUTE.scale).astype(int)
    inside = (ROUTE.draw_polygons([place["outline"]]) > 127)[rows, columns] & ~np.isnan(darkness[rows, columns])
    x, y, dark = x[inside], y[inside], darkness[rows, columns][inside]
    placed, trees, least = known[:, :2].tolist(), [], place.get("darker", -np.inf)
    old = cKDTree(known[:, :2])
    gap, nearest = place["spacing"], old.query(np.c_[x, y])[0]
    cell, near = 1.25 * gap, {}  # the new trees, by squares as wide as the largest distance between two of them
    for i in np.argsort(-dark - rng.random(len(x)) * 25):
        if dark[i] < least:
            continue
        room = gap * rng.uniform(.8, 1.25)
        column, row = int(x[i] // cell), int(y[i] // cell)
        around = [t for c in (-1, 0, 1) for r in (-1, 0, 1) for t in near.get((column + c, row + r), [])]
        if nearest[i] < room or any(np.hypot(x[i] - t[1], y[i] - t[2]) < room for t in around):
            continue
        share = np.clip(dark[i] / least / 4, .1, 1) if least > 0 else 1
        high = place["low"] + (place["high"] - place["low"]) * share * rng.uniform(.4 if least > 0 else 0, 1)
        kind = "bush" if high < SMALL else "birch" if rng.random() < BIRCHES else "broadleaf"
        if rng.random() < place.get("spruce", 0):
            kind = "spruce"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(high), 1)])
        near.setdefault((column, row), []).append(trees[-1])
    return trees, np.array(placed + [t[1:3] for t in trees], float)


def run():
    """Write data/scrub.json."""
    config, files = read_config("aasgaardstrand"), _town_files()
    image, _ = route_photo()
    darkness = blur(image, 20) - blur(image, 2)
    darkness[_taken(config, files)] = np.nan
    known, rng, trees = _known(files, read_json(DATA / "scene.json")), np.random.default_rng(1963), []
    for place in config["scrub"]:
        more, places = _fill(place, darkness, known, rng)
        print(f"   {place['name']}: {len(more)}")
        trees += more
        known = np.c_[places, np.zeros(len(places))]
    for line, width, *_ in config["streets"] + config["drives"]:
        away = cKDTree(dense(line)[0]).query(np.array([t[1:3] for t in trees]))[0]
        trees = [tree for tree, far in zip(trees, away) if far > width / 2 + 1.4]
    write_json(DATA / "scrub.json", {"trees": [t for t in trees if t[0] != "bush"],
                                     "bushes": [t for t in trees if t[0] == "bush"]})
