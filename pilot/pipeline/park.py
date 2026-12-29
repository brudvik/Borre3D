"""Step ``park``: Borreparken, the road to Steinbrygga, the shore and the wide landscape with the lake.

Adds its results to the scene from the ``scene`` step and saves them as work/scene-park.json.
"""
import cv2
import numpy as np
from scipy.ndimage import map_coordinates

from .aerial import overview
from .even_roads import even_grid
from .files import read_config, read_json, terrain_grid, write_json
from .park_ground import make_park_ground
from .park_terrain import PARK, even_points, mound_hollows, park_heights, park_roads, pier_mask
from .park_trees import find_park_trees, place_known_trees
from .paths import DATA, WORK
from .raster import Canvas, blur, smooth_line
from .road_mask import road_channels, write_road_mask
from .roads import ASPHALT, FOOTPATH
from .shore_photo import with_sharp_photo
from .verge_ground import mark_high_grass
from .wide_ground import forest_density, make_wide_ground
from .wide_terrain import FAR_AWAY, NORTH, SPACING, WEST, XS, YS, wide_landscape

LAKE_TREES = 4200
FINER = 3  # times as many points in the road mask while it is drawn
PATH_EDGE = 1.6  # metres of trodden earth that a path has outside its width, both sides together


def _park_channels(config):
    """The channels of the road mask. They are drawn finer than they are saved, so that no steps show."""
    fine = Canvas(PARK.west, PARK.north, *(FINER * size for size in (PARK.scale, PARK.width, PARK.height)))
    squares = np.maximum.reduce([fine.polygon(smooth_line([*square, square[0]])) for square in config["squares"]])
    channels = road_channels(park_roads(config), squares, fine, houses=False).astype("f4")
    channels = cv2.resize(channels, (PARK.width, PARK.height), interpolation=cv2.INTER_AREA)
    channels[..., 0] = mark_high_grass(channels[..., 0])
    return channels


def write_park_mask():
    """Write data/road-mask-park.jpg, which needs no pictures. Returns its channels."""
    channels = _park_channels(read_config("park"))
    write_road_mask(DATA / "road-mask-park.jpg", (channels * 255).round().astype(np.uint8))
    return channels


def _park_grid(heights, roads):
    """The terrain of the park, every 2 m, so that the hollows around the burial mounds are there."""
    south = PARK.north - PARK.height / PARK.scale
    east = PARK.west + PARK.width / PARK.scale
    xs = np.arange(PARK.west, east + 1, 2.)
    ys = np.arange(PARK.north, south - 1, -2.)
    x, y = np.meshgrid(xs, ys)
    cells = [(PARK.north - y) * PARK.scale, (x - PARK.west) * PARK.scale]
    sampled = map_coordinates(blur(heights, 1.2), cells, order=1, mode="nearest")
    grid = terrain_grid(PARK.west, PARK.north, len(xs), len(ys), 2, sampled)
    return even_grid(grid, sorted(roads, key=lambda road: (road.surface != ASPHALT, -road.width)))


def _make_park(config, rng):
    """Make the road mask, the trees, the ground and the terrain of the park. Returns terrain and trees."""
    photo_1954, real_1954 = overview("1954-06-14", PARK)
    photo_1964, _ = overview("1964-05-18", PARK)
    pier = pier_mask(config)
    heights = park_heights(config, pier)
    road_depth = (write_park_mask()[..., 2] - .5) * 3  # metres inside the road, see edge_distance
    forest = PARK.polygon(config["forest"])
    # no trees in the wall or in its two openings
    walls = [PARK.stroke(line, 2.6) for line in config["walls"] + config["wallOpenings"]]
    taken = np.maximum.reduce([pier, *walls])
    trees = find_park_trees(photo_1954, real_1954 > 200, heights, forest, road_depth, taken,
                            config["mounds"], rng)
    trees = place_known_trees(trees, config["knownTrees"])
    trees = [tree for tree in trees
             if not any(x1 < tree[1] < x2 and y1 < tree[2] < y2 for x1, y1, x2, y2 in config["openGround"])]
    hollows = mound_hollows(heights, config["mounds"])
    photos = with_sharp_photo((photo_1954, photo_1964), PARK)
    paths = np.maximum.reduce([PARK.stroke(road.line, road.width + PATH_EDGE)
                               for road in park_roads(config) if road.surface == FOOTPATH])
    # a path ends where it meets a road
    paths *= 1 - np.maximum.reduce([PARK.stroke(road.line, road.width) for road in park_roads(config)
                                    if road.surface != FOOTPATH])
    make_park_ground(photos, heights, forest, road_depth, paths, pier, trees, hollows, rng)
    on_land = [road for road in park_roads(config) if road.name not in ("pier", "breakwater")]
    return _park_grid(heights, on_land), trees


def _lake_trees(density, lake, rng):
    """Trees around the lake, most of them near its middle: [x, y, height, whether it is a spruce]."""
    trees = []
    while len(trees) < LAKE_TREES:
        x, y = rng.uniform(-2600, 900), rng.uniform(700, 4300)
        row, column = int((NORTH - y) / SPACING), int((x - WEST) / SPACING)
        if density[row, column] > .4 and not lake[row, column]:
            if rng.random() < np.exp(-np.hypot(x + 850, y - 1700) / 1500) * 1.4:
                trees.append([round(x), round(y), round(rng.uniform(11, 19)), int(rng.random() < .5)])
    return trees


def run():
    """Write work/scene-park.json, the clean ground textures and data/road-mask-park.jpg."""
    config = read_config("park")
    rng = np.random.default_rng(5)  # shared by all the parts, so their order must not change
    park_terrain, trees = _make_park(config, rng)

    heights, lake, level, outline = wide_landscape()
    density = forest_density(heights, level)
    forest = (density > .5) & (heights > 1.5) & ~lake
    make_wide_ground(forest, lake, rng)
    np.save(WORK / "wide-heights.npy", heights)
    canopy = np.where(forest, 9 + rng.uniform(-2.5, 2.5, heights.shape), 0) * FAR_AWAY

    scene = read_json(WORK / "scene-near.json")
    scene["parkTerrain"] = park_terrain
    scene["wideTerrain"] = terrain_grid(WEST, NORTH, len(XS), len(YS), SPACING, heights + canopy)
    scene["parkTrees"] = trees
    lake_outline = [[round(float(x)), round(float(y))] for x, y in outline]
    scene["water"] = dict(level=round(level, 2), lake=lake_outline)
    scene["pier"] = even_points(config["pier"])
    scene["breakwater"] = even_points(config["breakwater"])
    scene["oldPier"] = even_points(config["oldPier"])
    scene["mounds"] = config["mounds"]
    scene["wideTrees"] = _lake_trees(density, lake, rng)
    scene["parkWalls"] = config["walls"]
    # The park has its own trees now, so the rough ones from the ``scene`` step are removed.
    scene["distantTrees"] = [tree for tree in scene["distantTrees"]
                             if not (tree[0] > 198 and -702 < tree[1] < 332)]
    write_json(WORK / "scene-park.json", scene)
    print(f"{len(trees)} trees in the park, water level {level:.2f} m")
