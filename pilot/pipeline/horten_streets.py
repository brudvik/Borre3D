"""The streets of Horten from the station to Torget and Lystlunden, read in the aerial photo of 1954."""
from functools import lru_cache

import numpy as np

from .files import read_config
from .roads import ASPHALT, GRAVEL, Road

SETTS = "setts"


@lru_cache(maxsize=1)
def town_config():
    """The file config/horten-town.json."""
    return read_config("horten-town")


def town_streets():
    """The streets as roads. Those with setts count as gravel in the road mask, and get their setts afterwards."""
    config = town_config()
    streets = [Road(name, line, width + 2 * float(np.max(pavement)), GRAVEL if surface == SETTS else surface)
               for name, line, width, surface, pavement in config["streets"]]
    return streets + [Road("path", line, width, GRAVEL) for line, width in config["paths"]]
