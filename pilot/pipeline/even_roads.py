"""Even roads on the terrain of the village and of Borreparken."""
import cv2

from .files import terrain_grid, unpack_heights
from .terrain_lattice import Lattice
from .west_terrain import dense


def even_grid(grid, roads):
    """A terrain grid with even roads. Each road has a line and a width in metres, the most important road first."""
    spacing, heights = grid["d"], unpack_heights(grid) / 100.
    east, south = grid["x0"] + (grid["nx"] - 1) * spacing, grid["y0"] - (grid["ny"] - 1) * spacing
    lattice = Lattice([grid["x0"], south, east, grid["y0"]], spacing, lambda x, y: heights)
    laid = []
    for road in roads:
        points, angles = dense(road.line)
        x, y = points.T
        inside = (x > grid["x0"] + 1) & (x < east - 1) & (y > south + 1) & (y < grid["y0"] - 1)
        if inside.sum() > 4:
            level = lattice.drawn(x[inside], y[inside])
            level = cv2.GaussianBlur(level[:, None], (1, 0), sigmaX=1, sigmaY=5, borderType=cv2.BORDER_REPLICATE)[:, 0]
            laid.append((points[inside], angles[inside], level, road.width))
    lattice.even_roads(laid)
    return terrain_grid(grid["x0"], grid["y0"], grid["nx"], grid["ny"], spacing, lattice.heights)
