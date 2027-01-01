"""The terrain between the detailed areas as one lattice of points, so that tiles beside each other agree.

On the lattice the roads are made even: the page draws straight triangles between the points, and beside a road on
a slope they would cut up through its surface.
"""
import cv2
import numpy as np
from scipy.spatial import cKDTree

from .files import terrain_grid
from .raster import blur

SHOULDER = 1.  # metres outside the edge of the road that are as even as the road
ROUNDS = 80
SPIKE = .25  # metres that a point of the ground may be above or below the road beside it
STITCH = 5  # metres from the border of a fine tile where it meets the coarse one


def _triangles(x, y, west, north, spacing):
    """Columns, rows and weights of the three corners of the drawn triangle around every point."""
    column, row = (x - west) / spacing, (north - y) / spacing
    i, j = np.floor(column).astype(int), np.floor(row).astype(int)
    u, v = column - i, row - j
    upper = u + v <= 1
    columns = np.stack([np.where(upper, i, i + 1), i + 1, i])
    rows = np.stack([np.where(upper, j, j + 1), j, j + 1])
    weights = np.stack([np.where(upper, 1 - u - v, u + v - 1), np.where(upper, u, 1 - v), np.where(upper, v, 1 - u)])
    return columns, rows, weights


class Lattice:
    """Heights at evenly spaced points in a rectangle."""

    def __init__(self, area, spacing, height_at):
        self.west, self.south, self.east, self.north = area
        self.spacing = spacing
        self.height_at = height_at
        xs = np.arange(self.west, self.east + .01, spacing)
        ys = np.arange(self.north, self.south - .01, -spacing)
        self.heights = np.array(height_at(*np.meshgrid(xs, ys)), float)

    def drawn(self, x, y):
        """Heights at any points of the surface that the page draws."""
        columns, rows, weights = _triangles(x, y, self.west, self.north, self.spacing)
        rows = np.clip(rows, 0, self.heights.shape[0] - 1)
        columns = np.clip(columns, 0, self.heights.shape[1] - 1)
        return (self.heights[rows, columns] * weights).sum(0)

    def even_road(self, points, angles, level, width, gaps=()):
        """Move the points beside a road until its surface is as high as its level all the way across.

        ``gaps`` are places where the road is on a bridge: x, y and metres around it.
        """
        self.even_roads([(points, angles, level, width)], gaps)

    def even_roads(self, roads, gaps=()):
        """The same for many roads: points, angles, level and width of each, the most important first.

        Where two of them meet, the ground follows the first one.
        """
        surfaces, lines = [], []
        for points, angles, level, width in roads:
            across = np.linspace(-1, 1, 9)[:, None] * (width / 2 + SHOULDER)
            x = (points[:, 0] - np.sin(angles) * across).ravel()
            y = (points[:, 1] + np.cos(angles) * across).ravel()
            free = np.ones(len(x), bool)
            for line, reach in lines:
                free &= line.query(np.c_[x, y], distance_upper_bound=reach)[0] >= reach
            surfaces.append(np.stack([x, y, np.broadcast_to(level, (9, len(points))).ravel()])[:, free])
            lines.append((cKDTree(points), width / 2 + SHOULDER))
        x, y, wanted = np.hstack(surfaces)
        keep = (x > self.west) & (x < self.east - .01) & (y < self.north) & (y > self.south + .01)
        for gap_x, gap_y, reach in gaps:
            keep &= np.hypot(x - gap_x, y - gap_y) > reach
        x, y, wanted = x[keep], y[keep], wanted[keep]
        columns, rows, weights = _triangles(x, y, self.west, self.north, self.spacing)
        index = rows * self.heights.shape[1] + columns
        size = self.heights.size
        total = np.maximum(np.bincount(index.ravel(), weights.ravel(), size), 1e-9)
        flat = self.heights.ravel()
        # a point that a road barely touches is held near the road, or it would end up as a spike
        lowest, highest, touched = np.full(size, np.inf), np.full(size, -np.inf), np.unique(index)
        for corner in index:
            np.minimum.at(lowest, corner, wanted - SPIKE)
            np.maximum.at(highest, corner, wanted + SPIKE)
        for _ in range(ROUNDS):
            error = wanted - (flat[index] * weights).sum(0)
            flat += np.bincount(index.ravel(), (weights * error).ravel(), size) / total
            flat[touched] = np.clip(flat[touched], lowest[touched], highest[touched])
        self.heights = flat.reshape(self.heights.shape)

    def tile(self, west, south, east, north):
        """A part of the lattice as a terrain grid."""
        first_column, first_row = round((west - self.west) / self.spacing), round((self.north - north) / self.spacing)
        columns, rows = round((east - west) / self.spacing) + 1, round((north - south) / self.spacing) + 1
        part = self.heights[first_row:first_row + rows, first_column:first_column + columns]
        return terrain_grid(west, north, columns, rows, self.spacing, part)

    def fine_tile(self, x, y, half, spacing):
        """A finer grid around a point. Its border lies along the lattice and meets it, so that no crack shows."""
        size = round(2 * half / self.spacing) * self.spacing
        west = float(self.west + round((x - half - self.west) / self.spacing) * self.spacing)
        north = float(self.north - round((self.north - y - half) / self.spacing) * self.spacing)
        east, south = west + size, north - size
        xs, ys = np.arange(west, east + .01, spacing), np.arange(north, south - .01, -spacing)
        x, y = np.meshgrid(xs, ys)
        border = np.minimum(np.minimum(x - west, east - x), np.minimum(y - south, north - y))
        share = np.clip(border / STITCH, 0, 1)
        share = share * share * (3 - 2 * share)
        heights = self.height_at(x, y) * share + self.drawn(x, y) * (1 - share)
        return terrain_grid(west, north, len(xs), len(ys), spacing, heights)


