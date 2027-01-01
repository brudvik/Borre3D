"""Step ``brewery``: data/brewery-land.json, and the pictures of the ground around Horten Bryggeri at Sollistrand.

The yards, the drives, the garden with its round lawn, and the trees between the houses. Everything in
config/brewery.json was traced in the aerial photo of 18 May 1964 (norgeibilder.no), and compared with Widerøe's photos
of 1955 and 1960, whose cameras were worked out from the corners of the houses. The tile lies on top of ``north5``, and
its corners are corners in the grid of that tile, so that no gap shows at its edge. Its heights are from today, and are
put right where the ground was built up after the brewery closed.
"""
import cv2
import numpy as np

from .files import read_config, read_image, read_json, write_json, write_jpeg
from .hospital import SCALE, grove_plants, ground_colours, ground_mask, ground_tile, shape_ground
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import Canvas
from .road_mask import write_road_mask

UNDER = "north5"  # the tile below this one
SMALL_TREES = ("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)
EDGE = 70  # pixels at the edge of a screenshot with the buttons of the map page


def _photo(canvas):
    """The screenshots of the photo of 1964 as grey tones, on a canvas."""
    whole = np.full(canvas.shape, 110, "f4")
    for name, (x, y, pixel) in sorted(read_config("horten-photos").items(), key=lambda item: -item[1][2]):
        path = AERIAL_SCREENSHOTS / f"skjermbilde_1964-05-18_{name}.jpg"
        cut = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_GRAYSCALE)
        seen = np.zeros(cut.shape, np.uint8)
        seen[EDGE:-EDGE, EDGE:-EDGE] = 1
        west, north = x - cut.shape[1] / 2 * pixel, y + cut.shape[0] / 2 * pixel
        scale = pixel * canvas.scale
        move = np.array([[scale, 0, (west - canvas.west) * canvas.scale],
                         [0, scale, (canvas.north - north) * canvas.scale]], "f4")
        size = canvas.shape[::-1]
        here = cv2.warpAffine(seen, move, size, flags=cv2.INTER_NEAREST) > 0
        whole[here] = cv2.warpAffine(cut, move, size, flags=cv2.INTER_LINEAR)[here]
    return whole


def _roads_below(config, canvas):
    """The road mask of the tile below, where the railway and the street in the corner are kept."""
    below = next(tile for tile in read_json(DATA / "scene.json")["westTiles"] if tile["picture"] == UNDER)
    picture = read_image(DATA / f"road-mask-{UNDER}.jpg").astype("f4") / 255
    scale = canvas.scale * (below["nx"] - 1) * below["d"] / picture.shape[1]
    move = np.array([[scale, 0, (below["x0"] - canvas.west) * canvas.scale],
                     [0, scale, (canvas.north - below["y0"]) * canvas.scale]], "f4")
    kept = (canvas.draw_polygons(config["keepRoads"]) > 127)[..., None]
    return cv2.warpAffine(picture, move, canvas.shape[::-1], flags=cv2.INTER_LINEAR) * kept


def _clear_scene(area):
    """Take the simple trees out of data/scene.json where the tile lies."""
    west, south, east, north = area
    scene = read_json(DATA / "scene.json")
    for name, at in SMALL_TREES:
        scene[name] = [item for item in scene[name] if not (west < item[at] < east and south < item[at + 1] < north)]
    write_json(DATA / "scene.json", scene)


def run():
    """Write the terrain, the plants, the picture of the ground and the road mask."""
    config = read_config("brewery")
    rng = np.random.default_rng(1855)
    name, (west, south, east, north) = config["tile"]["name"], config["tile"]["area"]

    def canvas_at(scale):
        return Canvas(west, north, scale, (east - west) * scale, (north - south) * scale)

    channels = np.maximum(ground_mask(config), _roads_below(config, canvas_at(2)))
    write_road_mask(DATA / f"road-mask-{name}.jpg", (channels * 255).astype(np.uint8))
    fine = canvas_at(SCALE)
    picture = ground_colours(config, fine, channels, rng, _photo(fine), UNDER)
    write_jpeg(DATA / f"ground-{name}.jpg", picture, 80)
    trees, bushes = grove_plants(config, channels, rng, _photo(canvas_at(2)))
    raster = canvas_at(1)
    write_json(DATA / "brewery-land.json", dict(
        tiles=[ground_tile(config, raster, shape_ground(config, raster, UNDER), UNDER)], bridges=[],
        trees=config["trees"] + trees, bushes=bushes, verges=[], fences=[], poleLines=[],
        bushRows=config["bushRows"], ponds=[]))
    _clear_scene(config["tile"]["area"])
    print(f"{len(trees)} trees and {len(bushes)} bushes around the brewery")
