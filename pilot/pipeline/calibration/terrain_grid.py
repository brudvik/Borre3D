"""Turns Kartverket's 1 m terrain model (UTM zone 32) into the 1 m grid in local coordinates.

The other half of the old tool, which put together the 1964 mosaic in ``inputs/ortho-1964.png`` from
screenshots, was dropped because the screenshots are gone.
"""
import numpy as np

from . import output_folder
from ..terrain import GRID_REACH, wide_height


def main():
    """Write terrain-1m.npy, with north up and the origin in the middle."""
    steps = np.arange(-GRID_REACH, GRID_REACH + 1.)
    x, y = np.meshgrid(steps, -steps)
    heights = wide_height(x, y).astype("f4")
    np.save(output_folder() / "terrain-1m.npy", heights)
    print(f"{heights.shape} heights from {heights.min():.1f} to {heights.max():.1f} m")


if __name__ == "__main__":
    main()
