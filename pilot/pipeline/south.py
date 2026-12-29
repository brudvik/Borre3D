"""The main road south from Kirkebakken, the farms Fagerlund, Vestmannrød and Fjugstad, and the pond Adalstjernet.

Part of the step ``landscape``. Everything in config/south.json was read in an aerial photo from 1960, and the colours
of the houses are from other photos or assumed.
"""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .files import pack_heights, read_config, unpack_heights, write_jpeg
from .paths import DATA, WORK
from .raster import blur
from .road_mask import tile_road_channels, write_road_mask
from .roads import ASPHALT, Road
from .south_ground import PHOTO_1964_ENDS, paint_wide_ground, south_colours, south_ground, south_height
from .south_photo import SOUTH, dark_woods, south_masks, south_photo
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense

SPACING = 2.5  # metres between the points of the terrain
MAX_TREES = 9000
MAX_FAR_TREES = 1500
AROUND = 45  # metres outside the tiles that have single trees; farther out the woods are higher ground
CANOPY = 8  # metres that the woods are raised far away
VILLAGE = [-480, -480, 350, 230]


def _roads(config):
    """The main road, the drives and the tracks."""
    return [Road("raveien", config["road"], config["roadWidth"], ASPHALT)] + [
        Road("side", line, width, surface) for line, width, surface in config["sideRoads"]]


def _inside(tiles, x, y, margin=0):
    """Which points are inside any of the tiles; a negative margin widens them."""
    return np.any([(x > w + margin) & (x < e - margin) & (y > s + margin) & (y < n - margin)
                   for w, s, e, n in (tile["area"] for tile in tiles)], axis=0)


