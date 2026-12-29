"""The east side of the fjord, where the ferry goes: Bastøy, Jeløya and Moss as they were about 1960.

The terrain is Kartverket's laser model of today. The houses are those on today's map that can be seen in the aerial
photo of Moss from 1960, or on Jeløya in the one from 1955. Those around the ferry quay were measured one by one.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .files import read_config, read_json, terrain_grid, write_jpeg, write_json
from .landscape_houses import fitted_box
from .moss_photo import EAST_SHORE, colour_photo, compose
from .paths import DATA, INPUTS
from .projection import lat_lon_to_local
from .raster import Canvas, blur
from .road_mask import tile_road_channels, write_road_mask
from .roads import Road
from .terrain_seams import join_seams

# The height models: metres between the points, and the middle of the north-western one.
MODEL_STEP, MODEL_WEST, MODEL_NORTH = 20, 3010., 11990.

# Three grids, from the finest to the coarsest: west, south, east, north, and metres between the points.
HARBOUR = 11415, 4305, 11615, 4800
TOWN = 10300, 3500, 13000, 5900
SHORE = 3120, -5880, 14880, 11880
SEA_BED = -2.4
SMALLEST_ISLAND = 8  # points; anything smaller in the model is noise

# Kinds of buildings on today's map that are too small, or too new.
LEFT_OUT = {"garage", "garages", "shed", "carport", "roof", "construction", "kiosk", "toilets", "service",
            "kindergarten",
            "greenhouse", "apartments", "terrace"}
MOST_TREES = 3500
SMALLEST_HOUSE, LARGEST_HOUSE = 48, 1400  # square metres
WALLS = ["#d2d0c8", "#cfcdc4", "#cbc8bc", "#c9b98c", "#c8ad78", "#c6c1ae", "#8a4a3c", "#b9b3a4"]


def _heights():
    """The bare ground every 20 metres with the sea bed, and the height of what grows or stands on it."""
    ground, surface = (np.array(Image.open(INPUTS / f"{name}-20m-east.tif")).astype("f4")
                       for name in ("terrain", "surface"))
    known = np.isfinite(ground) & (ground > -50) & (ground < 400)
    land = known & (ground > .4)
    _, labels, stats, _ = cv2.connectedComponentsWithStats(land.astype(np.uint8))
    land &= stats[labels, 4] >= SMALLEST_ISLAND
    top = np.where(np.isfinite(surface) & (surface > -50) & (surface < 450), surface, 0)
    above = np.where(land, np.clip(top - ground, 0, 30), 0)
    return np.where(land, ground, SEA_BED), above.astype("f4"), land


def _at(values, x, y):
    """Values of a 20 metre raster at points in metres."""
    columns = ((np.asarray(x) - MODEL_WEST) / MODEL_STEP).astype("f4")
    rows = ((MODEL_NORTH - np.asarray(y)) / MODEL_STEP).astype("f4")
    return cv2.remap(values.astype("f4"), columns, rows, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def _points(area, step):
    """The x and y of all points of a grid."""
    west, south, east, north = area
    return np.meshgrid(np.arange(west, east + .1, step, "f8"), np.arange(north, south - .1, -step, "f8"))


def _grid(area, step, heights):
    """A grid as in scene.json."""
    rows, columns = heights.shape
    return terrain_grid(area[0], area[3], columns, rows, step, heights)


def _harbour_heights(config, ground, x, y):
    """The quays had one level. The fronts are built in the web page, a little higher."""
    west, south, east, north = HARBOUR
    canvas = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    land = canvas.polygon(config["land"])
    inside = cv2.remap(land, ((x - west) * 2).astype("f4"), ((north - y) * 2).astype("f4"), cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REPLICATE)
    level = config["quayLevel"] - .08
    inland = np.clip((x - 11545) / 60, 0, 1) * np.clip((y - 4600) / 40, 0, 1)
    height = level + (np.maximum(_at(ground, x, y), level) - level) * inland
    return np.where(inside > .5, height, SEA_BED)


def _stood_then(photo, known, box):
    """Look for a roof lighter or darker than what is around it, with a shadow beside it. Also returns how light."""
    x, y, heading, length, width = box
    cos, sin = np.cos(heading), np.sin(heading)

    def sample(east, north):
        columns, rows = (np.float32([values]) for values in EAST_SHORE.fractions(east, north))
        return cv2.remap(photo, columns, rows, cv2.INTER_LINEAR)[0]

    column, row = EAST_SHORE.pixel((x, y))
    if not (0 <= column < EAST_SHORE.width and 0 <= row < EAST_SHORE.height) or known[row, column] < .5:
        return False, 0
    u, v = np.meshgrid(np.linspace(-.34, .34, 6) * length, np.linspace(-.34, .34, 5) * width)
    roof = np.median(sample((x + u * cos - v * sin).ravel(), (y + u * sin + v * cos).ravel()))
    turn = np.linspace(0, 2 * np.pi, 24, endpoint=False)
    a, b = (length / 2 + 3.5) * np.cos(turn), (width / 2 + 3.5) * np.sin(turn)
    around = sample(x + a * cos - b * sin, y + a * sin + b * cos)
    middle = np.median(around)
    shadow = middle - np.percentile(around, 8)
    return (roof - middle > 9 and shadow > 12) or roof - middle > 22 or (shadow > 28 and roof > middle - 4), roof


def _houses(config, outlines, photo, known, rng):
    """Houses as in ``farHouses``, without those that stand where the harbour was measured."""
    found = []
    for kind, outline in outlines:
        if kind in LEFT_OUT:
            continue
        box = fitted_box(outline)
        x, y, heading, length, width = box
        area = length * width
        in_harbour = HARBOUR[0] - 20 < x < HARBOUR[2] + 5 and HARBOUR[1] < y < HARBOUR[3] + 5
        if in_harbour or not SMALLEST_HOUSE < area < LARGEST_HOUSE or width < 5 or length > 80:
            continue
        stood, roof = _stood_then(photo, known, box)
        if not stood:
            continue
        is_large = area > 240
        top = rng.uniform(8.5, 12) if is_large else rng.uniform(6.2, 8.8)
        found.append([round(float(x), 1), round(float(y), 1), round(float(heading), 3), round(float(length), 1),
                      round(float(width), 1), int(np.clip(roof, 40, 220)), round(float(top), 1),
                      WALLS[rng.integers(len(WALLS))], "flat" if is_large and rng.random() < .3 else None, "house"])
    return config["houses"] + found


def _outlines():
    """Kind and outline in metres of every building on today's map."""
    return [(kind, np.array([lat_lon_to_local(*point) for point in outline]))
            for kind, outline in read_json(INPUTS / "houses-moss-osm.json")]


