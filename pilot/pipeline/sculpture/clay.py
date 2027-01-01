"""Clay for the statues: a block of small cubes, where soft shapes are put on, melted together and carved away.

Each cube holds the distance to the surface, negative inside. Lengths are in metres,
and a point is (u, y, v): u to the
left of the figure, y up and v forward. Run inside Blender by ``cast.py``; only numpy is needed here.
"""
import numpy as np

FAR = .25  # the distance where there is nothing yet


def turned(rx=0, ry=0, rz=0):
    """Rotation matrix from degrees: first around u, then around y, then around v."""
    a, b, c = np.radians([rx, ry, rz])
    around_u = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    around_y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    around_v = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return around_v @ around_y @ around_u


def smooth_line(points, steps=8):
    """More points along a line, on a soft curve through the given ones. Extra columns, such as radii, follow along."""
    p = np.array(points, float)
    if len(p) < 3:
        return p
    ends = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, steps, endpoint=False)[:, None]
    parts = []
    for a, b, c, d in zip(ends, ends[1:], ends[2:], ends[3:]):
        bend, twist = 2 * a - 5 * b + 4 * c - d, 3 * b - a - 3 * c + d
        parts.append(.5 * (2 * b + (c - a) * t + bend * t ** 2 + twist * t ** 3))
    return np.vstack([*parts, p[-1:]])


