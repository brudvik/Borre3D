"""What the steps ``semb`` and ``glenne`` have in common: they read the aerial photo of 18 May 1964 at one pixel for
each metre, find the woods and the single trees in it, and paint the ground of their tiles after it."""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .aasgaardstrand_yards import add_yards
from .files import read_json, write_jpeg
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur
from .road_mask import clear_below_bridges, tile_road_channels, write_road_mask

SHADOW = -.65, .95  # east and north to the shadow in the photo, for each metre of height
BARE_GRAVEL = np.array([0, 131, 137], "f4")  # Lab, as the ground of the other tiles
WOOD_TONE, TREE_TONE = 96, 92  # in the photo, woods and single trees are darker than this


def read_photo(folder, photos, canvas):
    """The photo of 1964 as grey tones on a canvas. The last cut that covers a place is used."""
    image = np.zeros(canvas.shape, "f4")
    for name, west, north, pixel in photos:
        path = AERIAL_SCREENSHOTS / folder / name
        cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE).astype("f4")
        scale = pixel * canvas.scale
        move = np.array([[scale, 0, (west - canvas.west) * canvas.scale],
                         [0, scale, (canvas.north - north) * canvas.scale]], "f4")
        cut = blur(cut, max(.45 / scale, .3))
        known = cv2.warpAffine(np.ones_like(cut), move, canvas.shape[::-1], flags=cv2.INTER_NEAREST) > 0
        image = np.where(known, cv2.warpAffine(cut, move, canvas.shape[::-1]), image)
    return image


def _corners(box, margin=0., shift=(0, 0)):
    """The corners of a house in metres."""
    x, y, heading, length, width = box[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + shift[0] + cos * u * half - sin * v * across, y + shift[1] + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def hidden_by_houses(folder, canvas, simple=()):
    """Where the photo shows a house of a folder in ``data``, or a simple one, or its shadow."""
    boxes = [building["box"] for file in sorted((DATA / folder).glob("*.json"))
             for building in read_json(file)["buildings"]] + list(simple)
    cast = [_corners(box, 1.5, (SHADOW[0] * box[6] * part, SHADOW[1] * box[6] * part))
            for box in boxes for part in (.35, .7, 1)]
    return canvas.draw_polygons([_corners(box, 2.5) for box in boxes] + cast) > 127


def _leave_out(channels, houses, area):
    """Take the gravel away under houses, and half a metre outside their walls."""
    west, south, east, north = area
    canvas = Canvas(west, north, channels.shape[1] / (east - west), channels.shape[1], channels.shape[0])
    channels[canvas.draw_polygons([_corners(box, .5) for box in houses]) > 127, 1:] = 0


def write_tile(config, roads, tile, colours, canvas, quality=82, houses=(), bridges=()):
    """The road mask and the ground texture of a tile. ``colours`` is the whole land in Lab, on the canvas.

    ``houses`` are boxes that yards are not drawn below, and the roads are taken away below ``bridges``.
    """
    west, south, east, north = tile["area"]
    channels = add_yards(tile_road_channels(roads, *tile["area"]), config, tile["area"])
    _leave_out(channels, houses, tile["area"])
    clear_below_bridges(channels, bridges, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    rows = np.rint(np.array([canvas.north - north, canvas.north - south]) * canvas.scale).astype(int)
    columns = np.rint(np.array([west - canvas.west, east - canvas.west]) * canvas.scale).astype(int)
    lab = colours[rows[0]:rows[1], columns[0]:columns[1]].copy()
    bare = cv2.resize(channels[..., 1:].max(-1), lab.shape[1::-1], interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + BARE_GRAVEL
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, quality)


def find_woods(image, config, closed, canvas):
    """Where trees stand so close that the photo shows no ground."""
    texture = np.sqrt(np.maximum(blur(image * image, 4) - blur(image, 4) ** 2, 0))
    woods = blur((image < WOOD_TONE).astype("f4"), 5) * .9 + np.clip((texture - 13) / 24, 0, .8) > .62
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((11, 11), np.uint8)) > 0
    woods |= canvas.draw_polygons(config["wooded"]) > 127
    return woods & ~closed & ~(canvas.draw_polygons(config["treeless"]) > 127)


def tree_places(image, water, woods, closed, config, lines, canvas):
    """Places with a dark tree top in the woods, or a dark spot in open land. ``lines`` are roads, with half the width.

    Gives x, y, row and column of each, and the photo that the tone can be read from.
    """
    dark = blur(image, .9)
    single = ~woods & ~closed & (dark < blur(image, 13) - 20) & (dark < TREE_TONE)
    tops = (dark == minimum_filter(dark, size=4)) & ~water & (woods & (dark < blur(image, 9) + 2) | single)
    bare = config["treeless"] + [yard[0] for yard in config["yards"]]
    tops &= canvas.draw_polygons(bare) < 127
    rows, columns = np.nonzero(tops)
    x, y = canvas.west + columns + .5, canvas.north - rows - .5
    out = config.get("woodsBeyond", -2)  # metres outside the tiles where the woods go on
    keep = np.any([(x > w - out) & (x < e + out) & (y > s - out) & (y < n + out)
                   for w, s, e, n in (tile["area"] for tile in config["tiles"])], axis=0)
    for points, half in lines:
        keep &= cKDTree(points).query(np.c_[x, y])[0] > half + 1.8
    return x[keep], y[keep], rows[keep], columns[keep], dark
