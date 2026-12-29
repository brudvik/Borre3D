"""Step ``buildings``: collect every house and write buildings.json.

The houses come from three places: measured in the 1960 photos (``inputs/photo-houses.json``), read off the
1964 map (``config/buildings.json``), and special houses that the web page models one by one.
"""
import numpy as np

from .camera import load_camera, pixel_rays
from .files import read_config, read_json, write_json
from .paths import DATA, INPUTS, WORK
from .period import names_gone
from .terrain import ground_height

STYLE_KEYS = ("name", "shape", "wall", "roof")


def _style(house):
    """The fields that describe how a house looks."""
    return {key: house[key] for key in STYLE_KEYS}


def map_house(house):
    """Place a house from the map on the terrain."""
    x, y = map(float, house["at"])
    length, width = map(float, house["size"])
    heading = np.radians(float(house["heading"]))
    cos, sin = np.cos(heading), np.sin(heading)
    heights = [ground_height(x + cos * a * length / 2 - sin * b * width / 2,
                             y + sin * a * length / 2 + cos * b * width / 2)[0]
               for a in (-1, 0, 1) for b in (-1, 0, 1)]
    # On a slope the foundation shows on the low side, so the floor is nearer the highest corner.
    ground = round(float(np.mean(heights) * .6 + max(heights) * .4) + .15, 2)
    box = [x, y, round(float(heading), 4), length, width, ground, float(house["eave"]), float(house["ridge"])]
    return dict(_style(house), box=box)


def special_house(house):
    """Give a special house its box; the ground height is known or taken from the terrain."""
    ground = house.get("ground")
    if ground is None:
        ground = round(float(ground_height(*house["groundAt"])[0]) + .2, 2)
    box = [*house["at"], float(np.radians(house["heading"])), *house["size"], ground, house["eave"],
           house["ridge"]]
    return dict(_style(house), box=box)


def move_house(house, moves):
    """Correct a photo house near the edge of the photos, where the measurements were 5-10 m off."""
    move = moves.get(house["name"])
    if not move:
        return house
    box = [float(value) for value in house["box"]]
    above_ground = float(box[5] - ground_height(box[0], box[1])[0])
    box[0], box[1] = move["at"]
    if "size" in move:
        box[3], box[4] = move["size"]
    box[2] = move.get("heading", box[2])
    box[6] = move.get("eave", box[6])
    box[7] = move.get("ridge", box[7])
    box[5] = round(float(ground_height(box[0], box[1])[0]) + min(.4, max(.05, above_ground)), 2)
    return dict(house, box=box)


def _dormer(dormer, crops, camera, frame):
    """Measure one dormer in the photo: where it starts and ends along the wall, its eave and ridge."""
    centre, wall_direction, wall_normal, width, eave_limit = frame
    crop = crops[dormer["crop"]]
    position = camera[:3]
    measured = []
    for corner in ("left", "top", "right"):
        pixel = [start + value / crop["scale"] for start, value in zip(crop["origin"], dormer[corner])]
        ray = pixel_rays(camera, pixel)[0]
        plane = centre + wall_normal * (width / 2 + .35)  # the dormer front stands slightly outside the wall
        point = position + ray * (((plane - position) @ wall_normal) / (ray @ wall_normal))
        measured.append(((point - centre) @ wall_direction, point[2] - centre[2]))
    left, top, right = measured
    eave = (left[1] + right[1]) / 2
    ridge = min(max(top[1] - .15, eave + .7), eave_limit)
    return {"to": round(float(right[0] - .3), 2), "eave": round(float(eave), 2),
            "ridge": round(float(ridge), 2), "from": round(float(left[0] + .3), 2)}


def visible_sides(house, dormers, crops):
    """Which long side and which gable the camera saw, and the dormers on the long side."""
    x, y, heading, _, width, ground, _, ridge = house["box"]
    camera = load_camera(house["photo"])
    along = np.array([np.cos(heading), np.sin(heading), 0])
    across = np.array([-along[1], along[0], 0])
    centre = np.array([x, y, ground])
    to_camera = (camera[:3] - centre) * [1, 1, 0]
    to_camera /= np.linalg.norm(to_camera)
    side = 1 if across @ to_camera > 0 else -1
    gable = 1 if along @ to_camera > 0 else -1
    frame = centre, along if side < 0 else -along, across * side, width, ridge
    own = [_dormer(dormer, crops, camera, frame) for dormer in dormers if dormer["house"] == house["name"]]
    return dict(photoSide=side, photoGable=gable, dormers=own)


def run():
    """Write work/houses.json (all houses), work/special-houses.json and data/buildings.json."""
    config = read_config("buildings")
    crops = read_config("photo-measurements")["crops"]
    # Houses in the photos from 1960 that were gone by the day the model shows are left out, too.
    moves, left_out = config["moved"], config["duplicates"] + names_gone()
    photo_houses = [house for house in read_json(INPUTS / "photo-houses.json")
                    if house["name"] not in left_out]
    map_houses = [map_house(house) for house in config["mapBuildings"]]
    special = [special_house(house) for house in config["specialBuildings"]]
    moved = [move_house(house, moves) for house in photo_houses]

    ordinary = []
    for before, after in zip(photo_houses, moved):
        # The sides must be found from the position the house has in the photo.
        sides = visible_sides(before, config["dormers"], crops)
        ordinary.append(dict(_style(after), box=after["box"], **sides))
    for house, source in zip(map_houses, config["mapBuildings"]):
        side, gable = source.get("sides", (1, 1))  # the sides a photo shows, when there is one
        ordinary.append(dict(house, photoSide=side, photoGable=gable, dormers=[]))

    write_json(WORK / "houses.json", moved + map_houses + special)
    write_json(WORK / "special-houses.json", special)
    write_json(DATA / "buildings.json", ordinary)
    print(f"{len(moved)} houses from photos, {len(map_houses)} from the map, {len(special)} special")
