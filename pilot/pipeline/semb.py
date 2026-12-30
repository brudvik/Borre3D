"""Step ``semb``: data/semb-land.json, and the pictures of the ground around Semb hovedgård by Borrevannet.

The roads, paths, yards, lawns and trees in config/semb.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no), and compared with Widerøe's photos of 1951 and 1956. The step also moves the shore of the lake here
in data/scene.json to where the laser and the photo have it, and takes the simple trees out where the tiles lie.
"""
import cv2
import numpy as np

from .aasgaardstrand_yards import add_yards
from .files import read_config, read_json, write_jpeg, write_json
from .landscape_colour import paint_open_land
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas, blur, noise
from .road_mask import edge_distance, tile_road_channels, write_road_mask
from .roads import GRAVEL, Road
from .semb_plants import find_woods, plant
from .semb_terrain import AREA, semb_ground, semb_tiles, settle_wide_terrain
from .west_terrain import dense

FINE = 4  # pixels for each metre in the park
AVENUE = 4.2  # metres wide
MOWN = .2  # in the blue channel, where the page draws short grass
SHADOW = -.65, .95  # east and north to the shadow in the photo, for each metre of height
BARE_GRAVEL = np.array([0, 131, 137], "f4")  # Lab, as the ground of the other tiles
LAWN = np.array([118, 114, 149], "f4")
SOIL = np.array([88, 131, 139], "f4")
MARSH = np.array([150, 128, 143], "f4")  # last year's reeds
SMALL_TREES = ("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)


def _photo(config, canvas):
    """The photo of 1964 as grey tones on a canvas. The last cut that covers a place is used."""
    image = np.zeros(canvas.shape, "f4")
    for name, west, north, pixel in config["photos"]:
        path = AERIAL_SCREENSHOTS / "semb_1964" / name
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


def _hidden_by_houses():
    """Where the photo shows a house or its shadow."""
    boxes = [building["box"] for file in sorted((DATA / "semb").glob("*.json"))
             for building in read_json(file)["buildings"]]
    cast = [_corners(box, 1.5, (SHADOW[0] * box[6] * part, SHADOW[1] * box[6] * part))
            for box in boxes for part in (.35, .7, 1)]
    return AREA.draw_polygons([_corners(box, 2.5) for box in boxes] + cast) > 127


def _write_pictures(config, roads, tile, colours):
    """The road mask and the ground texture of one of the wide tiles."""
    west, south, east, north = tile["area"]
    channels = add_yards(tile_road_channels(roads, *tile["area"]), config, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    lab = colours[AREA.north - north:AREA.north - south, west - AREA.west:east - AREA.west].copy()
    bare = cv2.resize(channels[..., 1:].max(-1), lab.shape[1::-1], interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + BARE_GRAVEL
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 82)


def _oval(canvas, at, half, angle):
    """The mask of the lawn in the middle of the yard."""
    turn = np.linspace(0, 2 * np.pi, 60, endpoint=False)
    # rounder than a box and straighter than an ellipse, as in the photo
    u = half[0] * np.sign(np.cos(turn)) * np.abs(np.cos(turn)) ** .62
    v = half[1] * np.sign(np.sin(turn)) * np.abs(np.sin(turn)) ** .62
    return canvas.polygon(np.c_[at[0] + np.cos(angle) * u - np.sin(angle) * v,
                                at[1] + np.sin(angle) * u + np.cos(angle) * v])


def _park_channels(config, roads, area):
    """The road mask of the park, with the paths between the lawns."""
    west, south, east, north = area
    canvas = Canvas(west, north, FINE, (east - west) * FINE, (north - south) * FINE)
    paths = [Road(name, line, width, GRAVEL) for line, width, name in config["paths"]]
    channels = tile_road_channels(roads + paths, *area, FINE).copy()
    gravel = canvas.draw_polygons([yard[0] for yard in config["yards"]]) / 255.
    gravel = np.where(_oval(canvas, **config["oval"]) > .5, 0, gravel)
    channels[..., 2] = np.maximum(channels[..., 2], edge_distance(gravel, FINE))
    beds = np.max([canvas.stroke([start, end], width) for start, end, width in config["beds"]], axis=0)
    channels[..., 2] = np.where(beds > .5, np.minimum(channels[..., 2], .3), channels[..., 2])
    lawns = canvas.draw_polygons([outline for outline, _ in config["lawns"]]) > 127
    lawns |= _oval(canvas, **config["oval"]) > .5
    channels[lawns & (channels[..., 1:].max(-1) < .3), 0] = MOWN
    return canvas, channels, lawns, beds


def _write_park(config, roads, colours, rng):
    """The road mask and the ground texture of the park."""
    area, name = config["park"]["area"], config["park"]["name"]
    west, south, east, north = area
    canvas, channels, lawns, beds = _park_channels(config, roads, area)
    write_road_mask(DATA / f"road-mask-{name}.jpg", (channels * 255).astype(np.uint8))
    part = colours[AREA.north - north:AREA.north - south, west - AREA.west:east - AREA.west]
    lab = cv2.resize(part, canvas.shape[::-1], interpolation=cv2.INTER_CUBIC)
    photo = _photo(config, canvas)
    relief = np.clip((photo - blur(photo, 40)) / 70, -1, 1)[..., None]

    def lay(weight, colour, depth):
        weight = weight[..., None].astype("f4")
        return lab * (1 - weight) + (colour + relief * np.array([depth, 0, 0], "f4")) * weight

    lab = lay(blur(lawns.astype("f4"), 2) * .8, LAWN, 10)
    lab = lay(blur(beds, 1), SOIL, 0)
    bare = np.clip((channels[..., 1:].max(-1) - .42) / .1, 0, 1)
    lab = lay(bare, BARE_GRAVEL + np.array([158, 0, 0], "f4"), 8)
    lab[..., 0] += noise(rng, canvas.shape, .8, 5)
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{name}.jpg", image, 80)


def _clear_scene(config):
    """Move the shore in data/scene.json, and take the simple trees out where the tiles lie."""
    scene = read_json(DATA / "scene.json")
    before = {name: len(scene[name]) for name, _ in SMALL_TREES}
    for name, at in SMALL_TREES:
        places = np.array([item[at:at + 2] for item in scene[name]], float)
        x, y = places.T
        west, south, east, north = config["lattice"]
        inside = (x > west) & (x < east) & (y > south) & (y < north)
        scene[name] = [item for item, hidden in zip(scene[name], inside) if not hidden]
    lake, (first, last) = scene["water"]["lake"], config["lakeShoreBetween"]
    if first in lake:
        scene["water"]["lake"] = lake[:lake.index(first)] + config["lakeShore"] + lake[lake.index(last) + 1:]
    gone = sum(before[name] - len(scene[name]) for name in before)
    settle_wide_terrain(scene["wideTerrain"])
    write_json(DATA / "scene.json", scene)
    print(f"{gone} trees taken out of scene.json")
    return scene


def _verges(config, roads):
    """High grass beside every road."""
    return [dict(plants=config["roadside"]["plants"], spacing=config["roadside"]["spacing"], bothSides=True,
                 line=np.round(points[::4], 1).tolist(),
                 reach=[round(width / 2 + out, 2) for out in config["roadside"]["beyond"]])
            for points, _, _, width in roads]


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config = read_config("semb")
    rng = np.random.default_rng(1825)
    scene = _clear_scene(config)
    heights, water, graded = semb_ground()
    image = _photo(config, AREA)
    closed = _hidden_by_houses()
    woods = find_woods(image, config, closed | water)
    colours = paint_open_land(np.where(water, 128, image), woods, closed | water, rng)
    level = scene["water"]["level"]
    marsh = blur((~water & (heights < level + 1.1)).astype("f4"), 3)[..., None] * .8
    colours = colours * (1 - marsh) + MARSH * marsh
    roads = [Road(name, line, width, GRAVEL) for name, line, width, _ in config["roads"]]
    roads.append(Road("alleen", config["avenue"], AVENUE, GRAVEL))
    for tile in config["tiles"]:
        _write_pictures(config, roads, tile, colours)
    _write_park(config, roads, colours, rng)
    trees = plant(config, image, water, woods, closed, rng)
    verges = _verges(config, [*graded, (*dense(config["avenue"]), None, AVENUE)])
    write_json(DATA / "semb-land.json", dict(
        tiles=semb_tiles(scene), bridges=[], ponds=[], trees=trees, verges=verges,
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods
