"""Step ``folk-school``: data/folk-school-land.json, and the pictures of the ground around Horten folkeskole.

The two yards of the school, the open place in front of it with «Piken med frosken», and the streets around. Everything
in config/folk-school.json was traced in the aerial photo of 18 May 1964 (norgeibilder.no), and compared with Widerøe's
colour photo of 1960. The tile lies on top of ``north8``, ``north9`` and ``horten1``, which give the heights and the
picture outside the school.
"""
import cv2
import numpy as np

from .files import read_config, read_image, read_json, terrain_grid, unpack_heights, write_json, write_jpeg
from .paths import DATA
from .raster import Canvas, blur, noise
from .road_mask import edge_distance, write_road_mask
from .west_terrain import sample_raster

UNDER = "north8", "north9", "horten1"  # the tiles below this one, from west to east
SPACING = 1.25  # metres between the points of the terrain
SCALE = 4  # pixels for each metre of the picture
STITCH = 7  # metres from the border where the ground meets the tiles below
MOWN = .2  # in the blue channel, where the page draws short grass
STREET_TONE = np.array([128, 128, 129], "f4")  # Lab
SIDEWALK_TONE = np.array([146, 128, 131], "f4")
YARD_TONE = np.array([150, 129, 134], "f4")
LAWN = np.array([112, 113, 150], "f4")
SOIL = np.array([88, 132, 138], "f4")


def _tiles():
    """The tiles below, with what they cover as west, south, east and north."""
    tiles = {tile["picture"]: tile for tile in read_json(DATA / "scene.json")["westTiles"] if not tile.get("fine")}
    return [(tiles[name], (tiles[name]["x0"], tiles[name]["y0"] - (tiles[name]["ny"] - 1) * tiles[name]["d"],
                           tiles[name]["x0"] + (tiles[name]["nx"] - 1) * tiles[name]["d"], tiles[name]["y0"]))
            for name in UNDER]


def _heights_below(x, y):
    """The height of the ground in the tiles below, in metres."""
    heights = np.zeros(x.shape, "f4")
    for tile, (west, _, east, _) in _tiles():
        rough = (unpack_heights(tile) / 100.).astype("f4")
        found = cv2.remap(rough, ((x - tile["x0"]) / tile["d"]).astype("f4"),
                          ((tile["y0"] - y) / tile["d"]).astype("f4"), cv2.INTER_LINEAR)
        here = (x >= west) & (x <= east)
        heights[here] = found[here]
    return heights


