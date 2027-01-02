"""The ground around the level crossing on Raveien: an even road, and a fine tile of its own.

Three terrain grids meet at the crossing. The fine tile covers the seams between them, with one picture and one road
mask. The web page fits the road to the rails, since only the page knows how high they lie.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .area import X_MIN, Y_MAX
from .files import pack_heights, read_config, read_image, terrain_grid, unpack_heights, write_jpeg
from .landscape_textures import smooth_step
from .park_terrain import PARK
from .paths import DATA
from .raster import Canvas
from .road_mask import lay_asphalt_on_setts, road_channels, write_road_mask
from .roads import SETTS, Road, near_roads, shared_lines
from .west_terrain import dense

NAME = "crossing"
WEST, SOUTH, EAST, NORTH = 300, 186, 384, 262  # on the points of the grids around it
SPACING = .5
ROAD_WIDTH = 6.2
ASPHALT_WIDTH = 5.6  # metres across the track: a photo after 1960 shows asphalt by the rails, and setts on both sides
EVEN_HALF_WIDTH = 5.2  # metres from the middle of the road to where the ground may slope
SLOPE = .3  # of the ground beside the road
REACH = 10  # metres beside the even road where the ground may be changed
EVEN_FROM, EVEN_TO = 150, 336  # metres north: the part of Raveien that is made even
FADE = 14  # metres at both ends where the road goes over into the ground as it was
PICTURE_SCALE, MASK_SCALE = 4, 8  # pixels for each metre
BLEND = 14  # metres where the two ground pictures go over into each other
BORDER = 6  # metres along the border where the picture is that of the ground outside


def _raveien():
    """The middle of Raveien on both sides of the railway."""
    return shared_lines()["mainRoadNorth"] + read_config("north")["road"][1:16]


def _sample(grid, x, y):
    """Heights in metres of one grid at any points."""
    heights = unpack_heights(grid).astype("f4") / 100
    columns, rows = np.float32((x - grid["x0"]) / grid["d"]), np.float32((grid["y0"] - y) / grid["d"])
    return cv2.remap(heights, np.atleast_2d(columns), np.atleast_2d(rows), cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_REPLICATE).reshape(np.shape(x))


def _covers(grid, x, y):
    """Which points are inside a grid."""
    return ((x >= grid["x0"]) & (x <= grid["x0"] + (grid["nx"] - 1) * grid["d"])
            & (y <= grid["y0"]) & (y >= grid["y0"] - (grid["ny"] - 1) * grid["d"]))


def _surface(scene, x, y):
    """The ground that the page shows: the village first, and then Borreparken."""
    near, park = scene["nearTerrain"], scene["parkTerrain"]
    return np.where(_covers(near, x, y), _sample(near, x, y), _sample(park, x, y))


def _road_level(scene):
    """The even part of the road: points one metre apart, their level, and how strongly they shape the ground."""
    points, angles = dense(_raveien())
    kept = (points[:, 1] > EVEN_FROM) & (points[:, 1] < EVEN_TO)
    points, angles = points[kept], angles[kept]
    across = [_surface(scene, points[:, 0] - np.sin(angles) * v, points[:, 1] + np.cos(angles) * v)
              for v in (-2.5, -1.2, 0, 1.2, 2.5)]
    level = np.median(across, axis=0).astype("f4")
    level = cv2.GaussianBlur(level[:, None], (1, 0), sigmaX=1, sigmaY=10, borderType=cv2.BORDER_REPLICATE)[:, 0]
    place = np.arange(len(points))
    share = smooth_step(np.clip(np.minimum(place, place[::-1]) / FADE, 0, 1))
    return points, level, share


def _even_road(grid, road):
    """Make the road in one grid level from side to side, with gentle slopes beside it."""
    points, level, share = road
    heights = unpack_heights(grid).astype("f4") / 100
    x, y = np.meshgrid(grid["x0"] + grid["d"] * np.arange(grid["nx"]), grid["y0"] - grid["d"] * np.arange(grid["ny"]))
    away, nearest = cKDTree(points).query(np.c_[x.ravel(), y.ravel()], distance_upper_bound=EVEN_HALF_WIDTH + REACH)
    here = np.isfinite(away)
    away, nearest, before = away[here], nearest[here], heights.ravel()[here]
    rise = np.maximum(away - EVEN_HALF_WIDTH, 0) * SLOPE
    even = np.clip(before, level[nearest] - rise, level[nearest] + rise)
    outside = smooth_step(np.clip((away - EVEN_HALF_WIDTH) / REACH, 0, 1))
    part = share[nearest] * (1 - outside)
    heights.reshape(-1)[here.nonzero()[0]] = before + (even - before) * part
    grid["h"] = pack_heights(heights)


def _write_picture():
    """The ground picture of the tile, from those of the village and of Borreparken."""
    canvas = Canvas(WEST, NORTH, PICTURE_SCALE, (EAST - WEST) * PICTURE_SCALE, (NORTH - SOUTH) * PICTURE_SCALE)
    x, y = canvas.grid()
    x, y = x + .5 / PICTURE_SCALE, y - .5 / PICTURE_SCALE

    def cut(name, west, north, scale):
        image = read_image(DATA / f"{name}.jpg").astype("f4")
        return cv2.remap(image, np.float32((x - west) * scale - .5), np.float32((north - y) * scale - .5),
                         cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

    near = read_image(DATA / "ground-near.jpg")
    village = cut("ground-near", X_MIN, Y_MAX, near.shape[0] / (2 * 350))
    park = cut("ground-park", PARK.west, PARK.north, PARK.scale)
    to_seam = np.minimum(Y_MAX - y, X_MIN + 2 * 415 - x)
    share = smooth_step(np.clip(to_seam / BLEND, 0, 1))
    to_border = np.minimum(np.minimum(x - WEST, EAST - x), np.minimum(y - SOUTH, NORTH - y))
    outside = smooth_step(np.clip(1 - to_border / BORDER, 0, 1))
    share = (share + ((to_seam > 0) - share) * outside)[..., None]
    write_jpeg(DATA / f"ground-{NAME}.jpg", np.clip(village * share + park * (1 - share), 0, 255).astype(np.uint8), 88)


def _write_mask():
    """The road mask of the tile, where Raveien is one line and not one on each side of the railway."""
    finer = 2
    scale = MASK_SCALE * finer
    canvas = Canvas(WEST, NORTH, scale, (EAST - WEST) * scale, (NORTH - SOUTH) * scale)
    roads = [road for road in near_roads() if road.name != "mainRoad"]
    roads.append(Road("raveien", _raveien(), ROAD_WIDTH, SETTS))
    mouth = canvas.polygon(read_config("roads")["squares"]["parkRoadMouth"])
    channels = road_channels(roads, mouth, canvas, houses=False)
    by_rails = canvas.stroke(read_config("north")["railway"], ASPHALT_WIDTH)
    channels[..., 0] = np.maximum(channels[..., 0], .3 * by_rails)
    lay_asphalt_on_setts(channels, canvas)
    size = canvas.width // finer, canvas.height // finer
    small = cv2.resize((channels * 255).astype("f4"), size, interpolation=cv2.INTER_AREA)
    write_road_mask(DATA / f"road-mask-{NAME}.jpg", small.astype(np.uint8))


def add_crossing(scene):
    """Make Raveien even on both sides of the railway, and add the fine tile to the scene."""
    road = _road_level(scene)
    north = [tile for tile in scene["westTiles"] if tile["picture"] == "north1"]
    for grid in (scene["nearTerrain"], scene["parkTerrain"], *north):
        _even_road(grid, road)
    xs, ys = np.arange(WEST, EAST + .01, SPACING), np.arange(NORTH, SOUTH - .01, -SPACING)
    heights = _surface(scene, *np.meshgrid(xs, ys))
    scene["crossingTerrain"] = terrain_grid(WEST, NORTH, len(xs), len(ys), SPACING, heights)
    _write_picture()
    _write_mask()
