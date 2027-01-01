"""Step ``landscape``: everything outside the detailed areas, read from the 1964 aerial photo.

Writes the finished scene.json and the ground textures.
"""
import numpy as np

from .aasgaardstrand import add_aasgaardstrand
from .crossing_ground import add_crossing
from .files import read_config, read_json, write_json
from .granly import add_granly
from .horten_town import add_horten_town
from .houses_1964 import add_houses_1964
from .landscape_colour import colour_landscape
from .landscape_houses import find_landscape_houses
from .landscape_mosaic import build_mosaic, find_woods
from .landscape_textures import write_textures
from .landscape_trees import find_landscape_trees
from .north import add_north
from .paths import DATA, WORK
from .road_surroundings import clear_main_roads, roads_at_borders
from .shore import add_shore
from .south import add_south
from .terrain_seams import fill_level_crossing, join_seams, raise_woods
from .town_looks import give_town_looks
from .tree_clearance import clear_houses
from .west import add_west
from .vicarage_ground import outside_open_fields


def _herredshuset_cars():
    """Cars in front of Herredshuset on 18 May 1964. The colours are assumed."""
    config = read_config("landscape")["herredshusetCars"]
    return [[x, y, config["kind"], colour, config["heading"]] for x, y, colour in config["cars"]]


def run():
    """Write data/scene.json, ground-near.jpg, ground-far.jpg, ground-park.jpg, ground-wide.jpg and the
    pictures of the tiles towards Skoppum, Horten, Fjugstad and Åsgårdstrand."""
    scene = read_json(WORK / "scene-park.json")
    mosaic = build_mosaic()
    woods, water = find_woods(mosaic.image, scene["water"]["lake"])
    colours, roads = colour_landscape(mosaic.image, woods)
    write_textures(colours, mosaic.weight, scene)

    rng = np.random.default_rng(9)  # shared by the trees and the terrain, in this order
    scene["distantTrees"], scene["wideTrees"] = find_landscape_trees(mosaic, woods, water, roads, rng)
    scene["distantTrees"] = outside_open_fields(scene["distantTrees"], 0)
    raise_woods(scene["wideTerrain"], woods, mosaic.weight, rng)
    scene["farHouses"] = find_landscape_houses(mosaic)
    scene["cars"] += _herredshuset_cars()

    near, far, park = scene["nearTerrain"], scene["farTerrain"], scene["parkTerrain"]
    for grid in (near, far, park):
        fill_level_crossing(grid)
    join_seams(park, [far])
    add_west(scene, mosaic, colours, woods, water)
    add_north(scene, mosaic)
    for grid in scene["westTiles"]:
        if grid["picture"] == "north1":
            fill_level_crossing(grid)
    add_granly(scene)
    add_houses_1964(scene)
    add_south(scene)
    add_aasgaardstrand(scene, mosaic)
    add_shore(scene)
    add_horten_town(scene)
    give_town_looks(scene)
    join_seams(park, [tile for tile in scene["westTiles"] if tile["picture"] in ("north1", "shore1")])
    join_seams(near, [far, park, *scene["westTiles"]])
    add_crossing(scene)
    scene["borderRoads"] = roads_at_borders()
    away = clear_main_roads(scene)
    moved = clear_houses(scene)
    write_json(DATA / "scene.json", scene)
    print(f"{len(scene['distantTrees'])} + {len(scene['wideTrees'])} trees, {len(scene['farHouses'])} houses")
    print(f"{moved} trees moved out of houses, and {away} away from the main roads")
