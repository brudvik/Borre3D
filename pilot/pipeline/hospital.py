"""Step ``hospital``: data/hospital-land.json, and the pictures of the ground around Horten sykehus.

The hill Braarudåsen with the drive, the two yards, the lawn and the pond. Everything in config/hospital.json was traced
in the aerial photo of 18 May 1964 (norgeibilder.no), and compared with Widerøe's colour photos of 1960 and 1964. The
tile lies on top of ``north11``, which gives the heights, and its picture is the start of the picture here.
"""
import cv2
import numpy as np

from .files import read_config, read_image, read_json, terrain_grid, unpack_heights, write_json, write_jpeg
from .lystlunden import _outline, _rounded
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur, noise
from .road_mask import edge_distance, tile_road_channels, write_road_mask
from .roads import ASPHALT, Road
from .terrain_lattice import dig_ponds
from .west_terrain import dense, sample_raster

UNDER = "north11"  # the tile below this one
SPACING = 1.25  # metres between the points of the terrain
SCALE = 4  # pixels for each metre of the picture
STITCH = 7  # metres from the border where the ground meets the tile below
MOWN = .2  # in the blue channel, where the page draws short grass
ASPHALT_TONE = np.array([128, 128, 129], "f4")  # Lab
LAWN = np.array([112, 113, 150], "f4")
HEATH = np.array([92, 130, 146], "f4")
ROCK = np.array([112, 141, 136], "f4")  # the hill is of reddish rock, which shows where it was blasted
EDGING = np.array([172, 128, 133], "f4")


def _photo(config, canvas):
    """The photo of 1964 as grey tones, on a canvas."""
    photo = config["photo"]
    path = AERIAL_SCREENSHOTS / "horten_1964" / photo["name"]
    cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE).astype("f4")
    scale = photo["pixel"] * canvas.scale
    move = np.array([[scale, 0, (photo["west"] - canvas.west) * canvas.scale],
                     [0, scale, (canvas.north - photo["north"]) * canvas.scale]], "f4")
    return cv2.warpAffine(cut, move, canvas.shape[::-1], flags=cv2.INTER_AREA)


def _houses(area):
    """The boxes of the houses here."""
    west, south, east, north = area
    boxes = [(*house[:5], 6) for house in read_json(DATA / "scene.json")["farHouses"]]
    replaced = []
    for file in sorted((DATA / "horten").glob("*.json")):
        record = read_json(file)
        replaced += record.get("replaces", [])
        boxes += [(*building["box"][:5], building["box"][6]) for building in record["buildings"]]
    return [box for box in boxes if west - 9 < box[0] < east + 9 and south - 9 < box[1] < north + 9
            and not any(np.hypot(box[0] - x, box[1] - y) < 1 for x, y in replaced)]


def _roads(config):
    return [Road(name, line, width, surface) for name, line, width, surface in config["roads"]]


def plane(points, x, y):
    """The height of the plane through three points."""
    a, b, c = np.linalg.solve([[px, py, 1] for px, py, _ in points], [height for *_, height in points])
    return a * x + b * y + c


def shape_ground(config, canvas, under=UNDER):
    """Heights from the tile below, with level yards, even roads and the pond."""
    below = next(tile for tile in read_json(DATA / "scene.json")["westTiles"] if tile["picture"] == under)
    rough = unpack_heights(below) / 100.
    x, y = canvas.grid()
    columns, rows = (x - below["x0"]) / below["d"], (below["y0"] - y) / below["d"]
    heights = cv2.remap(rough.astype("f4"), columns.astype("f4"), rows.astype("f4"), cv2.INTER_LINEAR)
    before = heights.copy()
    for road in _roads(config):
        if road.name == "path":
            continue
        points, _ = dense(road.line)
        level = blur(sample_raster(before, points[:, 0], points[:, 1], canvas).astype("f4")[None], 9)[0]
        away = np.hypot(x[..., None] - points[::3, 0], y[..., None] - points[::3, 1])
        nearest = away.argmin(-1)
        share = np.clip((road.width / 2 + 3.2 - away.min(-1)) / 2.6, 0, 1)
        heights = heights * (1 - share) + level[::3][nearest] * share
    for part in config["level"]:
        inside = (canvas.polygon(part["outline"]) > .5).astype(np.uint8)
        share = np.clip(1 - cv2.distanceTransform(1 - inside, cv2.DIST_L2, 5) / 2.2, 0, 1)
        heights = heights * (1 - share) + (plane(part["plane"], x, y) if "plane" in part else part["height"]) * share
    dig_ponds(heights, canvas, config["ponds"])
    return heights


