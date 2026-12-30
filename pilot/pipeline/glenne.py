"""Step ``glenne``: data/glenne-land.json, and the pictures of the ground from Glenne to the new roads at Gannestad.

The roads, yards, fields and woods in config/glenne.json were traced in the aerial photo of 18 May 1964
(norgeibilder.no), which shows the school at Glenne and the houses along Fogdeveien being built. Which colour a field
had is assumed from how dark it is there. The step also takes the simple trees in data/scene.json out where its tiles
lie, and the older tile below them.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import read_config, read_image, read_json, unpack_heights, write_json
from .land_photo import find_woods, hidden_by_houses, read_photo, tree_places, write_tile
from .landscape_colour import paint_open_land
from .paths import DATA
from .raster import Canvas, blur
from .roads import ASPHALT, GRAVEL, Road
from .terrain import surface_height, wide_height
from .terrain_lattice import Lattice, dig_ponds, even_out
from .terrain_seams import SEAM_WIDTH, areas_beside, join_seams
from .west_terrain import dense, grade_side_roads, level_yard, sample_raster

AREA = Canvas(west=-1330, north=26, scale=1, width=880, height=656)
FINE = Canvas(AREA.west, AREA.north, 2, AREA.width * 2, AREA.height * 2)  # for the pictures of the ground
SPACING = 2  # metres between the points of the tiles, on the same lines as those of the village
REPLACES = "west7"  # the older tile, which lies below these from end to end
NEAR = [-480, -480, 350, 220]  # the village
SMALL_TREES = ("wideTrees", 0), ("distantTrees", 0), ("westTrees", 1), ("bushes", 1)
MAX_TREES = 6500
SPRUCE_TONE = 70
SOIL = np.array([96, 131, 140], "f4")  # Lab. Newly dug, and still moist
SOWN = np.array([131, 127, 147], "f4")  # dry and harrowed, with the first green
MEADOW = np.array([124, 116, 148], "f4")
TRODDEN = np.array([137, 128, 142], "f4")  # earth where the builders walk
LIGHT = np.array([164, 129, 141], "f4")  # subsoil and stones along the edges and the new drains
DITCH = np.array([84, 121, 143], "f4")
ROW = 3.2  # metres between the streaks that the harrow leaves
BLEND = 45  # metres in from the border where the colours go over to those of the tile beside
# the pictures beside, what each of them covers, and the part of it that is seen
BESIDE = (("near", NEAR, NEAR), ("south1", [-880, -900, -400, -460], [-880, -660, -400, -620]))


def _inside(areas, x, y):
    """Which points are inside any of the areas."""
    return np.any([(x > west) & (x < east) & (y > south) & (y < north) for west, south, east, north in areas], axis=0)


def _clear_scene(scene, config):
    """Take the old tile and the simple trees out where the tiles lie."""
    scene["westTiles"] = [tile for tile in scene["westTiles"] if tile["picture"] != REPLACES]
    areas = [tile["area"] for tile in config["tiles"]]
    before = sum(len(scene[name]) for name, _ in SMALL_TREES)
    for name, at in SMALL_TREES:
        x, y = np.array([item[at:at + 2] for item in scene[name]], float).T
        hidden = _inside(areas, x, y)
        if name == "bushes":  # those by the pond and by the farm on Sandeveien were set by hand
            hidden &= y < -100
        scene[name] = [item for item, gone in zip(scene[name], hidden) if not gone]
    write_json(DATA / "scene.json", scene)
    print(f"{before - sum(len(scene[name]) for name, _ in SMALL_TREES)} trees taken out of scene.json")


def _ground(config, ponds):
    """The heights with one point for each metre, and every road as points, angles, levels and width."""
    heights = wide_height(*AREA.grid()).astype("f4")
    even_out(heights, AREA, config["changedSince"])
    for place in read_config("west")["levelled"]:
        level_yard(heights, place, AREA)
    south = read_config("south")
    lines = [(south["road"], south["roadWidth"]), *(road[1:] for road in config["roads"])]
    roads = grade_side_roads(heights, lines, AREA)
    dig_ponds(heights, AREA, ponds)
    return heights, roads


def _meet_village(lattice, near):
    """Lead the last metres outside the village over to the heights of its terrain."""
    rows, columns = lattice.heights.shape
    x, y = np.meshgrid(lattice.west + SPACING * np.arange(columns), lattice.north - SPACING * np.arange(rows))
    away = np.hypot(np.maximum(NEAR[0] - x, 0), np.maximum(NEAR[1] - y, 0))
    share = np.clip(1 - away / SEAM_WIDTH, 0, 1)
    share = share * share * (3 - 2 * share)
    places = ((x - near["x0"]) / near["d"]).astype("f4"), ((near["y0"] - y) / near["d"]).astype("f4")
    village = cv2.remap(unpack_heights(near).astype("f4") / 100, *places, cv2.INTER_LINEAR,
                        borderMode=cv2.BORDER_REPLICATE)
    lattice.heights = lattice.heights * (1 - share) + village * share


def _tiles(config, scene, heights, roads):
    """The terrain of the tiles."""
    lattice = Lattice(config["lattice"], SPACING, lambda x, y: sample_raster(heights, x, y, AREA))
    lattice.even_roads(roads)
    _meet_village(lattice, scene["nearTerrain"])
    beside = [tile for tile in scene["westTiles"] if tile["picture"] in ("west1", "west6", "south1")
              and not tile.get("fine")]
    tiles = []
    for tile in config["tiles"]:
        grid = lattice.tile(*tile["area"])
        others = areas_beside([other for other in config["tiles"] if other is not tile])
        join_seams(grid, [scene["wideTerrain"], scene["farTerrain"]], keep=[*others, NEAR])
        join_seams(grid, beside, keep=[*others, NEAR], margin=-.01)
        tiles.append(dict(grid, picture=tile["name"]))
    return tiles


def _streaks(config, canvas):
    """The streaks along the rows of the sown fields, from -1 to 1."""
    x, y = canvas.grid()
    middles = np.array([at for at, _ in config["rowsAt"]], "f4")
    nearest = np.argmin(np.hypot(x[..., None] - middles[:, 0], y[..., None] - middles[:, 1]), axis=-1)
    angle = np.array([angle for _, angle in config["rowsAt"]], "f4")[nearest]
    across = y * np.cos(angle) - x * np.sin(angle)
    return np.sin(across * 2 * np.pi / ROW) * .6 + np.sin(across * 2 * np.pi / (ROW * 5.3)) * .8


def _paint_fields(lab, config, open_land):
    """Lay the colours of the fields, the ditches and the light edges over the land, with the details of the photo."""
    photo = read_photo("borre_1964", config["photos"], FINE)
    fine = np.clip((photo - blur(photo, 9)) / 60, -1, 1) * open_land
    wide = np.clip((blur(photo, 3) - blur(photo, 60)) / 40, -1, 1)
    streaks = _streaks(config, FINE)

    def lay(outlines, colour, share, stripes=0.):
        weight = blur(FINE.draw_polygons(outlines) / 255., 1.6) * share * open_land
        tone = np.dstack([colour[0] + wide * 13 + streaks * stripes, colour[1] - wide * 2.5, colour[2] + wide * 1.5])
        return lab * (1 - weight[..., None]) + tone * weight[..., None]

    lab = lay(config["meadow"], MEADOW, .6)
    lab = lay(config["sown"], SOWN, .8, 3.2)
    lab = lay(config["soil"], SOIL, .9, 3)
    lab = lay(config["trodden"], TRODDEN, .75)
    for lines, colour in ((config["light"], LIGHT), ([[line, .9] for line in config["ditches"]], DITCH)):
        for line, width in lines:
            weight = blur(FINE.stroke(line, width), .9)[..., None] * .5
            lab = lab * (1 - weight) + colour * weight
    lab[..., 0] += fine * 17
    return lab


def _meet_pictures(lab):
    """Let the colours near the border go over to those of the pictures beside."""
    x, y = FINE.grid()
    own = blur(lab, 24)
    for name, (west, south, east, north), seen in BESIDE:
        picture = read_image(DATA / f"ground-{name}.jpg")
        size = east - west, north - south
        colours = cv2.cvtColor(cv2.resize(picture, size, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB)
        nearest = np.clip(x, seen[0], seen[2]), np.clip(y, seen[1], seen[3])
        places = (nearest[0] - west).astype("f4"), (north - nearest[1]).astype("f4")
        wanted = cv2.remap(blur(colours.astype("f4"), 9), *places, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        share = np.clip(1 - np.hypot(x - nearest[0], y - nearest[1]) / BLEND, 0, 1)
        lab = lab + (wanted - own) * (share * share * (3 - 2 * share))[..., None]
    return lab


def _saplings(config, rng):
    """Small spruces in rows, where the wood had been felled."""
    trees = []
    for part in config["saplings"]:
        outline = np.array(part["outline"], "f4")
        cos, sin, middle = np.cos(part["along"]), np.sin(part["along"]), outline.mean(0)
        for u in np.arange(-90, 90, part["spacing"]):
            for v in np.arange(-60, 60, part["spacing"]):
                x, y = middle + np.array([cos * u - sin * v, sin * u + cos * v]) + rng.uniform(-.4, .4, 2)
                if cv2.pointPolygonTest(outline, (float(x), float(y)), False) > 0 and rng.random() > .1:
                    trees.append(["spruce", round(float(x), 1), round(float(y), 1),
                                  round(float(rng.uniform(*part["height"])), 1)])
    return trees


def _plant(config, image, water, woods, closed, rng):
    """The trees that the photo shows, and those in the settings."""
    lines = [(dense(line)[0], width / 2) for line, width in
             [road[1:] for road in config["roads"]] + [drive[:2] for drive in config["drives"]]]
    lines += [(dense(read_config("west")["railway"])[0], 5), (dense(read_config("south")["road"])[0], 5)]
    paths = [(cKDTree(points), half + .8) for points, half in lines]
    placed = [tree for tree in _saplings(config, rng) if all(line.query(tree[1:3])[0] > half for line, half in paths)]
    placed += config["planted"]
    x, y, rows, columns, dark = tree_places(image, water, woods, closed, config, lines, AREA)
    keep = cKDTree([tree[1:3] for tree in placed]).query(np.c_[x, y])[0] > 2
    x, y, rows, columns = (values[keep] for values in (x, y, rows, columns))
    in_woods, tone = woods[rows, columns], dark[rows, columns]
    in_garden = AREA.draw_polygons(config["fruitZones"])[rows, columns] > 127
    edge = cv2.distanceTransform(woods.astype(np.uint8), cv2.DIST_L2, 5)[rows, columns]
    order = np.argsort(edge * 2 + rng.random(len(x)) * 150 - 300 * ~in_woods)[:MAX_TREES]
    today = np.max([surface_height(x + dx, y + dy) for dx in (-3, 0, 3) for dy in (-3, 0, 3)], axis=0)
    today -= wide_height(x, y)
    trees = []
    for i in order:
        if in_garden[i]:
            kind, height = "appleInBloom" if rng.random() < .5 else "fruit", rng.uniform(3, 4.6)
        elif in_woods[i]:
            spruce = tone[i] < SPRUCE_TONE or rng.random() < .3
            kind = "spruce" if spruce else "birch" if rng.random() < .3 else "broadleaf"
            height = rng.uniform(10, 17)
        else:
            kind = "birch" if rng.random() < .25 else "broadleaf"
            height = min(.7 * today[i], 13) if today[i] > 12 else rng.uniform(3, 7)
        trees.append([kind, round(float(x[i]), 1), round(float(y[i]), 1), round(float(height), 1)])
    print(f"{len(trees)} of {len(x)} trees, {int(in_woods[order].sum())} of them in the woods, {len(placed)} placed")
    return trees + placed


def _verges(config, roads):
    """High grass beside the narrow roads and along the ditches."""
    look = dict(plants=config["roadside"]["plants"], spacing=config["roadside"]["spacing"], bothSides=True)
    strips = [dict(look, line=np.round(points[::4], 1).tolist(),
                   reach=[round(width / 2 + out, 2) for out in config["roadside"]["beyond"]])
              for points, _, _, width in roads if width < 4]
    return strips + [dict(look, line=line, reach=[.3, 1.1]) for line in config["ditches"]]


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config, scene = read_config("glenne"), read_json(DATA / "scene.json")
    rng = np.random.default_rng(1964)
    _clear_scene(scene, config)
    heights, graded = _ground(config, scene["ponds"][:1])
    water = AREA.draw_polygons([scene["ponds"][0]["outline"]]) > 127
    image = read_photo("borre_1964", config["photos"], AREA)
    closed = hidden_by_houses("borre", AREA)
    woods = find_woods(image, config, closed | water, AREA)
    colours = paint_open_land(np.where(water, 128, image), woods, closed | water, rng)
    colours = cv2.resize(colours.astype("f4"), FINE.shape[::-1], interpolation=cv2.INTER_LINEAR)
    colours = _paint_fields(colours, config, 1 - blur(cv2.resize(woods.astype("f4"), FINE.shape[::-1]), 3))
    colours = _meet_pictures(colours)
    south = read_config("south")
    roads = [Road("raveien", south["road"], south["roadWidth"], ASPHALT)]
    roads += [Road(name, line, width, GRAVEL) for name, line, width in config["roads"]]
    for tile in config["tiles"]:
        write_tile(config, roads, tile, colours, FINE, 90)
    write_json(DATA / "glenne-land.json", dict(
        tiles=_tiles(config, scene, heights, graded), bridges=[], ponds=[],
        trees=_plant(config, image, water, woods, closed, rng), verges=_verges(config, graded),
        **{name: config[name] for name in ("fences", "bushRows", "poleLines")}))
    return image, woods, heights
