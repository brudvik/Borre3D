"""Step ``town-looks``: what a colour photo shows of the simple houses west of Storgata and Borreveien in Horten.

Widerøe took the photo of Tveiten in 1969, and it is on the Facebook page «Horten Før og Nå», which gave leave to
use it. The place of the camera was worked out from houses in Storgata that are known, and then each house in the
scene was found in the photo. config/town-looks.json has what was read there:

``looks``: metres east and north, the colour of the walls and the roof, and the shape: ``low`` is one storey,
``loft`` one and a half, ``two`` two storeys, and ``hip`` a hipped roof. ``parts`` are homes in a terrace, which were
drawn as houses of their own, and ``terraces`` are the whole houses in their place. That the colours were the same in
1964 is assumed.
"""
import math

from .files import read_config, read_json, write_json
from .paths import DATA

#: How far apart, in metres, a house and its place in the list may be.
TOLERANCE = 1.0


def _nearest(houses, place):
    """The house at a place, or nothing."""
    house = min(houses, key=lambda house: math.dist(house[:2], place))
    return house if math.dist(house[:2], place) < TOLERANCE else None


def _shaped(house, walls, roof, shape):
    """A house with its colours, and with the height of the eaves that belongs to its storeys."""
    measures = house[:6]
    top = house[6] if len(house) > 6 else 7.8 if "two" in shape else 7 if "loft" in shape else 5
    if len(house) > 8 and house[8] == "flat":
        return [*measures, top, walls, "flat"]
    if "two" in shape:
        top = max(top, 7.3)
        eaves = max(5.1, top - 2.3)
    elif "loft" in shape:
        eaves = min(max(top - house[4] * .48, 2.7), 4.2)
    elif "low" in shape:
        eaves = max(2.4, min(3.2, top - 1.6))
    else:
        return [*measures, top, walls, roof]
    return [*measures, top, walls, roof, "hip" if "hip" in shape else "house", round(eaves, 1)]


def give_town_looks(scene):
    """Give the houses of a scene what the photo shows. Nothing more happens when it is done again."""
    config = read_config("town-looks")
    houses = scene["farHouses"]
    for place in config["parts"]:
        part = _nearest(houses, place)
        if part and part[:7] not in [terrace[:7] for terrace in config["terraces"]]:
            houses.remove(part)
    houses += [terrace for terrace in config["terraces"] if terrace not in houses]
    for x, y, *look in config["looks"]:
        house = _nearest(houses, (x, y))
        if house is None:
            raise ValueError(f"no house at {x}, {y}")
        houses[houses.index(house)] = _shaped(house, *look)
    print(f"{len(config['looks'])} houses and {len(config['terraces'])} terraces as in the photo")


def run():
    """Change the houses in the scene that is there."""
    scene = read_json(DATA / "scene.json")
    give_town_looks(scene)
    write_json(DATA / "scene.json", scene)
