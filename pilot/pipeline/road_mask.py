"""Step ``roads``: the road mask, an image the web page uses to draw sharp road edges.

Each channel holds its own information:

* red: gravel, as the distance to the edge
* green: asphalt, as the distance to the edge
* blue: 1 in wheel tracks, 0 in the strip between them, otherwise .3; down to Steinbrygga it is .5 where the
  grass is high. Where there is asphalt and blue is 0, the road has setts, as Raveien had from Kirkebakken to Horten
"""
import hashlib

import cv2
import numpy as np

from .files import read_config
from .houses import clear_houses
from .paths import DATA, WORK
from .raster import NEAR, Canvas, blur, signed_distance
from .roads import ASPHALT, GRAVEL, SETTS, near_roads, squares_mask
from .verge_ground import mark_high_grass

# Full colour resolution, since the channels are data and not a picture.
JPEG_SETTINGS = [cv2.IMWRITE_JPEG_QUALITY, 93,
                 cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]


SETTS_MARGIN = .5  # metres: the mark for setts is this much wider than the road, so that its edge is that of the road


def edge_distance(mask, scale):
    """The distance to the edge as 0-1, where .5 is the edge and 1.5 m gives 0 or 1."""
    return np.clip(.5 + signed_distance(mask, scale) / 3, 0, 1)


def road_channels(roads, squares, canvas, paved=None, houses=True, setts=None):
    """The three channels of a road mask in OpenCV's order (blue, green, red).

    ``paved`` is asphalt beside the roads, and ``setts`` is where all asphalt is setts instead.
    """
    asphalt = np.zeros(canvas.shape, "f4") if paved is None else paved.copy()
    gravel = np.maximum(squares, asphalt)
    wheel_tracks = np.zeros(canvas.shape, "f4")
    middle_strip = wheel_tracks.copy()
    stones = wheel_tracks.copy()
    for road in roads:
        line, width = road.line, road.width
        mask = canvas.stroke(line, width)
        if road.surface in (ASPHALT, SETTS):
            asphalt = np.maximum(asphalt, mask)
            gravel = np.maximum(gravel, canvas.stroke(line, width + 1.3))  # the gravel shoulder
            tracks = np.maximum(canvas.stroke(line, width * .7) - canvas.stroke(line, width * .25), 0)
            wheel_tracks = np.maximum(wheel_tracks, tracks)
            middle_strip *= 1 - canvas.stroke(line, width + 1)
            if road.surface == SETTS:
                stones = np.maximum(stones, canvas.stroke(line, width + SETTS_MARGIN))
        else:
            gravel = np.maximum(gravel, mask)
        if road.surface == GRAVEL and width < 6:
            tracks = np.maximum(canvas.stroke(line, width * .66) - canvas.stroke(line, width * .26), 0)
            wheel_tracks = np.maximum(wheel_tracks, tracks)
            middle_strip = np.maximum(middle_strip, canvas.stroke(line, width * .2))
    if houses:
        gravel = clear_houses(gravel)
        asphalt = clear_houses(asphalt)
    details = np.clip(.3 + .7 * blur(wheel_tracks, 1) - .3 * blur(middle_strip, 1) * (1 - wheel_tracks), 0, 1)
    to_edge = edge_distance(asphalt, canvas.scale)
    if setts is not None:
        stones = np.maximum(stones, setts * (to_edge > .5 - SETTS_MARGIN / 6))
    return np.dstack([details * (1 - stones), to_edge, edge_distance(gravel, canvas.scale)])


def lay_asphalt_on_setts(channels, canvas):
    """Mark the bend by the vicarage as asphalt again. It lay on top of the setts from 1959 at the latest, and ended
    just before the level crossing, in one lane before the other, as Widerøe 002608 from 1960 shows."""
    bend = canvas.polygon(read_config("roads")["asphaltOnSetts"])
    channels[..., 0] = np.maximum(channels[..., 0], .3 * bend * (channels[..., 1] > .2))


def _comes_near(road, area, margin=12):
    """Whether a road may be seen in an area: the rectangle around one of its pieces reaches it."""
    west, south, east, north = area
    line = np.array(road.line, float)
    low, high = np.minimum(line[:-1], line[1:]) - margin, np.maximum(line[:-1], line[1:]) + margin
    return bool(np.any((low[:, 0] < east) & (high[:, 0] > west) & (low[:, 1] < north) & (high[:, 1] > south)))


def tile_road_channels(roads, west, south, east, north, scale=2, finer=3):
    """The channels of a tile without houses. They are drawn finer than they are saved, so that no steps show."""
    here = [road for road in roads if _comes_near(road, (west, south, east, north))]
    # Drawing takes seconds for each tile, and most tiles are the same as last time. This number stands for the drawing
    # code: raise it when road_channels, or what it calls, is changed.
    version = 1
    key = hashlib.sha256(repr((version, here, west, south, east, north, scale, finer)).encode()).hexdigest()[:20]
    kept = WORK / "road-tiles" / f"{west:g}_{south:g}_{east:g}_{north:g}.npz"
    if kept.exists():
        with np.load(kept) as saved:
            if str(saved["key"]) == key:
                return saved["channels"]
    canvas = Canvas(west, north, scale * finer, (east - west) * scale * finer, (north - south) * scale * finer)
    channels = road_channels(here, np.zeros(canvas.shape, "f4"), canvas, houses=False)
    size = (east - west) * scale, (north - south) * scale
    channels = cv2.resize(channels.astype("f4"), size, interpolation=cv2.INTER_AREA)
    kept.parent.mkdir(exist_ok=True)
    np.savez_compressed(kept, key=key, channels=channels)
    return channels


def clear_below_bridges(channels, bridges, area):
    """Gravel instead of the road where the track passes below it."""
    west, _, _, north = area
    rows, columns = np.indices(channels.shape[:2])
    scale = channels.shape[1] / (area[2] - west)
    x, y = west + (columns + .5) / scale, north - (rows + .5) / scale
    for bridge in bridges:
        if bridge["over"] != "railway":
            continue
        dx, dy = x - bridge["at"][0], y - bridge["at"][1]
        cos, sin = np.cos(bridge["below"]), np.sin(bridge["below"])
        inside = (np.abs(dx * cos + dy * sin) < 7) & (np.abs(dy * cos - dx * sin) < bridge["clear"] + .3)
        channels[inside] = 0, 0, 1


def write_road_mask(path, channels):
    """Save the channels as a JPEG with full colour resolution."""
    cv2.imwrite(str(path), channels, JPEG_SETTINGS)


def run():
    """Write data/road-mask-near.jpg at half the resolution of the ground texture."""
    paved, setts = (NEAR.draw_polygons([read_config("roads")[name]]).astype("f4") / 255 for name in ("paved", "setts"))
    channels = road_channels(near_roads(), squares_mask(), NEAR, paved, setts=setts)
    lay_asphalt_on_setts(channels, NEAR)
    channels[..., 0] = mark_high_grass(channels[..., 0], NEAR)
    size = NEAR.width // 2, NEAR.height // 2
    small = cv2.resize((channels * 255).astype("f4"), size, interpolation=cv2.INTER_AREA)
    write_road_mask(DATA / "road-mask-near.jpg", small.astype(np.uint8))
