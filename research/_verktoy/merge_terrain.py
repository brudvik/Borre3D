"""Puts Kartverket's four terrain tiles together to one 4 x 4 km model (UTM zone 32, 1 m).

Tiles that are missing inside the files are sea, and are set to 0. Also draws a shaded relief.
"""
import pathlib

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
FOLDER = pathlib.Path(__file__).parent.parent / "02_fritt_med_kreditering_CC-BY/kartverket_terreng"
# TIFF tags for the size and the position of the tiles inside a file.
TILE_WIDTH, TILE_LENGTH, TILE_OFFSETS = 322, 323, 325
WORLD_FILE = "1\n0\n0\n-1\n581000.5\n6585499.5\n"


def read_tile(model, east, north):
    """The heights of one of the four files."""
    image = Image.open(FOLDER / f"{model}1_utm32_{east}_{north}.tif")
    tags = image.tag_v2
    heights = np.array(image).astype("f4")
    empty = 0
    if TILE_OFFSETS in tags:
        width, length = tags[TILE_WIDTH], tags[TILE_LENGTH]
        columns = -(-image.width // width)
        for number, offset in enumerate(tags[TILE_OFFSETS]):
            if offset == 0:
                row, column = divmod(number, columns)
                heights[row * length:(row + 1) * length, column * width:(column + 1) * width] = 0
                empty += 1
    invalid = ~np.isfinite(heights) | (heights < -50) | (heights > 600)
    print(model, east, north, "empty tiles", empty, "other points without data", invalid.sum())
    heights[invalid] = 0
    return heights


def shaded_relief(heights):
    """A picture of the terrain with light from one side."""
    slope_y, slope_x = np.gradient(heights * 2)
    normal = 1 / np.sqrt(1 + slope_x**2 + slope_y**2)
    shade = (slope_x * .6 + slope_y * .6 + .55) * normal
    return Image.fromarray((np.clip(shade * .75 + .2, 0, 1) * 255).astype("u1"))


def main():
    """Merge the terrain model (dtm) and the surface model with houses and trees (dom)."""
    for model in ("dtm", "dom"):
        rows = [np.hstack([read_tile(model, east, north) for east in (581000, 583000)])
                for north in (6583500, 6581500)]
        heights = np.vstack(rows)
        print(model, heights.min(), heights.max())
        name = f"{model}1_samlet_utm32_581000_6581500_4000x4000"
        Image.fromarray(heights).save(FOLDER / f"{name}.tif")
        (FOLDER / f"{name}.tfw").write_text(WORLD_FILE)
        shaded_relief(heights).save(FOLDER / f"skyggerelieff_{model}.png")


if __name__ == "__main__":
    main()