def even_out(heights, canvas, outlines):
    """Let the ground around flow evenly into a place that was dug or filled after 1964."""
    for outline in outlines:
        mask = cv2.dilate((canvas.polygon(outline) > .5).astype(np.uint8), np.ones((5, 5), np.uint8))
        rows, columns = np.nonzero(mask)
        part = np.s_[max(rows.min() - 40, 0):rows.max() + 40, max(columns.min() - 40, 0):columns.max() + 40]
        hidden = mask[part] > 0
        filled = np.where(hidden, heights[part][~hidden].mean(), heights[part])
        # like a skin stretched over the hole: first in large steps, then in small ones
        for reach in np.repeat([24, 12, 6, 3], 60):
            filled[hidden] = blur(filled, float(reach))[hidden]
        share = np.clip(blur(hidden.astype("f4"), 2) * 1.6, 0, 1)
        heights[part] = heights[part] * (1 - share) + filled * share


def dig_ponds(heights, canvas, ponds):
    """Give every pond a bed, a bank, and perhaps islands in a raster of heights with one point for each metre.

    ``walls`` of a pond are areas behind a dam of stone, where there is no bank of earth.
    """
    for pond in ponds:
        inside = (canvas.polygon(pond["outline"]) > .5).astype(np.uint8)
        for island in pond.get("islands", []):
            inside[canvas.polygon(island) > .5] = 0
        from_bank = cv2.distanceTransform(inside, cv2.DIST_L2, 5)
        to_water = cv2.distanceTransform(1 - inside, cv2.DIST_L2, 5)
        heights[inside > 0] = pond["level"] - np.minimum(.25 + from_bank[inside > 0] * .35, 1.6)
        # the dam: level near the water, and a slope on the other side
        bank = (to_water > 0) & (to_water < 11)
        for wall in pond.get("walls", []):
            bank &= canvas.polygon(wall) < .5
        top = pond["level"] + np.minimum(to_water[bank] * .12, .35) - np.maximum(to_water[bank] - 5, 0) * .4
        heights[bank] = np.maximum(heights[bank], top)


def plant_groves(groves, photo, taken, rng):
    """Trees and bushes in small woods that the search for tree tops misses, most of them where the photo is dark.

    ``photo`` gives the grey tone at points, and ``taken`` lists lines and points to keep away from, with the distance.
    """
    planted = {"trees": [], "bushes": []}
    away = [(cKDTree(np.asarray(points, float)), distance) for points, distance in taken]
    for grove in groves:
        outline = np.array(grove["outline"], "f4")
        (west, south), (east, north) = outline.min(0), outline.max(0)
        spacing = grove["spacing"]
        x, y = (values.ravel() for values in np.meshgrid(np.arange(west, east, spacing),
                                                         np.arange(south, north, spacing)))
        x, y = x + rng.uniform(-.4, .4, len(x)) * spacing, y + rng.uniform(-.4, .4, len(y)) * spacing
        keep = np.array([cv2.pointPolygonTest(outline, (float(a), float(b)), False) >= 0 for a, b in zip(x, y)])
        for tree, distance in away:
            keep &= tree.query(np.c_[x, y])[0] > distance
        x, y = x[keep], y[keep]
        tone = photo(x, y)
        chosen = tone < np.quantile(tone, grove["share"])
        kind = "bushes" if grove["height"][1] < 4 else "trees"
        for px, py in zip(x[chosen], y[chosen]):
            name = "bush" if kind == "bushes" else "birch" if rng.random() < .25 else "broadleaf"
            planted[kind].append([name, round(float(px), 1), round(float(py), 1),
                                  round(float(rng.uniform(*grove["height"])), 1)])
    return planted
