"""Step ``bastoy``: data/bastoy-land.json, and the pictures of the ground on Bastøy, Rødskjær and Østenskjær.

The roads, yards and fields in config/bastoy.json were traced in the aerial photo of 18 May 1964 (norgeibilder.no).
"""
import cv2
import numpy as np
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree

from .aasgaardstrand_yards import add_yards
from .bastoy_terrain import AREA, SHORE, bastoy_ground, today
from .files import read_config, read_json, terrain_grid, write_jpeg, write_json
from .landscape_colour import paint_open_land
from .paths import AERIAL_SCREENSHOTS, DATA
from .raster import blur
from .road_mask import tile_road_channels, write_road_mask
from .roads import GRAVEL, Road
from .terrain_lattice import Lattice
from .west_terrain import dense, sample_raster

SPACING = 2.5  # metres between the points of the tiles around the school, and twice as many in the woods
SKERRY_SPACING = 1  # the same on the skerries
MAX_TREES = 11000
SHADOW = -.65, .95  # east and north to the shadow in the photo, for each metre of height
BARE_GRAVEL = np.array([0, 131, 137], "f4")  # Lab, as the ground of the other tiles
SEA_FLOOR = np.array([128, 128, 136], "f4")
SAND = np.array([172, 129, 138], "f4")
ROCK_COLOUR = 129, 134  # Lab without the lightness, which comes from the photo
WOOD_TONE, TREE_TONE = 104, 88  # in the photo, woods and single trees are darker than this
SPRUCE_TONE = 82


def _photo(config):
    """The photo as grey tones from 0 to 255, one pixel for each metre. The sharpest cut that covers a place is used."""
    image = np.zeros(AREA.shape, "f4")
    for name, west, north, pixel in config["photos"]:
        cut = cv2.imdecode(np.fromfile(str(AERIAL_SCREENSHOTS / "bastoy" / name), np.uint8), cv2.IMREAD_GRAYSCALE)
        transform = np.array([[pixel, 0, west - AREA.west], [0, pixel, AREA.north - north]], "f4")
        cut = blur(cut.astype("f4"), .45 / pixel)
        known = cv2.warpAffine(np.ones_like(cut), transform, AREA.shape[::-1], flags=cv2.INTER_NEAREST) > 0
        image = np.where(known, cv2.warpAffine(cut, transform, AREA.shape[::-1]), image)
    return image


def _corners(box, margin=0., shift=(0, 0)):
    """The corners of a house in metres."""
    x, y, heading, length, width = box[:5]
    cos, sin = np.cos(heading), np.sin(heading)
    half, across = length / 2 + margin, width / 2 + margin
    return [(x + shift[0] + cos * u * half - sin * v * across, y + shift[1] + sin * u * half + cos * v * across)
            for u, v in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def _find_woods(image, sea, config, built):
    """Where trees stand so close that the photo shows no ground."""
    texture = np.sqrt(np.maximum(blur(image * image, 4) - blur(image, 4) ** 2, 0))
    woods = blur((image < WOOD_TONE).astype("f4"), 5) * .9 + np.clip((texture - 14) / 26, 0, .8) > .62
    woods = cv2.morphologyEx(woods.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)) > 0
    woods |= AREA.draw_polygons(config["wooded"]) > 127
    return woods & ~sea & ~built & ~(AREA.draw_polygons(config["treeless"]) > 127)


def _write_pictures(config, roads, tile, colours, sea):
    """The road mask and the ground texture of one tile."""
    west, south, east, north = tile["area"]
    channels = add_yards(tile_road_channels(roads, *tile["area"]), config, tile["area"])
    write_road_mask(DATA / f"road-mask-{tile['name']}.jpg", (channels * 255).astype(np.uint8))
    part = np.s_[AREA.north - north:AREA.north - south, west - AREA.west:east - AREA.west]
    lab = colours[part].copy()
    bare = cv2.resize(channels[..., 1:].max(-1), lab.shape[1::-1], interpolation=cv2.INTER_AREA) > .46
    lab[bare] = np.minimum(lab[bare], 165) * [1, 0, 0] + BARE_GRAVEL
    shore = blur(sea[part].astype("f4"), 2)[..., None]
    lab = lab * (1 - shore) + SEA_FLOOR * shore
    image = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    write_jpeg(DATA / f"ground-{tile['name']}.jpg", image, 82)


def _find_trees(config, image, heights, sea, woods, shadows, rng):
    """Trees as dark tops in the woods, and dark spots in open land that are not the shadow of a house."""
    dark = blur(image, .9)
    tops = (dark == minimum_filter(dark, size=4)) & ~sea & (heights > SHORE + .7)
    single = ~woods & ~shadows & (dark < blur(image, 13) - 20) & (dark < TREE_TONE)
    tops &= woods & (dark < blur(image, 9) + 2) | single
    bare = config["treeless"] + [yard[0] for yard in config["yards"]] + [pond["outline"] for pond in config["ponds"]]
    tops &= AREA.draw_polygons(bare) < 127
    rows, columns = np.nonzero(tops)
    x, y = AREA.west + columns + .5, AREA.north - rows - .5
    lines = [(dense(line)[0], width / 2) for _, line, width, _ in config["roads"]]
    keep = np.ones(len(x), bool)
    for points, half in lines:
        keep &= cKDTree(points).query(np.c_[x, y])[0] > half + 1.8
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    # the woods stand close along the roads and where they meet the fields and the sea
    away = cKDTree(np.vstack([points for points, _ in lines])).query(np.c_[x, y])[0]
    edge = cv2.distanceTransform(woods.astype(np.uint8), cv2.DIST_L2, 5)[rows, columns]
    order = np.argsort(np.minimum(away, edge * 2) + rng.random(len(x)) * 170 - 300 * ~in_woods)[:MAX_TREES]
    high = cv2.dilate(today("dom") - today("dtm"), np.ones((7, 7), np.uint8))[rows, columns]
    trees = []
    for i in order:
        height = rng.uniform(11, 18) if in_woods[i] else min(.7 * high[i], 14) if high[i] > 12 else rng.uniform(3, 7)
        spruce = in_woods[i] and (tone[i] < SPRUCE_TONE or rng.random() < .3)
        kind = "spruce" if spruce else "birch" if rng.random() < .3 else "broadleaf"
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} of {len(x)} trees, {int(in_woods[order].sum())} of them in the woods")
    return trees