def _trees(photo, known, woods, land, houses, rng):
    """Dark, round spots of the photo in gardens and along roads: x, y and height."""
    dark = blur(photo, 1.1)
    around = blur(photo, 9)
    tops = (dark == minimum_filter(dark, size=7)) & (dark < around - 13) & (known > .9)
    rows, columns = np.nonzero(tops)
    x = EAST_SHORE.west + (columns + .5) / EAST_SHORE.scale
    y = EAST_SHORE.north - (rows + .5) / EAST_SHORE.scale
    west, south, east, north = HARBOUR
    keep = _resample(woods, EAST_SHORE)[rows, columns] < .3
    keep &= _resample(land, EAST_SHORE)[rows, columns] > .95
    keep &= ~((x > west - 60) & (x < east) & (y > south) & (y < north))
    x, y = x[keep], y[keep]
    boxes = np.array([house[:5] for house in houses])
    # a spot beside a wall is the shadow of the house
    away, nearest = cKDTree(boxes[:, :2]).query(np.c_[x, y])
    free = away > boxes[nearest, 3:5].max(1) / 2 + 4
    x, y = x[free], y[free]
    chosen = rng.permutation(len(x))[:MOST_TREES]
    return [[round(float(x[i])), round(float(y[i])), int(rng.integers(5, 12)), 0] for i in chosen]


def _woods(above, land, outlines):
    """How much of the ground is wood, from 0 to 1, every 20 metres. High houses in a town are no wood."""
    built = Canvas(MODEL_WEST - 10, MODEL_NORTH + 10, .2, land.shape[1] * 4, land.shape[0] * 4)
    houses = built.draw_polygons([outline for _, outline in outlines]).astype("f4") / 255
    houses = blur(cv2.resize(houses, land.shape[::-1], interpolation=cv2.INTER_AREA), 2)
    share = blur((above > 5).astype("f4"), 1.6) * np.clip((.13 - houses) / .06, 0, 1)
    return np.clip((share - .42) / .2, 0, 1) * land


