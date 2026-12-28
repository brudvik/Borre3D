"""Houses read one by one in the 1964 aerial photo: those that have been torn down or that lie outside the extract
of today's map, and those that the search in ``landscape_houses`` found where there was only wood or open ground."""
import math

from .files import read_config

#: How far apart, in metres, a house and its place in the list may be.
TOLERANCE = 1.0


def add_houses_1964(scene):
    """Take away the houses that were not there, and add the missing ones. It comes after the other houses."""
    config = read_config("houses-1964")
    houses = scene["farHouses"]
    for place in config["notThere"]:
        nearest = min(houses, key=lambda house: math.dist(house[:2], place))
        if math.dist(nearest[:2], place) > TOLERANCE:
            raise ValueError(f"no house to take away at {place}")
        houses.remove(nearest)
    houses += config["houses"]
