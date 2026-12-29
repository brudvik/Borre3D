"""Raveien from Fjugstad to Kjær, and Kjærveien into Åsgårdstrand: terrain, ground, road edges, houses and trees.

Part of the step ``landscape``. The roads in config/aasgaardstrand.json were traced in the aerial photo of the summer
of 1960 (Nøtterøy - Tjøme 1960, norgeibilder.no), with the streets of the town from OpenStreetMap where the photo
shows them. North of Fjugstad, Raveien and the farms are in south.py, which comes first.
"""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .aasgaardstrand_houses import find_houses
from .aasgaardstrand_photo import ROUTE_METRE, find_route_woods, route_picture
from .aasgaardstrand_terrain import main_roads, route_ground, route_height
from .aasgaardstrand_town_trees import find_town_trees, in_town, is_replaced
from .aasgaardstrand_wide import paint_wide_ground, route_wide_grid, settle_wide_terrain
from .aasgaardstrand_yards import add_yards, brown_heaths, green_lawns, paint_grey_yards
from .files import read_config, write_jpeg
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .paths import DATA
from .raster import blur, noise
from .road_mask import tile_road_channels, write_road_mask
from .roads import ASPHALT, GRAVEL, Road
from .terrain import surface_height
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense

SPACING = 2.5  # metres between the points of the tiles
MAX_TREES = 4500
FOREST_FLOOR = 99, 122.5, 141  # Lab, as in Borreparken
TOWN = -2700  # houses south of this are in Åsgårdstrand: large ones are houses, not barns
BEACH_WIDTH, BEACH_HEIGHT, BEACH_BRIGHTNESS = 45, 2.2, 118  # metres, metres, and grey in the photo
HARBOUR_HEIGHT = 1.6  # metres: nothing grows on lower ground
NEAR_AREAS = [[-480, -480, 350, 230], [200, -700, 950, 340]]  # the village and Borreparken


def _roads(config):
    """The main roads, asphalt, and the streets of the town."""
    roads = [Road(name, line, width, ASPHALT) for name, (line, width) in main_roads(config).items()]
    return roads + [Road(name, line, width, ASPHALT if surface == "asphalt" else GRAVEL)
                    for line, width, surface, name in config["streets"]]


def _clear_roads(houses, roads):
    """Move every house that reaches into a road out of it. Today's footprints and lines are not exact."""
    lines = [(dense(road.line, .5)[0], road.width / 2 + .4) for road in roads]
    for house in houses:
        for _ in range(3):
            x, y, heading, length, width = house[:5]
            cos, sin = np.cos(heading), np.sin(heading)
            worst, away = 0, None
            for points, half in lines:
                dx, dy = points[:, 0] - x, points[:, 1] - y
                u, v = np.abs(dx * cos + dy * sin) - length / 2, np.abs(dy * cos - dx * sin) - width / 2
                outside = np.hypot(np.maximum(u, 0), np.maximum(v, 0)) + np.minimum(np.maximum(u, v), 0)
                i = np.argmin(outside)
                if half - outside[i] > worst:
                    worst, away = half - outside[i], -np.array([dx[i], dy[i]]) / max(np.hypot(dx[i], dy[i]), .1)
            if away is None:
                break
            house[0], house[1] = round(float(x + away[0] * worst), 1), round(float(y + away[1] * worst), 1)


def _inside(tiles, x, y, margin=0):
    """Which points are inside any of the tiles."""
    return np.any([(x > w + margin) & (x < e - margin) & (y > s + margin) & (y < n - margin)
                   for w, s, e, n in (tile["area"] for tile in tiles)], axis=0)


