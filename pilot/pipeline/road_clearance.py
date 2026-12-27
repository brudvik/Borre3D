"""Nothing may stand in the road: moves plants, poles, hedges and fences out to the nearest road edge."""
import numpy as np

from .area import SCALE, X_MIN, Y_MAX
from .raster import blur
from .road_mask import signed_distance
from .roads import roads_mask


def _points_along(line):
    """Points at most .7 m apart along a line."""
    points = []
    for (x1, y1), (x2, y2) in zip(line[:-1], line[1:]):
        count = max(2, int(np.hypot(x2 - x1, y2 - y1) / .7))
        points += [(x1 + (x2 - x1) * part, y1 + (y2 - y1) * part) for part in np.linspace(0, 1, count)]
    return points


class RoadClearance:
    """Knows how far inside a road any point of the near area is, and which way leads out."""

    def __init__(self):
        """Measure the distance to the road edges once."""
        self.depth_map = blur(signed_distance(roads_mask(), SCALE), 2)
        self.gradient_y, self.gradient_x = np.gradient(self.depth_map)

    def depth(self, x, y):
        """Metres inside the road; negative outside it."""
        row, column = int((Y_MAX - y) * SCALE), int((x - X_MIN) * SCALE)
        rows, columns = self.depth_map.shape
        if 0 <= row < rows and 0 <= column < columns:
            return float(self.depth_map[row, column])
        return -9.

    def move_out(self, x, y, margin):
        """Move a point in short steps until it is ``margin`` metres outside the road."""
        for _ in range(60):
            if self.depth(x, y) < -margin:
                break
            row, column = int((Y_MAX - y) * SCALE), int((x - X_MIN) * SCALE)
            uphill = np.array([self.gradient_x[row, column], -self.gradient_y[row, column]])
            size = np.linalg.norm(uphill)
            # In the middle of a road there is no slope to follow, so pick a fixed direction.
            uphill = uphill / size if size > 1e-4 else np.array([.7, .7])
            x -= uphill[0] * .3
            y -= uphill[1] * .3
        return round(float(x), 1), round(float(y), 1)

    def clear_plants(self, plants, margin_of):
        """Move plants out of the road; ``margin_of`` gives the margin for a plant. Returns how many."""
        moved = 0
        for plant in plants:
            margin = margin_of(plant)
            if self.depth(plant[1], plant[2]) > -margin:
                plant[1], plant[2] = self.move_out(plant[1], plant[2], margin)
                moved += 1
        return moved

    def clear_poles(self, poles):
        """Move poles out of the road and return how many were moved."""
        moved = 0
        for pole in poles:
            if self.depth(pole[0], pole[1]) > -.4:
                pole[0], pole[1] = self.move_out(pole[0], pole[1], .5)
                moved += 1
        return moved

    def clear_line(self, item, margin):
        """Shift a whole hedge or fence until no part of it is in the road."""
        for _ in range(8):
            worst = max(_points_along(item[0]), key=lambda point: self.depth(*point))
            if self.depth(*worst) < -margin:
                break
            target = self.move_out(*worst, margin + .1)
            dx, dy = target[0] - worst[0], target[1] - worst[1]
            item[0] = [[round(x + dx, 2), round(y + dy, 2)] for x, y in item[0]]
