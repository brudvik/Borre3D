"""Step ``verges``: the roads from the church down to Steinbrygga, and what grows along them.

Read from the aerial photo of 18 May 1964: narrow gravel roads with light wheel tracks and grass between them, high,
dark grass and ditches along the sides, and small places with rough grass and bushes that nobody mowed or ploughed.
Which plants they were is assumed.
"""
import numpy as np

from .files import read_config, write_json
from .park import write_park_mask
from .paths import DATA
from .verge_ground import verge_roads
from .west_terrain import dense


def _strips(config):
    """The lines that the plants grow along."""
    lines = {road.name: road.line for road in verge_roads(config["roads"])}
    for strip in config["strips"]:
        points, _ = dense(lines[strip["road"]] if "road" in strip else strip["line"])
        yield {"line": np.round(points[strip.get("after", 0)::3], 1).tolist(), "bothSides": "road" in strip,
               **{name: strip[name] for name in ("reach", "plants", "spacing")}}


def run():
    """Write data/road-mask-park.jpg and data/verges.json."""
    config = read_config("verges")
    write_park_mask()
    places = [{name: place[name] for name in ("outline", "plants", "spacing")} for place in config["rough"]]
    write_json(DATA / "verges.json", {"strips": list(_strips(config)), "rough": places, "bushes": config["bushes"]})
