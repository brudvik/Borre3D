"""Step ``adal``: data/adal-land.json, and the pictures of the ground in the valley from Skoppum to Dal.

The roads, the yards and what has changed since are in config/adal.json. They were traced in the aerial photos of 1960
(south of Kimestadveien) and of 18 May 1964 (north of it, both norgeibilder.no) and checked against OpenStreetMap. How
the heights are made is told in adal_ground.py, and the rest in farmland.py. The step takes the simple trees out of
data/scene.json where its tiles lie.
"""
from .adal_ground import laser_height, railway, valley_ground
from .farmland import Farmland, make_farmland
from .files import read_config
from .raster import Canvas


def run():
    """Write the terrain and the trees, and the pictures of the tiles."""
    config = read_config("adal")
    return make_farmland(Farmland(
        name="adal", photos="adal_kjaer_1960", area=Canvas(west=-3340, north=300, scale=1, width=2100, height=3450),
        laser=laser_height, ground=valley_ground,
        tracks={"mainLine": railway(), "adalLoop": config["loop"], "adalSiding": config["siding"]},
        houses=("adal", "skoppum", "aasgaardstrand"), beside=("skoppum",)))
