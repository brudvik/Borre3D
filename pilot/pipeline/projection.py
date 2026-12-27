"""Map projections: latitude/longitude and UTM zone 32 to and from the local coordinates (UTM zone 33).

Written out by hand with the usual series for the GRS80 ellipsoid, so the pipeline needs no map library.
The error is below a millimetre in this area.
"""
import math

import numpy as np

from .area import ORIGIN_EAST, ORIGIN_NORTH

SEMI_MAJOR = 6378137.
FLATTENING = 1 / 298.257222101
E2 = FLATTENING * (2 - FLATTENING)
EP2 = E2 / (1 - E2)
UTM_SCALE = .9996


def _meridian_arc(latitude, lib):
    """Distance along the meridian from the equator; ``lib`` is math or numpy."""
    return SEMI_MAJOR * ((1 - E2 / 4 - 3 * E2**2 / 64 - 5 * E2**3 / 256) * latitude
                         - (3 * E2 / 8 + 3 * E2**2 / 32 + 45 * E2**3 / 1024) * lib.sin(2 * latitude)
                         + (15 * E2**2 / 256 + 45 * E2**3 / 1024) * lib.sin(4 * latitude)
                         - 35 * E2**3 / 3072 * lib.sin(6 * latitude))


def _transverse_mercator(latitude, delta_longitude, lib):
    """UTM easting and northing from radians, relative to the central meridian."""
    n = SEMI_MAJOR / lib.sqrt(1 - E2 * lib.sin(latitude)**2)
    t = lib.tan(latitude)**2
    c = EP2 * lib.cos(latitude)**2
    a = delta_longitude * lib.cos(latitude)
    m = _meridian_arc(latitude, lib)
    east = UTM_SCALE * n * (a + (1 - t + c) * a**3 / 6
                            + (5 - 18 * t + t**2 + 72 * c - 58 * EP2) * a**5 / 120) + 5e5
    north = UTM_SCALE * (m + n * lib.tan(latitude) * (
        a**2 / 2 + (5 - t + 9 * c + 4 * c**2) * a**4 / 24
        + (61 - 58 * t + t**2 + 600 * c - 330 * EP2) * a**6 / 720))
    return east, north


def lat_lon_to_local(latitude, longitude):
    """Local coordinates of a position in degrees."""
    east, north = _transverse_mercator(math.radians(latitude), math.radians(longitude - 15.), math)
    return east - ORIGIN_EAST, north - ORIGIN_NORTH


def local_to_utm32(x, y):
    """UTM zone 32 easting and northing of local coordinates (the terrain models use zone 32)."""
    east = np.asarray(x, float) + ORIGIN_EAST
    north = np.asarray(y, float) + ORIGIN_NORTH
    mu = north / UTM_SCALE / (SEMI_MAJOR * (1 - E2 / 4 - 3 * E2**2 / 64 - 5 * E2**3 / 256))
    e1 = (1 - np.sqrt(1 - E2)) / (1 + np.sqrt(1 - E2))
    foot = (mu + (3 * e1 / 2 - 27 * e1**3 / 32) * np.sin(2 * mu)
            + (21 * e1**2 / 16 - 55 * e1**4 / 32) * np.sin(4 * mu) + 151 * e1**3 / 96 * np.sin(6 * mu))
    c = EP2 * np.cos(foot)**2
    t = np.tan(foot)**2
    n = SEMI_MAJOR / np.sqrt(1 - E2 * np.sin(foot)**2)
    r = SEMI_MAJOR * (1 - E2) / (1 - E2 * np.sin(foot)**2)**1.5
    d = (east - 5e5) / (n * UTM_SCALE)
    latitude = foot - n * np.tan(foot) / r * (
        d**2 / 2 - (5 + 3 * t + 10 * c - 4 * c**2 - 9 * EP2) * d**4 / 24
        + (61 + 90 * t + 298 * c + 45 * t**2 - 252 * EP2 - 3 * c**2) * d**6 / 720)
    longitude = (d - (1 + 2 * t + c) * d**3 / 6
                 + (5 - 2 * c + 28 * t - 3 * c**2 + 8 * EP2 + 24 * t**2) * d**5 / 120) / np.cos(foot)
    return _transverse_mercator(latitude, longitude + math.radians(15) - math.radians(9), np)