def _pictures_below(kind, canvas):
    """The pictures of the tiles below as one, on a canvas."""
    whole = np.zeros((*canvas.shape, 3), np.uint8)
    for tile, (west, south, east, north) in _tiles():
        picture = read_image(DATA / f"{kind}-{tile['picture']}.jpg")
        scale = canvas.scale * (east - west) / picture.shape[1]
        move = np.array([[scale, 0, (west - canvas.west) * canvas.scale],
                         [0, scale, (canvas.north - north) * canvas.scale]], "f4")
        size = canvas.shape[::-1]
        found = cv2.warpAffine(picture, move, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        covered = canvas.polygon([[west, south], [east, south], [east, north], [west, north]]) > .5
        whole[covered] = found[covered]
    return whole


def _ground(config, canvas):
    """Heights from the tiles below, with even streets and yards, and a step at the wall along the sidewalk."""
    x, y = canvas.grid()
    heights = _heights_below(x, y)
    for outlines, sigma in (([part["outline"] for part in config["streets"]], 2.5), (config["smooth"], 5)):
        inside = (canvas.draw_polygons(outlines) > 127).astype("f4")
        # only what lies inside counts, or a bank beside the street would tilt it
        even = blur(heights * inside, sigma) / np.maximum(blur(inside, sigma), .02)
        share = blur(inside, .8) * inside
        heights = heights * (1 - share) + even * share
    wall = config["wall"]
    column = np.clip(np.minimum(x - wall["west"], wall["east"] - x) + .5, 0, 1)
    low, high = wall["gate"]
    column[(x > low) & (x < high)] = 0  # through the gate the ground rises evenly
    street, line, yard = (wall[name] for name in ("street", "line", "yard"))
    for near, far, level in ((street, line, street), (line, yard, yard)):
        beside = (y >= near) & (y < far)
        flat = sample_raster(heights, x, np.full(x.shape, level), canvas)
        heights = np.where(beside, heights * (1 - column) + flat * column, heights)
    return heights.astype("f4")


def _tile(config, canvas, heights):
    """The terrain as a grid whose border meets the tiles below."""
    west, south, east, north = config["tile"]["area"]
    x, y = np.meshgrid(np.arange(west, east + .01, SPACING), np.arange(north, south - .01, -SPACING))
    border = np.minimum(np.minimum(x - west, east - x), np.minimum(y - south, north - y))
    share = np.clip(border / STITCH, 0, 1)
    share = share * share * (3 - 2 * share)
    shaped = sample_raster(heights, x, y, canvas) * share + _heights_below(x, y) * (1 - share)
    return dict(terrain_grid(west, north, x.shape[1], x.shape[0], SPACING, shaped), picture=config["tile"]["name"])


def _canvas(config, scale):
    west, south, east, north = config["tile"]["area"]
    return Canvas(west, north, scale, round((east - west) * scale), round((north - south) * scale))


def _mask(config):
    """The road mask: the streets of asphalt, the yards of gravel, and the mown lawns."""
    canvas = _canvas(config, 2)
    below = _pictures_below("road-mask", canvas).astype("f4") / 255
    # of the roads below, only the street in the corner to the south-west is left
    kept = canvas.polygon(config["keepRoads"])[..., None]
    channels = below * kept + np.array([.3, 0, 0], "f4") * (1 - kept)
    for kind, channel in (("streets", 1), ("yards", 2)):
        for part in config[kind]:
            edge = edge_distance(canvas.polygon(part["outline"]), 2)
            channels[..., channel] = np.maximum(channels[..., channel], edge)
    channels[..., 2] = np.maximum(channels[..., 2], channels[..., 1])
    mown = canvas.draw_polygons(config["lawns"]) > 127
    channels[mown & (channels[..., 1:].max(-1) < .3), 0] = MOWN
    return channels


def _colours(config, canvas, rng):
    """The ground in colour: the pictures of the tiles below, painted where the photos show more."""
    west, south, east, north = config["tile"]["area"]
    lab = cv2.cvtColor(_pictures_below("ground", canvas), cv2.COLOR_BGR2LAB).astype("f4")
    inner = blur(canvas.polygon([[west + 3, south + 3], [east - 3, south + 3], [east - 3, north - 3],
                                 [west + 3, north - 3]]), 6)
    grain = noise(rng, canvas.shape, 9, 34)[..., None] * np.array([1, 0, 0], "f4")
    # the old yards were wider than the photo of 1964 shows, so what is left of them becomes grass first
    worn = np.clip((lab[..., 1] - 121) / 6, 0, 1) * inner
    grass = np.array([96, 118, 144], "f4") + grain
    lab = lab * (1 - worn[..., None]) + grass * worn[..., None]
    streets = [part["outline"] for part in config["streets"]]
    yards = [part["outline"] for part in config["yards"]]
    for outlines, colour, share in ((config["lawns"], LAWN, .85), (yards, YARD_TONE, 1), (streets, STREET_TONE, 1),
                                    (config["sidewalks"], SIDEWALK_TONE, .9), (config["beds"], SOIL, .7)):
        weight = (blur(canvas.draw_polygons(outlines) / 255., 1.2) * share * inner)[..., None].astype("f4")
        lab = lab * (1 - weight) + (colour + grain * .35) * weight
    lab[..., 0] += noise(rng, canvas.shape, .8, 5)
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def run():
    """Write the terrain, the picture of the ground and the road mask."""
    config = read_config("folk-school")
    rng = np.random.default_rng(1923)
    name, fine = config["tile"]["name"], _canvas(config, 2)
    write_road_mask(DATA / f"road-mask-{name}.jpg", (_mask(config) * 255).astype(np.uint8))
    write_jpeg(DATA / f"ground-{name}.jpg", _colours(config, _canvas(config, SCALE), rng), 80)
    write_json(DATA / "folk-school-land.json", dict(
        tiles=[_tile(config, fine, _ground(config, fine))], bridges=[], trees=[], bushes=[], verges=[], fences=[],
        poleLines=[], bushRows=[], ponds=[]))
