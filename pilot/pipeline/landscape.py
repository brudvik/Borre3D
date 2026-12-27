"""Step ``landscape``: everything outside the detailed areas, read from the 1964 aerial photo.

Writes the finished scene.json and the four ground textures.
"""
import numpy as np

from .files import read_config, read_json, write_json
from .landscape_colour import colour_landscape
from .landscape_houses import find_landscape_houses
from .landscape_mosaic import build_mosaic, find_woods
from .landscape_textures import write_textures
from .landscape_trees import find_landscape_trees
from .paths import DATA, WORK
from .terrain_seams import fill_level_crossing, join_seams, raise_woods


def _herredshuset_cars():
    """Cars in front of Herredshuset on 18 May 1964. The colours are assumed."""
    config = read_config("landscape")["herredshusetCars"]
    return [[x, y, config["kind"], colour, config["heading"]] for x, y, colour in config["cars"]]


def run():
    """Write data/scene.json, ground-near.jpg, ground-far.jpg, ground-park.jpg and ground-wide.jpg."""
    scene = read_json(WORK / "scene-park.json")
    mosaic = build_mosaic()
    woods, water = find_woods(mosaic.image, scene["water"]["lake"])
    colours, roads = colour_landscape(mosaic.image, woods)
    write_textures(colours, mosaic.weight, scene)

    rng = np.random.default_rng(9)  # shared by the trees and the terrain, in this order
    scene["distantTrees"], scene["wideTrees"] = find_landscape_trees(mosaic, woods, water, roads, rng)
    raise_woods(scene["wideTerrain"], woods, mosaic.weight, rng)
    scene["farHouses"] = find_landscape_houses(mosaic)
    scene["cars"] += _herredshuset_cars()

    near, far, park = scene["nearTerrain"], scene["farTerrain"], scene["parkTerrain"]
    for grid in (near, far, park):
        fill_level_crossing(grid)
    join_seams(park, [far])
    join_seams(near, [far, park])
    write_json(DATA / "scene.json", scene)
    print(f"{len(scene['distantTrees'])} + {len(scene['wideTrees'])} trees, {len(scene['farHouses'])} houses")