def _corners(house, margin=0.):
    """The corners of a house in metres."""
    x, y, heading, length, width = house[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + cos * u * half - sin * v * across, y + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _colours(image, woods, houses, rng):
    """The ground in colour (Lab, float), one pixel for each metre."""
    built = ROUTE_METRE.draw_polygons([_corners(house, 2.5) for house in houses]) > 127
    shadows = built | np.roll(np.roll(built, -4, 0), -3, 1)  # the shadows fall to the north-west in the photo
    open_land = ~woods & ~shadows
    weight = blur(open_land.astype("f4"), 12) + 1e-3
    typical = blur(np.where(open_land, image, 0), 12) / weight
    surroundings = np.maximum(blur(np.where(open_land, image, typical), 90), 60)
    relative = np.where(open_land, image, typical) / surroundings
    relative = np.where(blur(relative, 1.2) < .72, typical / surroundings, relative)  # single trees stand there
    tone = np.clip(relative, .62, 1.4)
    lab = np.dstack([np.interp(tone, FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    wooded = blur(woods.astype("f4"), 2)[..., None]
    floor = np.array(FOREST_FLOOR, "f4") + noise(rng, image.shape, 3, 40)[..., None] * np.array([1, .1, .1], "f4")
    lab = lab * (1 - wooded) + floor * wooded
    lab[..., 0] += noise(rng, image.shape, .8, 7)
    return lab


def _find_beach(image, heights, sea):
    """Bright ground by the water that is hardly higher than the sea: sand and stones."""
    by_the_sea = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5) < BEACH_WIDTH
    return ~sea & by_the_sea & (heights < BEACH_HEIGHT) & (blur(image, 1.5) > BEACH_BRIGHTNESS)


def _write_pictures(config, roads, tile, colours, sea, beach):
    """The road mask and the ground texture of one tile."""
    west, south, east, north = tile["area"]
    channels = add_yards(tile_road_channels(roads, *tile["area"]), config, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    rows = slice(ROUTE_METRE.north - north, ROUTE_METRE.north - south)
    columns = slice(west - ROUTE_METRE.west, east - ROUTE_METRE.west)
    lab = colours[rows, columns].copy()
    size = east - west, north - south
    bare = cv2.resize(channels[..., 1:].max(-1), size, interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + np.array([0, 131, 137], "f4")
    paint_grey_yards(lab, config["yards"], rows, columns)
    sand = blur(beach[rows, columns].astype("f4"), 1.2)[..., None]
    lab = lab * (1 - sand) + np.array([172, 129, 138], "f4") * sand
    shore = blur(sea[rows, columns].astype("f4"), 2)[..., None]
    lab = lab * (1 - shore) + np.array([128, 128, 136], "f4") * shore  # sand and stones under the water
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 80)


def _away_from(x, y, lines, houses):
    """Which points are clear of the roads and of the houses with their shadows."""
    keep = np.ones(len(x), bool)
    for line, distance in lines:
        keep &= cKDTree(dense(line)[0]).query(np.c_[x, y])[0] > distance
    for house in houses:
        cos, sin = np.cos(house[2]), np.sin(house[2])
        for shift, margin in ((0, 2.5), (5, 1.5)):  # the house, and its shadow
            dx, dy = x - house[0] + .62 * shift, y - house[1] - .78 * shift
            keep &= ((np.abs(dx * cos + dy * sin) > house[3] / 2 + margin)
                     | (np.abs(dy * cos - dx * sin) > house[4] / 2 + margin))
    return keep


def _find_trees(config, image, woods, sea, houses, rng):
    """Dark tops in the woods, and dark spots in open land that do not lie in the shadow of a house."""
    dark = blur(image, 1.4)
    surroundings = blur(image, 13)
    tops = (dark == minimum_filter(dark, size=6)) & ~sea
    tops &= woods & (dark < surroundings + 2) | (dark < surroundings - 20) & (dark < 88)
    rows, columns = np.nonzero(tops)
    x, y = ROUTE_METRE.west + columns + .5, ROUTE_METRE.north - rows - .5
    keep = _inside(config["tiles"], x, y, 3) & ~_inside([{"area": area} for area in NEAR_AREAS], x, y, -3)
    lines = [(line, width / 2 + 2.5) for line, width in main_roads(config).values()]
    lines += [(line, width / 2 + 1.5) for line, width, _, _ in config["streets"]]
    x, y, rows, columns = [values[keep] for values in (x, y, rows, columns)]
    keep = _away_from(x, y, lines, houses)
    x, y, in_woods, darkness = x[keep], y[keep], woods[rows[keep], columns[keep]], dark[rows[keep], columns[keep]]
    main = np.vstack([dense(line)[0] for line, _ in main_roads(config).values()])
    away, _ = cKDTree(main).query(np.c_[x, y])
    order = np.argsort(away + rng.random(len(x)) * 60 - 90 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= route_height(x, y)
    trees = []
    for i in order:
        height = rng.uniform(12, 19) if in_woods[i] else rng.uniform(4.5, 9)
        if not in_woods[i] and today[i] > 13:
            height = min(.75 * today[i], 17)
        spruce = in_woods[i] and (darkness[i] < 76 or rng.random() < .35)
        kind = "spruce" if spruce else "birch" if rng.random() < .2 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    return trees


def _keep_outside(items, tiles, taken):
    """The trees or houses that are neither in the tiles nor on ground that is taken."""
    kept = []
    for item in items:
        column, row = int(item[0] - ROUTE_METRE.west), int(ROUTE_METRE.north - item[1])
        inside = 0 <= column < ROUTE_METRE.width and 0 <= row < ROUTE_METRE.height
        if not (inside and taken[row, column]) and not _inside(tiles, item[0], item[1]):
            kept.append(item)
    return kept


def add_aasgaardstrand(scene, mosaic):
    """Add the tiles, the wide landscape to the south, the houses and the trees, and write the pictures."""
    config = read_config("aasgaardstrand")
    rng = np.random.default_rng(1960)
    heights, sea, lines = route_ground()
    areas = np.array([tile["area"] for tile in config["tiles"]])
    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, route_height)
    lattice.even_roads(lines.values())
    image = route_picture(mosaic)
    woods = find_route_woods(image, sea)
    scene["aasgaardstrandTerrain"] = route_wide_grid(image, woods, rng)
    settle_wide_terrain(scene["wideTerrain"], woods)
    houses = [house for house in find_houses(lambda x, y: bool(_inside(config["tiles"], x, y, 4)))
              if not sea[int(ROUTE_METRE.north - house[1]), int(house[0] - ROUTE_METRE.west)]]
    for house in houses:
        if house[1] < TOWN:
            house += [None] * (9 - len(house)) + ["house"]
    houses = [house for house in houses if not is_replaced(house)]
    roads = _roads(config)
    _clear_roads(houses, roads)
    colours = _colours(image, woods, houses, rng)
    paint_wide_ground(scene["wideTerrain"], colours, image, woods)
    farms = [tile for tile in scene["westTiles"] if tile["picture"].startswith("south")]
    beach = _find_beach(image, heights, sea)
    colours = brown_heaths(green_lawns(colours, config["lawns"]), config["heaths"])
    beside = areas_beside(read_config("south")["tiles"])
    tiles = []
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = [other["area"] for other in config["tiles"] if other is not tile]
        join_seams(grid, [scene["wideTerrain"], scene["aasgaardstrandTerrain"]], keep=others + beside + NEAR_AREAS)
        join_seams(grid, farms, keep=others + NEAR_AREAS, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
        _write_pictures(config, roads, tile, colours, sea, beach)
    scene["westTiles"] += tiles
    scene["aasgaardstrandRoads"] = {name: line for name, (line, _) in main_roads(config).items()}
    trees = _find_trees(config, image, woods, sea, houses, rng)
    trees = [tree for tree in trees if not in_town(tree[1], tree[2])]
    streets = [(road.line, road.width / 2) for road in roads]
    bare = cv2.dilate((sea | beach | (heights < HARBOUR_HEIGHT)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    bare |= ROUTE_METRE.draw_polygons(config["treeless"]) > 127
    trees += find_town_trees(woods, bare, streets, houses, np.random.default_rng(1960))
    scene["westTrees"] += trees
    scene["ponds"] = scene["ponds"] + config["ponds"]
    taken = (ROUTE_METRE.draw_polygons([_corners(house, 3) for house in houses]) > 127) | sea
    scene["farHouses"] = _keep_outside(scene["farHouses"], config["tiles"], np.zeros_like(taken)) + houses
    for name in ("distantTrees", "wideTrees"):
        scene[name] = _keep_outside(scene[name], config["tiles"], taken)
    print(f"{len(tiles)} tiles, {len(houses)} houses and {len(trees)} trees on the way to Åsgårdstrand")