def ground_tile(config, canvas, heights, under=UNDER):
    """The terrain as a grid whose border meets the tile below."""
    west, south, east, north = config["tile"]["area"]
    below = next(tile for tile in read_json(DATA / "scene.json")["westTiles"] if tile["picture"] == under)
    rough = unpack_heights(below) / 100.
    x, y = np.meshgrid(np.arange(west, east + .01, SPACING), np.arange(north, south - .01, -SPACING))
    drawn = cv2.remap(rough.astype("f4"), ((x - below["x0"]) / below["d"]).astype("f4"),
                      ((below["y0"] - y) / below["d"]).astype("f4"), cv2.INTER_LINEAR)
    border = np.minimum(np.minimum(x - west, east - x), np.minimum(y - south, north - y))
    share = np.clip(border / STITCH, 0, 1)
    share = share * share * (3 - 2 * share)
    shaped = sample_raster(heights, x, y, canvas)
    return dict(terrain_grid(west, north, x.shape[1], x.shape[0], SPACING, shaped * share + drawn * (1 - share)),
                picture=config["tile"]["name"])


def ground_mask(config):
    """The road mask: the drive, the paths, the yards, and the mown lawns."""
    west, south, east, north = config["tile"]["area"]
    canvas = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    channels = tile_road_channels(_roads(config), west, south, east, north, 2).copy()
    for yard in config["yards"]:
        channel = 1 if yard["surface"] == ASPHALT else 2
        channels[..., channel] = np.maximum(channels[..., channel], edge_distance(canvas.polygon(yard["outline"]), 2))
    # no grass grows through the floors of the basement
    for outline in config["floors"]:
        channels[..., 2] = np.maximum(channels[..., 2], edge_distance(canvas.polygon(outline), 2))
    mown = canvas.draw_polygons(config["lawns"]) > 127
    channels[mown & (channels[..., 1:].max(-1) < .3), 0] = MOWN
    return channels


