"""Step ``scene``: terrain, plants and objects of the near area.

The result is a first version of scene.json in the work folder. The steps ``park`` and ``landscape`` add
the rest.
"""
import numpy as np

from . import area
from .even_roads import even_grid
from .files import read_config, read_json, terrain_grid, write_json
from .ground_far import make_far_ground
from .paths import WORK
from .pictures import comparison_camera
from .road_clearance import RoadClearance, open_gates
from .roads import ASPHALT, near_roads
from .scene_objects import place_objects
from .scene_plants import collect_plants
from .terrain import ground_height, wide_height


def _near_terrain():
    """Heights every 2 m in the near area."""
    xs = np.arange(area.X_MIN, area.X_MAX + 1, 2.)
    ys = np.arange(area.Y_MAX, area.Y_MIN - 1, -2.)
    x, y = np.meshgrid(xs, ys)
    heights = ground_height(x.ravel(), y.ravel())
    roads = sorted(near_roads(), key=lambda road: (road.surface != ASPHALT, -road.width))
    return even_grid(terrain_grid(area.X_MIN, area.Y_MAX, len(xs), len(ys), 2, heights), roads)


def _far_terrain():
    """Heights every 20 m, up to about a kilometre away."""
    xs = np.arange(-1140, 1341, 20.)
    ys = np.arange(560, -581, -20.)
    return terrain_grid(-1140, 560, len(xs), len(ys), 20, wide_height(*np.meshgrid(xs, ys)))


def _clear_roads(trees, bushes, objects):
    """Move everything out of the roads."""
    clearance = RoadClearance()
    moved = clearance.clear_plants(trees, lambda tree: .9)
    moved += clearance.clear_plants(bushes, lambda bush: .3 + .42 * bush[3])
    moved += clearance.clear_poles(objects["poles"])
    for name in ("hedges", "fences"):
        objects[name] = open_gates(objects[name])
    for hedge in objects["hedges"]:
        clearance.clear_line(hedge, hedge[2] / 2 + .25)
    for fence in objects["fences"]:
        clearance.clear_line(fence, .3)
    print(f"{moved} plants and poles moved out of the roads")


def run():
    """Write work/scene-near.json and work/ground-far-clean.jpg."""
    config = read_config("scene-objects")
    objects = place_objects(config)
    trees, bushes = collect_plants(config)
    woodland = make_far_ground()
    _clear_roads(trees, bushes, objects)
    scene = dict(
        specialBuildings=read_json(WORK / "special-houses.json"),
        nearTerrain=_near_terrain(),
        farTerrain=_far_terrain(),
        trees=[[kind, x, y, round(height, 1)] for kind, x, y, height in trees],
        **objects,
        distantTrees=woodland,
        bushes=bushes,
        camera=comparison_camera())
    write_json(WORK / "scene-near.json", scene)
    print(f"{len(trees)} trees, {len(bushes)} bushes, {len(woodland)} trees in the woods")