def _shore_picture(woods, land, photo, known, rng):
    """The colours of the wide grid, one pixel for every 20 metres."""
    height, width = land.shape
    x, y = np.meshgrid(MODEL_WEST + MODEL_STEP * np.arange(width), MODEL_NORTH - MODEL_STEP * np.arange(height))
    fields = cv2.resize(rng.random((height // 9, width // 9)).astype("f4"), (width, height),
                        interpolation=cv2.INTER_NEAREST)[..., None]
    colour = np.array([104, 118, 72], "f4") * (1 - fields) + np.array([138, 134, 92], "f4") * fields
    town = colour_photo(photo, _resample(woods, EAST_SHORE), known)
    small = cv2.blur(town, (int(MODEL_STEP * EAST_SHORE.scale),) * 2)
    columns, rows = (values.astype("f4") for values in EAST_SHORE.fractions(x, y))
    seen = cv2.remap(known, columns, rows, cv2.INTER_LINEAR, borderValue=0)[..., None]
    colour = colour * (1 - seen) + cv2.remap(small, columns, rows, cv2.INTER_LINEAR) * seen
    wood = np.array([50, 66, 42], "f4") * (1 + rng.normal(0, .09, land.shape))[..., None]
    colour = colour * (1 - woods[..., None]) + wood * woods[..., None]
    beach = (blur(land.astype("f4"), 1) < .72)[..., None]
    return np.where(beach, colour * .55 + np.array([134, 124, 108], "f4") * .45, colour), town


def _resample(values, canvas):
    """A 20 metre raster on a finer canvas."""
    return _at(values, *canvas.grid())


def _write_picture(name, colour, quality=82):
    """Save a picture of the ground given as red, green and blue."""
    write_jpeg(DATA / f"ground-{name}.jpg", np.clip(colour[..., ::-1], 0, 255).astype(np.uint8), quality)


def _write_harbour(config, woods):
    """The road mask and the ground at the ferry quay, two pixels for each metre."""
    west, south, east, north = HARBOUR
    canvas = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    roads = [Road("moss", line, width, surface) for line, width, surface in config["roads"]]
    channels = tile_road_channels(roads, *HARBOUR)
    write_road_mask(DATA / "road-mask-moss.jpg", (channels * 255).astype(np.uint8))
    photo, known = compose(canvas, config["harbourPhotos"])
    _write_picture("moss", colour_photo(photo, _resample(woods, canvas), known, is_close=True), 86)


def run():
    """Write data/east.json and the pictures of the ground on the east side of the fjord."""
    config = read_config("moss")
    rng = np.random.default_rng(60)
    ground, above, land = _heights()
    outlines = _outlines()
    woods = _woods(above, land, outlines)
    raised = ground + woods * np.clip(blur(above, 1), 0, 16) * .8
    photo, known = compose(EAST_SHORE, config["photos"])
    shore, town = _shore_picture(woods, land, photo, known, rng)
    _write_picture("east", shore)
    west, south, east, north = TOWN
    scale = EAST_SHORE.scale
    left, upper = int((west - EAST_SHORE.west) * scale), int((EAST_SHORE.north - north) * scale)
    height, width = int((north - south) * scale), int((east - west) * scale)
    _write_picture("moss-town", town[upper:upper + height, left:left + width], 78)
    _write_harbour(config, woods)
    grids = {}
    for name, area, step in (("shore", SHORE, 60), ("town", TOWN, 20)):
        grids[name] = _grid(area, step, _at(raised, *_points(area, step)))
    harbour = _grid(HARBOUR, 2.5, _harbour_heights(config, ground, *_points(HARBOUR, 2.5)))
    join_seams(grids["town"], [grids["shore"]])
    join_seams(harbour, [grids["town"]])
    houses = _houses(config, outlines, photo, known, rng)
    trees = _trees(photo, known, woods, land, houses, rng)
    harbour = dict(harbour, picture="moss")
    write_json(DATA / "east.json", {**grids, "harbour": harbour, "houses": houses, "trees": trees})
    print(f"{len(houses)} houses and {len(trees)} trees on the east side of the fjord")