def ground_colours(config, canvas, channels, rng, photo, under=UNDER):
    """The ground in colour: the picture of the tile below, painted where we know more."""
    west, south, east, north = config["tile"]["area"]
    below = next(tile for tile in read_config("north")["tiles"] if tile["name"] == under)["area"]
    picture = read_image(DATA / f"ground-{under}.jpg")
    scale = picture.shape[1] / (below[2] - below[0])
    part = picture[round((below[3] - north) * scale):round((below[3] - south) * scale),
                   round((west - below[0]) * scale):round((east - below[0]) * scale)]
    lab = cv2.cvtColor(cv2.resize(part, canvas.shape[::-1], interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2LAB)
    lab = lab.astype("f4")
    photo = blur(photo, 1.6)
    relief = np.clip((photo - blur(photo, 60)) / 70, -1, 1)[..., None]

    def lay(weight, colour, depth):
        weight = weight[..., None].astype("f4")
        return lab * (1 - weight) + (colour + relief * np.array([depth, 0, 0], "f4")) * weight

    border = blur(canvas.polygon([[west + 6, south + 6], [east - 6, south + 6], [east - 6, north - 6],
                                  [west + 6, north - 6]]), 10)
    patches = np.clip(noise(rng, canvas.shape, 26, 60) / 60 + .5, 0, 1)
    lab = lay(blur(canvas.draw_polygons(config["heath"]) / 255., 10) * border * (.3 + .5 * patches), HEATH, 34)
    lab = lay(blur(canvas.draw_polygons(config["lawns"]) / 255., 3) * .85, LAWN, 9)
    for rock in config["rock"]:
        lab = lay(blur(canvas.stroke(rock["line"], rock["width"]), 3), ROCK, 26)
    paved = cv2.resize(channels[..., 1:].max(-1), canvas.shape[::-1], interpolation=cv2.INTER_LINEAR)
    lab = lay(np.clip((paved - .42) / .1, 0, 1), ASPHALT_TONE, 7)
    for pond in config["ponds"]:
        rim = blur(canvas.stroke([*pond["outline"], pond["outline"][0]], 1.1), 1)
        lab = lay(rim, EDGING, 6)
    lab[..., 0] += noise(rng, canvas.shape, .8, 5)
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def grove_plants(config, channels, rng, photo):
    """Trees and bushes in the groves, most of them where the photo is dark."""
    west, south, east, north = config["tile"]["area"]
    canvas = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    photo = blur(photo, 2.4)
    houses = canvas.draw_polygons([_outline(box, 2.6) for box in _houses(config["tile"]["area"])]) > 127
    closed = houses | (channels[..., 1:].max(-1) > .28)
    closed |= canvas.draw_polygons([pond["outline"] for pond in config["ponds"]]) > 127
    trees, bushes = [], []
    for grove in config["groves"]:
        outline = np.array(grove["outline"], "f4")
        inside = canvas.polygon(outline) > .5
        limit = np.quantile(photo[inside & ~closed], grove["darker"])
        step, (low, high) = grove["spacing"], grove["height"]
        for i, x in enumerate(np.arange(outline[:, 0].min(), outline[:, 0].max(), step * .87)):
            for y in np.arange(outline[:, 1].min() + (i % 2) * step / 2, outline[:, 1].max(), step):
                px, py = x + rng.uniform(-.4, .4) * step, y + rng.uniform(-.4, .4) * step
                column, row = int((px - west) * 2), int((north - py) * 2)
                if not (0 <= row < inside.shape[0] and 0 <= column < inside.shape[1]):
                    continue
                if not inside[row, column] or closed[row, column] or photo[row, column] > limit:
                    continue
                height = round(float(rng.uniform(low, high)), 1)
                chance = rng.random()
                kind = "birch" if chance < .3 else "spruce" if chance < .38 and height > 5 else "broadleaf"
                place = [round(float(px), 1), round(float(py), 1), height]
                if height < 3.6:
                    bushes.append(["bush", *place[:2], round(height * .62, 1)])
                else:
                    trees.append([kind, *place])
    return trees, bushes


def run():
    """Write the terrain, the plants, the picture of the ground and the road mask."""
    config = read_config("hospital")
    for pond in config["ponds"]:
        line = _rounded(pond["outline"])[::2]
        # no point twice, or a side would have no direction
        pond["outline"] = [point for point, after in zip(line, line[1:] + line[:1]) if point != after]
    rng = np.random.default_rng(1954)
    name, (west, south, east, north) = config["tile"]["name"], config["tile"]["area"]
    raster = Canvas(west, north, 1, east - west, north - south)
    heights = shape_ground(config, raster)
    channels = ground_mask(config)
    write_road_mask(DATA / f"road-mask-{name}.jpg", (channels * 255).astype(np.uint8))
    canvas = Canvas(west, north, SCALE, (east - west) * SCALE, (north - south) * SCALE)
    write_jpeg(DATA / f"ground-{name}.jpg", ground_colours(config, canvas, channels, rng, _photo(config, canvas)), 80)
    half = Canvas(west, north, 2, (east - west) * 2, (north - south) * 2)
    trees, bushes = grove_plants(config, channels, rng, _photo(config, half))
    write_json(DATA / "hospital-land.json", dict(
        tiles=[ground_tile(config, raster, heights)], bridges=[], trees=trees, bushes=bushes, verges=[], fences=[],
        poleLines=[], bushRows=config["bushRows"],
        ponds=config["ponds"]))
    print(f"{len(trees)} trees and {len(bushes)} bushes around the hospital")