class Clay:
    """A block of clay between two corners."""

    def __init__(self, low, high, cell=.005):
        self.low, self.cell = np.array(low, float), cell
        self.shape = tuple(np.ceil((np.array(high, float) - self.low) / cell).astype(int) + 1)
        self.field = np.full(self.shape, FAR, "f4")
        self.axes = [self.low[i] + np.arange(self.shape[i], dtype="f4") * cell for i in range(3)]

    def _cut(self, low, high):
        """The part of the block between two corners: slices, and the coordinates of its cubes."""
        a = np.clip(np.floor((np.array(low) - self.low) / self.cell).astype(int), 0, self.shape)
        b = np.clip(np.ceil((np.array(high) - self.low) / self.cell).astype(int) + 1, 0, self.shape)
        cut = tuple(slice(i, max(i, j)) for i, j in zip(a, b))
        u, y, v = (axis[s] for axis, s in zip(self.axes, cut))
        return cut, (u[:, None, None], y[None, :, None], v[None, None, :])

    def merge(self, cut, distance, soft, carve=False):
        """Puts a shape on, or carves it away, with a soft edge this many metres wide."""
        old = self.field[cut]
        if carve:
            old, distance = -old, distance
        k = max(soft, 1e-5)
        h = np.maximum(k - np.abs(old - distance), 0) / k
        new = np.minimum(old, distance) - h * h * k * .25
        self.field[cut] = -new if carve else new

    def ball(self, at, radii, soft=.02, turn=None, carve=False):
        """An ellipsoid."""
        at, radii = np.array(at, float), np.broadcast_to(np.array(radii, float), 3)
        reach = radii.max() + soft + .02
        cut, (u, y, v) = self._cut(at - reach, at + reach)
        p = self._local((u - at[0], y - at[1], v - at[2]), turn)
        k0 = np.sqrt(sum((q / r) ** 2 for q, r in zip(p, radii)))
        k1 = np.sqrt(sum((q / (r * r)) ** 2 for q, r in zip(p, radii))) + 1e-6
        self.merge(cut, k0 * (k0 - 1) / k1, soft, carve)

    @staticmethod
    def _local(p, turn):
        """Points as seen by a shape that is turned."""
        if turn is None:
            return p
        return tuple(sum(turn[j, i] * p[j] for j in range(3)) for i in range(3))

    def tube(self, points, soft=.02, carve=False, squash=None, steps=8):
        """A rope through points (u, y, v, radius), with round ends. ``squash``: (axis, factor), flatter that way."""
        line = smooth_line(points, steps)
        scale = np.ones(3)
        if squash:
            scale[squash[0]] = 1 / squash[1]
        reach = line[:, 3].max() + soft + .02
        cut, (u, y, v) = self._cut(line[:, :3].min(0) - reach, line[:, :3].max(0) + reach)
        best = None
        for a, b in zip(line, line[1:]):
            along = (b - a)[:3] * scale
            p = [(q - a[i]) * scale[i] for i, q in enumerate((u, y, v))]
            t = np.clip(sum(q * s for q, s in zip(p, along)) / max(along @ along, 1e-9), 0, 1)
            d = np.sqrt(sum((q - t * s) ** 2 for q, s in zip(p, along))) - (a[3] + (b[3] - a[3]) * t)
            best = d if best is None else np.minimum(best, d)
        self.merge(cut, best / scale.max(), soft, carve)

    def loft(self, rings, soft=.02, power=2, folds=None, carve=False, at=(0, 0, 0), turn=None, steps=8):
        """A body through rings (y, u, v, half width, half depth). ``power`` above 2 makes it squarer.

        ``folds`` gets the angle around the body, from the front towards the left, and the height, and gives metres to
        add outwards.
        """
        line = smooth_line(rings, steps)
        at = np.array(at, float)
        size = np.abs(line[:, 1:3]).max() + line[:, 3:].max()
        top, foot = line[:, 0].max(), line[:, 0].min()
        corners = np.array([[a, b, c] for a in (-size, size) for b in (foot, top) for c in (-size, size)])
        corners = (corners if turn is None else corners @ turn.T) + at
        reach = soft + .05
        cut, (u, y, v) = self._cut(corners.min(0) - reach, corners.max(0) + reach)
        u, y, v = np.broadcast_arrays(*self._local((u - at[0], y - at[1], v - at[2]), turn))
        order = np.argsort(line[:, 0])
        middle_u, middle_v, wide, deep = (np.interp(y, line[order, 0], line[order, i]) for i in (1, 2, 3, 4))
        u, v = u - middle_u, v - middle_v
        ratio = ((np.abs(u) / wide) ** power + (np.abs(v) / deep) ** power) ** (1 / power)
        radius = np.sqrt(u * u + v * v)
        distance = radius * (1 - 1 / np.maximum(ratio, 1e-3))
        distance = np.where(ratio < .05, -np.minimum(wide, deep), distance)
        if folds:
            distance = distance - folds(np.arctan2(u, v), y)
        # flat at the ends, with a small round edge
        cap = np.maximum(y - top, foot - y)
        r = .008
        both = np.hypot(np.maximum(distance + r, 0), np.maximum(cap + r, 0)) - r
        self.merge(cut, np.maximum(both, np.maximum(distance, cap)).astype("f4"), soft, carve)

    def box(self, at, half, round_=.01, soft=.004, turn=None, carve=False):
        """A box around a middle, with round edges."""
        at, half = np.array(at, float), np.array(half, float)
        reach = np.linalg.norm(half) + soft + .02
        cut, (u, y, v) = self._cut(at - reach, at + reach)
        p = self._local((u - at[0], y - at[1], v - at[2]), turn)
        q = [np.abs(s) - (h - round_) for s, h in zip(p, half)]
        outside = np.sqrt(sum(np.maximum(s, 0) ** 2 for s in q))
        self.merge(cut, outside + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - round_, soft, carve)

    def press(self, low, high, relief):
        """Moves the surface outwards inside a box, by metres that ``relief`` gives for u, y and v."""
        cut, (u, y, v) = self._cut(low, high)
        self.field[cut] = self.field[cut] - relief(u, y, v)

    def ridge(self, points, width, high, over, plane="front", steps=8):
        """A fold or a seam that follows the surface; a groove when ``high`` is below zero.

        ``points`` are (u, y) seen from the front or the back, or (v, y) seen from the left or the right. ``over`` is
        the least distance out from the middle where it is made, so that it only comes on one side.
        """
        line = smooth_line(points, steps)
        axis, sign = {"front": (2, 1), "back": (2, -1), "left": (0, 1), "right": (0, -1)}[plane]
        across = 2 - axis
        low, high_ = np.empty(3), np.empty(3)
        low[across], low[1] = line.min(0) - 3 * width
        high_[across], high_[1] = line.max(0) + 3 * width
        ends = sorted((over, over + sign * .6))
        low[axis], high_[axis] = ends
        cut, spots = self._cut(low, high_)
        a, y, out = spots[across], spots[1], spots[axis]
        nearest = np.full(np.broadcast_shapes(a.shape, y.shape), 9., "f4")
        for (a0, y0), (a1, y1) in zip(line, line[1:]):
            da, dy = a1 - a0, y1 - y0
            t = np.clip(((a - a0) * da + (y - y0) * dy) / max(da * da + dy * dy, 1e-9), 0, 1)
            nearest = np.minimum(nearest, np.hypot(a - a0 - t * da, y - y0 - t * dy))
        # it runs out softly at the ends
        length = np.hypot(*(line[-1] - line[0])) + 1e-6
        ends_off = np.minimum(np.hypot(a - line[0, 0], y - line[0, 1]), np.hypot(a - line[-1, 0], y - line[-1, 1]))
        fade = np.clip(ends_off / (.25 * length) + .25, 0, 1)
        inwards = np.clip(sign * (out - over) / .03, 0, 1)
        self.field[cut] = self.field[cut] - high * np.exp(-(nearest / width) ** 2) * fade * inwards

    def panel(self, corners, high, over, soft=.004):
        """Raises the front inside some corners (u, y): a lapel or a pocket. ``over`` as in ``ridge``."""
        cut, away, v = self._outline(corners, over)
        share = 1 / (1 + np.exp(-away / soft * 4))
        self.field[cut] = self.field[cut] - high * share * np.clip((v - over) / .03, 0, 1)

    def patch(self, corners, thick, over, soft=.003):
        """Lays a piece of cloth on the front, with sharp edges also where the front curves away. As ``panel``."""
        cut, away, v = self._outline(corners, over)
        self.merge(cut, np.maximum(np.maximum(self.field[cut] - thick, -away), over - v), soft)

    def _outline(self, corners, over):
        """The part of the block in front of some corners, the metres inside their outline, and how far out it is."""
        p = np.array(corners, float)
        cut, (u, y, v) = self._cut((*(p.min(0) - .03), over), (*(p.max(0) + .03), over + .6))
        edge, inside = 9., np.zeros(np.broadcast_shapes(u.shape, y.shape), bool)
        for (u0, y0), (u1, y1) in zip(p, np.roll(p, -1, 0)):
            du, dy = u1 - u0, y1 - y0
            t = np.clip(((u - u0) * du + (y - y0) * dy) / (du * du + dy * dy), 0, 1)
            edge = np.minimum(edge, np.hypot(u - u0 - t * du, y - y0 - t * dy))
            if dy:
                inside ^= ((y0 > y) != (y1 > y)) & (u < du * (y - y0) / dy + u0)
        return cut, np.where(inside, edge, -edge), v

    def add(self, other, soft=.004):
        """Puts another block on, with the same cubes."""
        a = np.round((other.low - self.low) / self.cell).astype(int)
        cut = tuple(slice(i, i + n) for i, n in zip(a, other.shape))
        self.merge(cut, other.field, soft)

    def like(self):
        """An empty block of the same size, for a part that is to keep a sharp edge."""
        empty = Clay.__new__(Clay)
        empty.low, empty.cell, empty.shape, empty.axes = self.low, self.cell, self.shape, self.axes
        empty.field = np.full(self.shape, FAR, "f4")
        return empty


def hills(seed, scale):
    """Soft hills in three dimensions, between -1 and 1: for rough clay and fur. ``scale``: hills for each metre."""
    random = np.random.default_rng(seed)
    waves = [(*random.normal(size=3) * scale * 2 * np.pi / 1.7, random.uniform(0, 6.28)) for _ in range(9)]

    def relief(u, y, v):
        return sum(np.sin(a * u + b * y + c * v + d) for a, b, c, d in waves) / 4.5
    return relief
