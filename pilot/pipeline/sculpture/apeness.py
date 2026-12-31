"""The portrait of Ole Rasmussen Apeness on the stone at Apenes, by Sigurd Nome, 1958: a plate of bronze in low relief.

Shaped after Torolf Hoff's photographs from the days when the stone was raised, and one in colour from later.
"""
import numpy as np

from .clay import FAR, Clay
from .people import head, turned

FLAT = .42  # the relief has this much of the depth of a real head


def _flatten(clay, share):
    """Presses everything in front of the plate together, to a share of its depth."""
    at = (clay.axes[2] / share - clay.low[2]) / clay.cell
    low = np.clip(np.floor(at).astype(int), 0, clay.shape[2] - 2)
    part = np.clip(at - low, 0, 1).astype("f4")
    pressed = clay.field[..., low] * (1 - part) + clay.field[..., low + 1] * part
    clay.field = np.ascontiguousarray(pressed, "f4")  # Blender reads the numbers in the order they lie
    clay.field[..., clay.axes[2] < -.004] = FAR


def _face(f):
    """A broad, stern face that looks a little to one side."""
    h = head(f, (-.03, .222, .006), .306, turned(3, -9, 0), 1.08, ears=False)
    # full cheeks and a heavy jaw, with a fold below the chin
    for e in (-1, 1):
        h.ball((e * .2, -.27, .13), (.085, .14, .13), .09)
        h.ball((e * .135, .012, .33), (.08, .036, .045), .035, carve=True)
        h.ball((e * .132, -.004, .272), (.07, .036, .06), .012)
        h.tube([(e * .05, .062, .355, .02), (e * .13, .082, .345, .024), (e * .235, .035, .25, .02)], .035)
        h.tube([(e * .09, -.19, .37, .006), (e * .155, -.31, .31, .006)], .05, carve=True)
        h.ball((e * .052, -.178, .385), (.036, .03, .042), .02)
    h.tube([(-.2, -.41, .1, .06), (0, -.475, .2, .07), (.2, -.41, .1, .06)], .05)
    h.ball((0, -.42, .26), (.12, .06, .07), .07)
    h.tube([(-.13, -.29, .325, .007), (0, -.291, .375, .008), (.13, -.29, .325, .007)], .012, carve=True)


def apeness_relief():
    """The plate, .34 by .39 metres. Its lower edge is at y = 0, and its surface at v = 0."""
    f = Clay((-.18, -.008, -.012), (.18, .4, .19), .0025)
    # coat, waistcoat and the ruffled cloth around the neck
    f.loft([(0, -.01, -.045, .17, .085), (.035, -.015, -.04, .14, .08), (.075, -.02, -.02, .07, .07)], .02)
    for e, reach in ((-1, .085), (1, .1)):
        f.tube([(-.02 + e * .05, .06, .036, .006), (-.02 + e * .065, .03, .036, .007),
                (-.02 + e * reach, -.005, .03, .007)], .012)
    for k, u in enumerate(np.linspace(-.066, .034, 6)):
        f.ball((u, .044 - .007 * (k % 2), .056 - 4 * (u + .016) ** 2), (.012, .016, .013), .009)
    _face(f)
    f.ball((.055, .2, -.01), (.05, .13, .03), .03)
    f.ball((-.105, .19, -.01), (.03, .13, .03), .03)
    # the hair is combed back from the forehead, and falls over the ears
    f.tube([(-.1, .3, .045, .024), (-.075, .33, .06, .026), (-.03, .345, .066, .027), (.02, .333, .062, .03),
            (.05, .3, .05, .034)], .02)
    f.tube([(-.03, .345, .04, .022), (.034, .333, .045, .034), (.08, .27, .05, .04), (.106, .19, .05, .046),
              (.108, .112, .045, .05)], .02)
    f.tube([(-.03, .345, .04, .022), (-.088, .312, .045, .025), (-.117, .25, .045, .022), (-.13, .18, .04, .026),
              (-.128, .088, .045, .036)], .02)
    # the edge of the face against the hair, where the light stops
    f.tube([(-.107, .235, .08, .003), (-.108, .2, .08, .006), (-.1, .13, .085, .006), (-.075, .075, .08, .005)], .01,
           carve=True)
    f.tube([(.05, .27, .1, .005), (.063, .2, .085, .006), (.058, .13, .085, .006), (.035, .07, .08, .005)], .01,
           carve=True)
    _flatten(f, FLAT)
    plate = f.like()
    plate.box((0, .1935, -.006), (.168, .1915, .006), .001, .001)
    f.add(plate, .003)
    # nothing sticks out of the plate at the sides or below
    u, y = np.meshgrid(f.axes[0], f.axes[1], indexing="ij")
    out = np.maximum(np.abs(u) - .168, np.maximum(-y - -.002, y - .385))
    f.field = np.maximum(f.field, out[..., None].astype("f4"))
    return [(f, 15000)]