def _write_pictures(tile, roads):
    """The road mask and the ground texture of one tile."""
    west, south, east, north = tile["area"]
    channels = tile_road_channels(roads, *tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    lab = np.pad(south_colours(), ((40, 0), (0, 0), (0, 0)), "edge")  # one tile begins inside the village
    top = SOUTH.north + 40 - north
    lab = lab[top:top + north - south, west - SOUTH.west:east - SOUTH.west].copy()
    bare = cv2.resize(channels[..., 1:].max(-1), (east - west, north - south), interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.array([140, 129, 137], "f4") + (lab[bare] - 125) * [.4, 0, 0]
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 80)


def _at(mask, x, y):
    """The values of a raster at points."""
    rows = np.clip((SOUTH.north - y).astype(int), 0, SOUTH.height - 1)
    return mask[rows, np.clip((x - SOUTH.west).astype(int), 0, SOUTH.width - 1)]


def _clear_of_things(config, x, y):
    """Which points are not in roads, houses, gardens or water."""
    keep = _at(cv2.dilate(south_masks()["water"], np.ones((9, 9))), x, y) < .5
    keep &= _at(south_masks()["soil"], x, y) < .5
    for road in _roads(config):
        away, _ = cKDTree(dense(road.line)[0]).query(np.c_[x, y])
        keep &= away > road.width / 2 + 1.6
    away, _ = cKDTree(dense(config["peatTrack"])[0]).query(np.c_[x, y])
    keep &= away > 2.5
    for house in config["houses"] + config["drawnHouses"]:
        cos, sin = np.cos(house[2]), np.sin(house[2])
        for shift, margin in ((0, 2.5), (6, 1.5)):  # the house, and its shadow
            dx, dy = x - house[0] + .62 * shift, y - house[1] - .78 * shift
            keep &= ((np.abs(dx * cos + dy * sin) > house[3] / 2 + margin)
                     | (np.abs(dy * cos - dx * sin) > house[4] / 2 + margin))
    placed = [tree[1:3] for tree in config["trees"] + config["bushes"]]
    away, _ = cKDTree(placed).query(np.c_[x, y])
    return keep & (away > 5)


def _tree_tops(config):
    """Dark spots in the photo that are trees: places, whether they are in a wood, and how much spruce is there."""
    image, masks = south_photo(), south_masks()
    dark = blur(image, 1.3)
    tops = dark == minimum_filter(dark, size=6)
    wood = masks["wood"] > .5
    tops &= dark < blur(image, 5) - 1  # not in the even patches where there is no photo
    tops &= wood | ((masks["open"] > .5) & (dark < blur(image, 13) - 21) & (dark < 88))
    rows, columns = np.nonzero(tops)
    x, y = SOUTH.west + columns + .5, SOUTH.north - rows - .5
    keep = _clear_of_things(config, x, y) & ~((x > -484) & (y > -484))
    x, y = x[keep], y[keep]
    return x, y, _at(wood, x, y), _at(dark_woods(image), x, y)


def _find_trees(config, rng):
    """The trees in and near the tiles. Those that people see from the roads and the farms go first."""
    x, y, in_wood, spruce = _tree_tops(config)
    near = _inside(config["tiles"], x, y, -AROUND)
    x, y, in_wood, spruce = x[near], y[near], in_wood[near], spruce[near]
    ways = np.vstack([dense(road.line, 4)[0] for road in _roads(config)] + [config["pond"]["outline"]])
    away, _ = cKDTree(ways).query(np.c_[x, y])
    order = np.argsort(away + rng.random(len(x)) * 170 - 200 * ~in_wood)[:MAX_TREES]
    peat = _at(south_masks()["peatCuttings"], x, y) > .5
    trees = []
    for i in order:
        height = rng.uniform(12, 19) if in_wood[i] else rng.uniform(5, 10)
        kind = "birch" if rng.random() < .22 else "broadleaf"
        if rng.random() < .1 + .8 * spruce[i]:
            kind = "spruce"
        if peat[i]:  # low pines and birches grow on the peat, and the model has no pine
            height, kind = rng.uniform(3.5, 8), "spruce" if rng.random() < .65 else "birch"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    return trees


def _far_trees(config, rng):
    """Trees outside the tiles, which are only drawn from above: [x, y, height, is spruce]."""
    x, y, in_wood, spruce = _tree_tops(config)
    far = in_wood & ~_inside(config["tiles"], x, y, -AROUND)
    chosen = rng.permutation(np.nonzero(far)[0])[:MAX_FAR_TREES]
    return [[round(float(x[i])), round(float(y[i])), round(float(rng.uniform(11, 17))), int(spruce[i] > .5)]
            for i in chosen]


def _settle_wide_terrain(grid, tiles):
    """In the wide terrain, let the woods of 1960 rise above the fields, but not close to the tiles."""
    heights = unpack_heights(grid) / 100.
    bare = np.load(WORK / "wide-heights.npy")
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    here = ((x > SOUTH.west) & (x < SOUTH.west + SOUTH.width) & (y < SOUTH.north - 40)
            & (y > SOUTH.north - SOUTH.height))
    wood = np.clip((_at(blur(south_masks()["wood"], 12), x[here], y[here]) - .5) / .3, 0, 1)
    wood = wood * ~_inside(tiles, x[here], y[here], -AROUND)
    heights[here] = bare[here] + wood * CANOPY
    beside = here & _inside(tiles, x, y, -AROUND)
    heights[beside] = south_height(x[beside], y[beside])
    grid["h"] = pack_heights(heights)


def add_south(scene):
    """Add the tiles, the pond, the houses, the trees and the small things to the scene, and write the pictures."""
    config = read_config("south")
    rng = np.random.default_rng(59)
    roads = _roads(config)
    _settle_wide_terrain(scene["wideTerrain"], config["tiles"])
    areas = np.array([tile["area"] for tile in config["tiles"]])
    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, south_height)
    lattice.even_roads(south_ground()[1])
    beyond = areas_beside(read_config("aasgaardstrand")["tiles"])
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        join_seams(grid, [scene["wideTerrain"], scene["farTerrain"]],
                   keep=[other["area"] for other in config["tiles"] if other is not tile] + beyond + [VILLAGE])
        scene["westTiles"].append(dict(grid, picture=tile["name"]))
        _write_pictures(tile, roads)
    paint_wide_ground(scene["wideTerrain"], roads)

    scene["ponds"] = scene["ponds"] + [config["pond"]]
    scene["farHouses"] += config["houses"]
    trees = _find_trees(config, rng)
    scene["westTrees"] += trees + config["trees"]
    for name in ("distantTrees", "wideTrees"):
        # the photo of 1960 begins at y = -500 in the west, so there the trees of 1964 stay
        scene[name] = [tree for tree in scene[name] if tree[1] > -500 or not (
            _inside(config["tiles"], tree[0], tree[1]) or tree[1] < PHOTO_1964_ENDS and tree[0] < -300)]
    scene["wideTrees"] += _far_trees(config, rng)
    scene["bushes"] += config["bushes"]
    scene["fences"] += config["fences"]
    first = len(scene["poles"])
    scene["poles"] += config["poles"]
    scene["wires"] += [[first + a, first + b] for a, b in config["wires"]]
    scene["south"] = {name: config[name] for name in ("hedges", "greenhouses", "timber", "peatTrack")}
    print(f"{len(config['tiles'])} tiles, {len(config['houses'])} houses and {len(trees)} trees in the south")