def _stitch_borders(lattice, tiles):
    """Where a coarse tile lies beside a fine one, the points between its own lie on the line between them."""
    for west, south, east, north in (tile["area"] for tile in tiles if tile.get("coarse")):
        left, right = round((west - lattice.west) / SPACING), round((east - lattice.west) / SPACING)
        top, bottom = round((lattice.north - north) / SPACING), round((lattice.north - south) / SPACING)
        for line in (lattice.heights[top, left:right + 1], lattice.heights[bottom, left:right + 1],
                     lattice.heights[top:bottom + 1, left], lattice.heights[top:bottom + 1, right]):
            line[1:-1:2] = (line[:-2:2] + line[2::2]) / 2


def _coarse_tile(lattice, west, south, east, north):
    """Every other point of a part of the lattice."""
    left, top = round((west - lattice.west) / SPACING), round((lattice.north - north) / SPACING)
    columns, rows = round((east - west) / SPACING) // 2 + 1, round((north - south) / SPACING) // 2 + 1
    part = lattice.heights[top::2, left::2][:rows, :columns]
    return terrain_grid(west, north, columns, rows, SPACING * 2, part)


def _tiles(config, heights, roads):
    """The terrain of every tile."""
    def height_at(x, y):
        return sample_raster(heights, x, y, AREA)

    lattice = Lattice(config["island"], SPACING, height_at)
    lattice.even_roads(roads)
    _stitch_borders(lattice, config["tiles"])
    tiles = []
    for tile in config["tiles"]:
        if tile.get("skerry"):
            grid = Lattice(tile["area"], SKERRY_SPACING, height_at).tile(*tile["area"])
        else:
            grid = _coarse_tile(lattice, *tile["area"]) if tile.get("coarse") else lattice.tile(*tile["area"])
        tiles.append(dict(grid, picture=tile["name"], **({"isRock": True} if tile.get("skerry") else {})))
    return tiles


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config = read_config("bastoy")
    rng = np.random.default_rng(1900)
    heights, sea, roads = bastoy_ground()
    image = _photo(config)
    boxes = [building["box"] for file in sorted((DATA / "bastoy").glob("*.json"))
             for building in read_json(file)["buildings"]]
    near = AREA.draw_polygons([_corners(box, 2.5) for box in boxes]) > 127
    cast = [_corners(box, 1.5, (SHADOW[0] * box[6] * part, SHADOW[1] * box[6] * part))
            for box in boxes for part in (.35, .7, 1)]
    shadows = near | (AREA.draw_polygons(cast) > 127)
    woods = _find_woods(image, sea, config, shadows)
    colours = paint_open_land(np.where(sea, 128, image), woods, shadows | sea, rng)
    # sand and stones along the water, where the photo is bright
    beach = ~sea & (heights < 1.6) & (blur(image, 1.5) > 150)
    share = blur(beach.astype("f4"), 1.2)[..., None]
    colours = colours * (1 - share) + SAND * share
    # heather and grass are paler on the skerries than on the island
    darkest = 112 + 36 * blur(AREA.draw_polygons(config["heather"]) / 255., 3)
    bare_rock = blur(AREA.draw_polygons(config["rocky"]) / 255., 3) * np.clip((blur(image, 1) - darkest) / 34, 0, 1)
    rock = np.dstack([image * .72 + 30, *(np.full_like(image, value) for value in ROCK_COLOUR)])
    colours = colours * (1 - bare_rock[..., None]) + rock * bare_rock[..., None]
    lines = [Road(name, line, width, GRAVEL) for name, line, width, _ in config["roads"]]
    for tile in config["tiles"]:
        _write_pictures(config, lines, tile, colours, sea)
    trees = _find_trees(config, image, heights, sea, woods, shadows, rng)
    trees += [[kind, x, y, height] for kind, x, y, height in config["planted"]]
    verges = [dict(config["roadside"], line=np.round(points[::4], 1).tolist(), bothSides=True,
                   reach=[round(width / 2 + out, 2) for out in config["roadside"]["beyond"]])
              for points, _, _, width in roads]
    for strip in verges:
        del strip["beyond"]
    write_json(DATA / "bastoy-land.json", dict(
        area=config["sunk"], tiles=_tiles(config, heights, roads), bridges=[], trees=trees, verges=verges,
        ponds=[{key: pond[key] for key in ("name", "level", "outline")} for pond in config["ponds"]],
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods
