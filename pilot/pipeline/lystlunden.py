"""Step ``lystlunden``: data/lystlunden-land.json, and the pictures of the ground from Lystlunden to the canal.

The park with its two sports grounds, the churchyard, the canal and the wood on the other side of it. Everything in
config/lystlunden.json was traced in the aerial photo of 18 May 1964 (norgeibilder.no). The step runs after
``horten-town``, whose tile ends in the middle of the stadium: these tiles lie on top of it.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, read_json, write_json, write_jpeg
from .gravestones import find_graves
from .horten_streets import town_config, town_streets
from .horten_town import LAWN, TOWN_LAWN, UP_TO_PATH, mow, paint_lawns, photo_colours
from .lystlunden_terrain import AREA, canal_banks, lystlunden_ground
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur, noise, smooth_line
from .road_mask import edge_distance, tile_road_channels, write_road_mask
from .roads import GRAVEL, Road
from .stadium_ground import bank_masks, cinder_outlines, inner_edge, rail_line
from .terrain_lattice import Lattice
from .terrain_seams import areas_beside, join_seams
from .west_terrain import dense, sample_raster

SPACING = 2.5  # metres between the points of the terrain
FINE = 1.25  # the same around the stadium
SCALE = 2  # pixels for each metre of the pictures
PALE_GROUND = 176  # in the photo, open ground lighter than this is bare
SHADOW = -.45, .6  # metres of shadow to the east and north for each metre of height
GREY = np.array([138, 127, 120], "f4")  # Lab. The page paints gravel grey where the ground is bluer than it is red
CLAY = np.array([136, 155, 157], "f4")
COAL = np.array([44, 127, 124], "f4")
PITCH = np.array([150, 130, 138], "f4")  # the gravel pitch, pale in the colour photos of 1969 and 1970
FOREST_FLOOR = np.array([84, 124, 142], "f4")
SEA_FLOOR = np.array([112, 126, 136], "f4")
GRAVES = np.array([126, 124, 140], "f4")
WIDE = Canvas(AREA.west, AREA.north, SCALE, AREA.width * SCALE, AREA.height * SCALE)


def _photo(config):
    """The photo as grey tones from 0 to 255. The sharpest cut that covers a place is used."""
    image = np.zeros(WIDE.shape, "f4")
    for name, west, north, pixel in config["photos"]:
        path = AERIAL_SCREENSHOTS / "horten_1964" / name
        cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE).astype("f4")
        scale = pixel * SCALE
        transform = np.array([[scale, 0, (west - WIDE.west) * SCALE], [0, scale, (WIDE.north - north) * SCALE]], "f4")
        known = cv2.warpAffine(np.ones_like(cut), transform, WIDE.shape[::-1], flags=cv2.INTER_NEAREST) > 0
        image = np.where(known, cv2.warpAffine(blur(cut, .4 / scale), transform, WIDE.shape[::-1]), image)
    return image


def _houses():
    """The boxes of all houses: those with files, and the simple ones far from the village."""
    boxes = [(*house[:5], house[6] if len(house) > 6 else 5) for house in read_json(DATA / "scene.json")["farHouses"]]
    for file in sorted((DATA / "horten").glob("*.json")):
        boxes += [(*building["box"][:5], building["box"][6]) for building in read_json(file)["buildings"]]
    west, east = AREA.west, AREA.west + AREA.width
    return [box for box in boxes if west < box[0] < east and AREA.north - AREA.height < box[1] < AREA.north]


def _outline(box, margin, reach=0):
    """The corners of a house, perhaps with its shadow."""
    x, y, angle, length, width, high = box
    cos, sin = np.cos(angle), np.sin(angle)
    half, across = length / 2 + margin, width / 2 + margin
    corners = [(x + cos * u * half - sin * v * across, y + sin * u * half + cos * v * across)
               for u in (-1, 1) for v in (-1, 1)]
    moved = [(a + SHADOW[0] * high * reach, b + SHADOW[1] * high * reach) for a, b in corners]
    return cv2.convexHull(np.array(corners + moved, "f4"))[:, 0]


def _roads(config):
    """The roads and paths here, and the streets of the town that reach the tiles, without its old paths in the park."""
    own = [Road(name, line, width, surface) for name, line, width, surface in config["roads"]]
    own += [Road("churchyard", line, width, GRAVEL) for line, width in config["churchyardPaths"]]
    park = np.array(config["park"], "f4")

    def is_replaced(road):
        x, y = road.line[0]
        return road.name == "path" and cv2.pointPolygonTest(park, (float(x), float(y)), True) > -2

    return own + [road for road in town_streets() if not is_replaced(road)]


def _mask(config, tile, roads):
    """The road mask of a tile: streets, paths, yards, the track and the mown fields."""
    west, south, east, north = tile["area"]
    canvas = Canvas(west, north, SCALE, (east - west) * SCALE, (north - south) * SCALE)
    channels = tile_road_channels(roads, west, south, east, north, SCALE)
    outer, grass = cinder_outlines(config["stadium"])
    yards = [canvas.polygon(outline) for outline, kind in config["yards"] if kind != "coal"]
    yards += [canvas.polygon(outer) * (1 - canvas.polygon(grass)), bank_masks(canvas, config["stadium"])]
    for yard in yards:
        channels[..., 2] = np.maximum(channels[..., 2], edge_distance(yard, SCALE))
    mow(channels, canvas, [grass, *config["mown"]])
    mow(channels, canvas, town_config()["lawns"], UP_TO_PATH)
    return channels


def _paint(lab, weight, colour, keep=.35):
    """Lay a colour over the ground, with a little of the light and dark that was there."""
    weight = weight[..., None]
    lit = colour + (lab - blur(lab, 12)) * np.array([keep, 0, 0], "f4")
    return (lab * (1 - weight) + lit * weight).astype("f4")


def _colours(config, sea, rng):
    """The ground in colour (Lab, float) for the whole area."""
    photo = _photo(config)
    boxes = _houses()
    hidden = WIDE.draw_polygons([_outline(box, 1.2, 1) for box in boxes]) > 127
    roads = np.maximum.reduce([WIDE.stroke(road.line, road.width) for road in _roads(config)])
    lab = photo_colours(photo, hidden, roads * .5, rng, PALE_GROUND)
    woods = [grove["outline"] for grove in config["groves"]]
    shade = blur(WIDE.draw_polygons(woods) / 255., 6) * .55
    patches = np.clip(noise(rng, photo.shape, 9, 12) + .5, 0, 1).astype("f4")
    lab = _paint(lab, shade * (.6 + .8 * patches).clip(0, 1), FOREST_FLOOR)
    churchyard = WIDE.polygon(config["churchyard"])
    lab = _paint(lab, churchyard * .5, GRAVES, .9)
    outer, grass = cinder_outlines(config["stadium"])
    lab = _paint(lab, WIDE.polygon(grass) * .8, LAWN, .5)
    lab = paint_lawns(lab, WIDE, config["mown"], .7)
    gravel = WIDE.draw_polygons([outline for outline, kind in config["yards"] if kind == "gravel"]) / 255.
    lab = paint_lawns(lab, WIDE, town_config()["lawns"], TOWN_LAWN, np.maximum(roads, gravel).clip(0, 1))
    lab = _paint(lab, WIDE.polygon(outer) * (1 - WIDE.polygon(grass)), GREY)
    for outline, kind in config["yards"]:
        if kind != "gravel":
            lab = _paint(lab, blur(WIDE.polygon(outline), 1), {"clay": CLAY, "pitch": PITCH, "coal": COAL}[kind])
    lab[..., 0] += noise(rng, photo.shape, .8, 5)
    wet = blur(cv2.resize(sea.astype("f4"), WIDE.shape[::-1]), 3)[..., None]
    return lab * (1 - wet) + SEA_FLOOR * wet


def _is_navy(x, y):
    """Is a place on a tile of the step ``karljohansvern``, which plants its own trees?"""
    areas = (tile["area"] for tile in read_config("karljohansvern")["tiles"])
    return any(west < x < east and south < y < north for west, south, east, north in areas)


def _trees(config, sea, rng):
    """Trees in the groves and the wood, and in rows along the avenue: kind, metres east and north, and height."""
    boxes = _houses()
    outer, _ = cinder_outlines(config["stadium"])
    closed = [outer, *(outline for outline, _ in config["yards"]), *(pond["outline"] for pond in config["ponds"]),
              *config["clearings"]]
    # nobody planted on the banks
    closed.append(cv2.convexHull(np.array(rail_line(config["stadium"]), "f4"))[:, 0])
    taken = AREA.draw_polygons(closed + [_outline(box, 3) for box in boxes]) > 127
    taken = (cv2.dilate(taken.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) | (
        cv2.dilate(sea.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    for road in _roads(config):
        taken |= AREA.stroke(road.line, road.width + 3) > .3
    trees = []

    def plant(x, y, height):
        row, column = int(AREA.north - y), int(x - AREA.west)
        if not taken[row, column]:
            in_wood = x > 2120 or y > 4262
            chance = rng.random()
            kind = "oak" if chance < .55 else "broadleaf"
            if chance < .36:
                kind = "spruce" if in_wood and chance < .25 else "birch"
            trees.append([kind, round(float(x), 1), round(float(y), 1), round(float(rng.uniform(*height)), 1)])

    for grove in config["groves"]:
        outline = np.array(grove["outline"], "f4")
        (west, south), (east, north) = outline.min(0), outline.max(0)
        step = grove["spacing"]
        for i, x in enumerate(np.arange(west, east, step * .87)):
            for y in np.arange(south + (i % 2) * step / 2, north, step):
                px, py = x + rng.uniform(-.36, .36) * step, y + rng.uniform(-.36, .36) * step
                if rng.random() < grove["share"] and cv2.pointPolygonTest(outline, (float(px), float(py)), False) >= 0:
                    plant(px, py, grove["height"])
    for row in config["treeRows"]:
        points, _ = dense(row["line"])
        for x, y in points[2::round(row["spacing"])]:
            trees.append(["linden", round(float(x), 1), round(float(y), 1),
                          round(float(rng.uniform(*row["height"])), 1)])
    return [tree for tree in trees if not _is_navy(*tree[1:3])]


def _clear_scene(config):
    """Take the trees out of data/scene.json where the new ones stand. Write it only if something goes."""
    scene = read_json(DATA / "scene.json")
    park, gone = np.array(config["park"], "f4"), 0

    def is_new(x, y):
        for tile in config["tiles"]:
            west, south, east, north = tile["area"]
            if west <= x <= east and south <= y <= north:
                return not tile.get("overTown") or cv2.pointPolygonTest(park, (float(x), float(y)), False) >= 0
        return False

    for name, at in (("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)):
        kept = [item for item in scene[name] if not is_new(*item[at:at + 2])]
        gone += len(scene[name]) - len(kept)
        scene[name] = kept
    if gone:
        write_json(DATA / "scene.json", scene)
    print(f"{gone} trees taken out of scene.json")
    return scene


def _tiles(config, heights, graded, scene):
    """The terrain of every tile, with even seams, and a finer one around the stadium."""
    areas = np.array([tile["area"] for tile in config["tiles"]])

    def height_at(x, y):
        return sample_raster(heights, x, y, AREA)

    lattice = Lattice([*areas[:, :2].min(0), *areas[:, 2:].max(0)], SPACING, height_at)
    lattice.even_roads(graded)
    x, y = config["stadium"]["middle"]
    tiles = [dict(lattice.fine_tile(x - 5, y + 4, 100, FINE), picture="lystlunden2", fine=True)]
    town = [tile for tile in scene["westTiles"] if tile["picture"] == "horten1"]
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, [scene["wideTerrain"]], keep=[*others, [1450, 3226, 2082, 4008]])
        join_seams(grid, town, keep=others, margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles


def _rounded(outline):
    """A closed line with its corners rounded."""
    middle = (np.array(outline[0]) + outline[-1]) / 2
    return np.round(smooth_line([middle, *outline, middle])[:-1:2], 1).tolist()


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config = read_config("lystlunden")
    rng = np.random.default_rng(1904)
    heights, sea, graded = lystlunden_ground()
    colours = _colours(config, sea, rng)
    roads = _roads(config)
    for tile in config["tiles"]:
        west, south, east, north = tile["area"]
        channels = _mask(config, tile, roads)
        write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
        part = colours[(WIDE.north - north) * SCALE:(WIDE.north - south) * SCALE,
                       (west - WIDE.west) * SCALE:(east - WIDE.west) * SCALE]
        image = cv2.cvtColor(np.clip(part, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
        write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 78)
    scene = _clear_scene(config)
    tiles = _tiles(config, heights, graded, scene)
    trees = _trees(config, sea, rng)
    stadium = dict(config["stadium"], rail=rail_line(config["stadium"]).tolist(),
                   edge=inner_edge(config["stadium"]).tolist())
    write_json(DATA / "lystlunden-land.json", dict(
        tiles=tiles, bridges=[], trees=trees, verges=[], stadium=stadium,
        graves=find_graves(config, trees), banks=canal_banks(),
        ponds=[dict(name=pond["name"], level=pond["level"], outline=_rounded(pond["outline"]))
               for pond in config["ponds"]],
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    print(f"{len(tiles)} tiles and {len(trees)} trees from Lystlunden to the canal")
