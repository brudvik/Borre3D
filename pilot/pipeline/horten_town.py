"""The centre of Horten, from Storgata and Torget to the ferry: the ground, the streets and the simple houses.

Part of the step ``landscape``, and a step of its own, ``horten-town``. Everything was read in the aerial photos of
1954 and 18 May 1964, and the ground is drawn from the last of them. The houses along the main streets have files of
their own in data/horten.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, read_image, read_json, write_json, write_jpeg
from .horten_south import lay_setts, lay_yards, south_roads, streets_for_page
from .horten_streets import town_config, town_streets
from .landscape_colour import FIELD_BLUE_YELLOW, FIELD_GREEN_RED, FIELD_LIGHTNESS, FIELD_TONES
from .north_terrain import north_ground, north_height
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur, noise
from .road_mask import edge_distance, tile_road_channels, write_road_mask
from .roads import Road
from .terrain import wide_height
from .terrain_lattice import Lattice
from .terrain_seams import join_seams
from .tree_clearance import clear_houses
from .west_terrain import dense, grade, levels_along, sample_raster

NAME = "horten1"
SPACING = 2.5  # metres between the points of the terrain
MARGIN = 14  # metres of raster outside the tile
SCALE = 2  # pixels for each metre of the pictures
TO_WALL = 1.4  # metres behind the pavement that are level with it, up to the houses
SHADOW = -.45, .6  # metres of shadow to the east and north for each metre of height
PALE_GROUND = 128  # in the photo, open ground lighter than this is gravel
LIVING_TREE = 86  # and darker than this is the top of a tree
MAX_TREES = 1100
MOWN = .2  # in the blue channel, where the page draws short grass
LAWN = np.array([116, 114, 148], "f4")  # Lab
TOWN_LAWN = .9  # how much of that colour the lawns in the town get
UP_TO_PATH = .46  # in the road mask: the lawns in the town are mown to the edge of the gravel
SHORE = .4  # metres above the sea where trees may begin to grow
PHOTO = AERIAL_SCREENSHOTS / "1964_horten-by/nib1964_horten-by.png"
HARBOUR_NORTH = 3556  # south of this, the ground is that of the way to Horten, with quays, sea and railway
WOODS = [[1775, 3780, 2070, 3996], [1880, 3650, 2070, 3780]]  # Lystlunden: west, south, east, north


def _boxes(config):
    """All houses in the town as middle, angle, length, width and height."""
    boxes = [(*house[:5], house[6]) for house in config["houses"]]
    for file in sorted((DATA / "horten").glob("*.json")):
        boxes += [(*building["box"][:5], building["box"][6]) for building in read_json(file)["buildings"]]
    return boxes


def _outlines(boxes, margin, has_shadow):
    """The corners of the houses, with or without the ground in their shadows."""
    outlines = []
    for x, y, angle, length, width, high in boxes:
        cos, sin = np.cos(angle), np.sin(angle)
        corners = [(x + cos * u - sin * v, y + sin * u + cos * v)
                   for u in (-length / 2 - margin, length / 2 + margin)
                   for v in (-width / 2 - margin, width / 2 + margin)]
        reach = high if has_shadow else 0
        moved = [(a + SHADOW[0] * reach, b + SHADOW[1] * reach) for a, b in corners]
        outlines.append(cv2.convexHull(np.array(corners + moved, "f4"))[:, 0])
    return outlines


def _level_square(heights, square, raster):
    """Make Torget an even surface that leans the way the ground does, below the planted bank along Storgata."""
    inside = raster.polygon(square)
    x, y = raster.grid()
    terms = np.stack([np.ones_like(x), x - 1710, y - 3725, (x - 1710) * (y - 3725) / 50], -1)
    where = inside > .5
    even = terms @ np.linalg.lstsq(terms[where], heights[where], rcond=None)[0]
    share = np.clip(blur(where.astype("f4"), 1), 0, 1)
    heights += (even - heights) * share


def _terrain(config):
    """The heights as a lattice, where every street is level from side to side."""
    west, south, east, north = config["area"]
    raster = Canvas(west - MARGIN, north + MARGIN, 1, east - west + 2 * MARGIN, north - south + 2 * MARGIN)
    x, y = raster.grid()
    heights = np.array(np.where(y < HARBOUR_NORTH, north_height(x, y), wide_height(x, y)), "f4")
    _level_square(heights, config["square"], raster)
    ways = []
    # Storgata last, since the other streets come up to it
    for name, line, width, _, pavement in sorted(config["streets"], key=lambda street: street[0] == "Storgata"):
        pavement = np.max(pavement)
        points, angles = dense(line)
        level = levels_along(heights, points, [], raster)
        grade(heights, points, level, width / 2 + pavement + TO_WALL, raster)
        ways.append((points, angles, width + 2 * (pavement + TO_WALL)))
    lattice = Lattice(config["area"], SPACING, lambda x, y: sample_raster(heights, x, y, raster))
    for way in north_ground()[3]["south"]:
        lattice.even_road(*way)
    for points, angles, width in ways:
        lattice.even_road(points, angles, sample_raster(heights, *points.T, raster), width)
    return lattice


def _write_mask(config):
    """The road mask, where the blue channel is the distance to the edge of the setts, and what is paved."""
    west, south, east, north = config["area"]
    from_south = [Road("street", *street) for street in read_config("north")["streets"]] + south_roads()
    channels = tile_road_channels(town_streets() + from_south, west, south, east, north, SCALE)
    canvas = Canvas(west, north, SCALE, (east - west) * SCALE, (north - south) * SCALE)
    lay_yards(channels, canvas, config["yards"])
    square = edge_distance(canvas.polygon(config["square"]), SCALE)
    channels[..., 1:] = np.maximum(channels[..., 1:], square[..., None])
    lay_setts(channels, canvas)
    mow(channels, canvas, config["lawns"], UP_TO_PATH)
    write_road_mask(DATA / f"road-mask-{NAME}.jpg", (channels * 255).astype(np.uint8))
    return canvas, channels[..., 1:].max(-1)


def mow(channels, canvas, lawns, limit=.3):
    """Mark lawns in the road mask, up to a limit by the roads: there the page draws short grass."""
    mown = canvas.draw_polygons(lawns) > 127
    channels[mown & (channels[..., 1:].max(-1) < limit), 0] = MOWN


def paint_lawns(lab, canvas, lawns, share, paths=0):
    """The colour of a lawn over the ground beside the paths, with half of the light and dark that was there."""
    weight = (blur(canvas.draw_polygons(lawns) / 255., 1) * share * (1 - paths))[..., None]
    lit = LAWN + (lab - blur(lab, 12)) * np.array([.5, 0, 0], "f4")
    return (lab * (1 - weight) + lit * weight).astype("f4")


def photo_colours(photo, hidden, paved, rng, pale_ground=PALE_GROUND):
    """The ground in colour (Lab): gardens like the fields around the town, and gravel where it is pale."""
    visible = (~hidden & (photo > LIVING_TREE)).astype("f4")
    typical = (blur(photo * visible, 9) + .02 * blur(photo * visible, 50)) / (
        blur(visible, 9) + .02 * blur(visible, 50) + 1e-6)
    surroundings = blur(photo * visible, 90) / (blur(visible, 90) + 1e-6)
    seen = np.where(visible > 0, photo, typical)
    tone = np.clip(blur(seen, 1.2) / np.maximum(surroundings, 60), .66, 1.2)
    lab = np.dstack([np.interp(tone, FIELD_TONES, values)
                     for values in (FIELD_LIGHTNESS, FIELD_GREEN_RED, FIELD_BLUE_YELLOW)]).astype("f4")
    lab[..., 0] = lab[..., 0] * .8 + 23
    pale = np.clip((blur(typical * (1 - visible) + photo * visible, 3) - pale_ground) / 12, 0, 1)
    pale = np.maximum(pale, np.clip((paved - .44) / .04, 0, 1))[..., None]
    gravel = np.dstack([112 + (np.clip(seen, 90, 190) - 140) * .3, np.full(seen.shape, 129.5),
                        np.full(seen.shape, 136.5)])
    lab = lab * (1 - pale) + gravel * pale
    lab[..., 0] += noise(rng, seen.shape, .8, 7)
    return lab


def _find_trees(canvas, photo, may_grow, height_at, rng):
    """Dark spots in the gardens and in Lystlunden, one for each crown. The sea is dark too, and has no trees."""
    dark = blur(photo, 2.6)
    size = 9
    lowest = cv2.erode(dark, np.ones((size, size), np.uint8))
    tops = (dark == lowest) & (dark < LIVING_TREE) & may_grow
    rows, columns = np.nonzero(tops)
    order = rng.permutation(len(rows))
    x, y = canvas.west + columns[order] / SCALE, canvas.north - rows[order] / SCALE
    streets = np.vstack([dense(road.line)[0] for road in town_streets()])
    reach = np.concatenate([np.full(len(dense(road.line)[0]), road.width / 2 + 1.2) for road in town_streets()])
    away, nearest = cKDTree(streets).query(np.c_[x, y])
    square = np.array(town_config()["square"], "f4")
    planted = town_config()["squareTrees"] + town_config()["hotelTrees"]
    trees = [["broadleaf", x_tree, y_tree, height] for x_tree, y_tree, height in planted]
    for i in np.nonzero((away > reach[nearest]) & (height_at(x, y) > SHORE))[0]:
        if cv2.pointPolygonTest(square, (float(x[i]), float(y[i])), True) > -2:
            continue  # the trees at Torget are in the settings, with their heights
        if any(np.hypot(x[i] - tree[1], y[i] - tree[2]) < 4.2 for tree in trees):
            continue
        in_park = any(w < x[i] < e and s < y[i] < n for w, s, e, n in WOODS)
        height = rng.uniform(11, 17) if in_park else rng.uniform(4, 8)
        kind = "birch" if rng.random() < .15 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
        if len(trees) == MAX_TREES:
            break
    return trees


def _photo(canvas, place):
    """The photo of 18 May 1964 on a canvas, and where it is known."""
    picture = read_image(PHOTO, cv2.IMREAD_GRAYSCALE)
    scale = canvas.scale * place["pixel"]
    transform = np.array([[scale, 0, (place["west"] - canvas.west) * canvas.scale],
                          [0, scale, (canvas.north - place["north"]) * canvas.scale]], "f4")
    size = canvas.width, canvas.height
    known = cv2.warpAffine((picture > 0).astype("f4"), transform, size)
    return cv2.warpAffine(blur(picture.astype("f4"), 1), transform, size), known


def add_horten_town(scene):
    """Add the tile, its houses and its trees to the scene, and write its pictures."""
    config = town_config()
    west, south, east, north = config["area"]
    rng = np.random.default_rng(1958)
    terrain = _terrain(config)
    grid = terrain.tile(west, south, east, north)
    neighbours = [tile for tile in scene["westTiles"]
                  if tile["picture"] in ("north6", "north9") and not tile.get("fine")]
    join_seams(grid, [scene["wideTerrain"], *neighbours])
    scene["westTiles"].append(dict(grid, picture=NAME, setts=True))

    canvas, paved = _write_mask(config)
    photo, known = _photo(canvas, config["photo"])
    boxes = _boxes(config)
    hidden = canvas.draw_polygons(_outlines(boxes, 1.2, True)) > 127
    colours = photo_colours(photo, hidden | (known < .5), paved, rng)
    colours = paint_lawns(colours, canvas, config["lawns"], TOWN_LAWN, np.clip((paved - .35) / .1, 0, 1))
    image = cv2.cvtColor(np.clip(colours, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{NAME}.jpg", image, 80)
    near_houses = canvas.draw_polygons(_outlines(boxes, 2.2, True)) > 127
    # what is dark on paved ground is a car
    trees = _find_trees(canvas, photo, (known > .9) & ~near_houses & (paved < .5), terrain.drawn, rng)

    def is_outside(x, y):
        # trees on the edge itself belong to the town, or they would pile up each time it is drawn
        return not (west <= x <= east and south <= y <= north)

    for name in ("distantTrees", "wideTrees", "westTrees"):
        first = 1 if name == "westTrees" else 0  # these begin with their kind
        scene[name] = [tree for tree in scene[name] if is_outside(*tree[first:first + 2])]
    scene["westTrees"] += trees
    scene["farHouses"] = [house for house in scene["farHouses"] if is_outside(*house[:2])] + config["houses"]
    scene["hortenStreets"] = config["streets"] + streets_for_page(read_config("north")["streets"])
    scene["hortenSquare"] = config["square"]
    print(f"{len(config['houses'])} houses and {len(trees)} trees around Torget in Horten")


def run():
    """Draw the town again in the scene that is there, without the rest of the landscape."""
    scene = read_json(DATA / "scene.json")
    scene["westTiles"] = [tile for tile in scene["westTiles"] if tile["picture"] != NAME]
    add_horten_town(scene)
    clear_houses(scene)
    write_json(DATA / "scene.json", scene)
