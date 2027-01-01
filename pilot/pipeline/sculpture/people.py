"""What the statues of people have in common: heads, hands and boots."""
import numpy as np

from .clay import Clay, turned


class Part:
    """A part with its own middle, direction and size, so that it can be made in its own measures."""

    def __init__(self, clay, at, turn=None, size=1.):
        self.clay, self.at, self.size = clay, np.array(at, float), size
        self.turn = np.eye(3) if turn is None else turn

    def spot(self, point):
        """A point of the part, as a point in the clay."""
        return self.turn @ (np.array(point, float) * self.size) + self.at

    def ball(self, at, radii, soft=.02, turn=None, carve=False):
        """An ellipsoid, as in ``Clay``."""
        own = self.turn if turn is None else self.turn @ turn
        self.clay.ball(self.spot(at), np.broadcast_to(np.array(radii, float), 3) * self.size, soft * self.size, own,
                       carve)

    def tube(self, points, soft=.02, carve=False, steps=8):
        """A rope, as in ``Clay``."""
        self.clay.tube([(*self.spot(p[:3]), p[3] * self.size) for p in points], soft * self.size, carve, steps=steps)

    def box(self, at, half, round_=.01, soft=.004, turn=None, carve=False):
        """A box, as in ``Clay``."""
        own = self.turn if turn is None else self.turn @ turn
        half = np.array(half, float) * self.size
        self.clay.box(self.spot(at), half, round_ * self.size, soft * self.size, own, carve)

    def loft(self, rings, soft=.02, power=2, folds=None, carve=False, steps=8):
        """A body through rings, as in ``Clay``."""
        rings = np.array(rings, float) * self.size
        self.clay.loft(rings, soft * self.size, power, folds, carve, self.at, self.turn, steps)


def head(clay, at, height, turn=None, lean=1., old=0., ears=True):
    """A head with a face. ``at`` is the middle between the ears; ``lean``: below 1 for a thin face.

    Measures are in heights of the head: the eyes are half-way up. ``old`` deepens the lines. ``ears`` is their size, or
    none.
    """
    h = Part(clay, at, turn, height)
    w = lean
    h.ball((0, .13, -.05), (.325 * w, .365, .405), .03)
    h.ball((0, -.1, .09), (.25 * w, .37, .27), .08)
    h.ball((0, -.29, .1), (.2 * w, .16, .225), .07)
    h.ball((0, -.425, .25), (.085, .06, .065), .06)
    for e in (-1, 1):
        h.ball((e * .175 * w, -.085, .2), (.09, .06, .085), .09)
        h.tube([(e * .225 * w, -.12, .02, .06), (e * .175 * w, -.32, .06, .06), (e * .07, -.42, .2, .05)], .08)
        h.ball((e * .13, .002, .395), (.088, .05, .085), .05, carve=True)
        h.ball((e * .13, -.004, .276), (.062, .05, .066), .006)
        h.ball((e * .134, -.002, .347), (.019, .021, .014), .004, carve=True)
        h.tube([(e * .058, -.002, .305, .012), (e * .13, .034, .331, .016), (e * .205, -.002, .275, .013)], .01)
        h.tube([(e * .062, -.014, .305, .01), (e * .13, -.042, .32, .013), (e * .2, -.012, .275, .011)], .012)
        h.tube([(e * .04, .062, .335, .03), (e * .13, .085, .325, .032), (e * .225 * w, .05, .24, .026)], .04)
        h.ball((e * .044, -.178, .378), (.033, .03, .042), .02)
        h.ball((e * .022, -.2, .4), (.014, .01, .018), .008, carve=True)
        h.tube([(e * .075, -.17, .37, .006 + .006 * old), (e * .13, -.3, .3, .007)], .03 + .02 * old, carve=True)
        if old:
            h.tube([(e * .07, -.055, .315, .006), (e * .15, -.085, .285, .006)], .03, carve=True)
            h.ball((e * .25, -.25, .22), (.05, .1, .06), .12, carve=True)
        if ears:
            ear = turned(0, e * 22, e * -6)
            k = float(ears)
            out = e * (.325 * w + .035 * (k - 1))
            h.ball((out, -.03, -.035), (.03 * k, .115 * k, .068 * k), .02, ear)
            h.ball((out + e * .027, -.01, -.02), (.02 * k, .068 * k, .036 * k), .02, ear, carve=True)
    for y in (.17, .215) if old else ():
        h.tube([(-.13, y - .016, .318, .003), (-.05, y, .345, .004), (.05, y - .004, .345, .004),
                (.13, y - .016, .318, .003)], .035, carve=True)
    h.tube([(0, .055, .325, .036), (0, -.06, .385, .035), (0, -.15, .43, .042)], .035)
    h.ball((0, -.168, .428), (.043, .038, .042), .025)
    h.tube([(-.1, -.283, .285, .012), (-.035, -.262, .335, .02), (0, -.268, .34, .018), (.035, -.262, .335, .02),
            (.1, -.283, .285, .012)], .025)
    h.tube([(-.085, -.312, .285, .014), (0, -.325, .335, .024), (.085, -.312, .285, .014)], .025)
    h.tube([(-.105, -.288, .315, .005), (0, -.291, .366, .006), (.105, -.288, .315, .005)], .01, carve=True)
    h.tube([(-.05, -.375, .315, .012), (0, -.378, .325, .014), (.05, -.375, .315, .012)], .04, carve=True)
    return h


def child_face(h):
    """The head of a small child without hair: high forehead, full cheeks and a stub of a nose. ``h`` is a Part."""
    h.ball((0, .1, -.05), (.39, .42, .45), .06)
    h.ball((0, -.13, .08), (.34, .33, .32), .1)
    h.ball((0, -.36, .26), (.11, .08, .09), .06)
    h.ball((0, -.04, .4), (.06, .055, .065), .035)
    h.tube([(-.1, -.215, .345, .02), (0, -.205, .388, .026), (.1, -.215, .345, .02)], .02)
    h.tube([(-.08, -.25, .345, .02), (0, -.26, .382, .028), (.08, -.25, .345, .02)], .02)
    h.tube([(-.1, -.23, .372, .005), (0, -.233, .414, .006), (.1, -.23, .372, .005)], .01, carve=True)
    for e in (-1, 1):
        h.ball((e * .21, -.13, .25), (.12, .11, .11), .06)
        h.ball((e * .15, .045, .43), (.085, .045, .06), .03, carve=True)
        h.ball((e * .15, .035, .355), (.062, .042, .05), .008)
        h.tube([(e * .07, .02, .405, .01), (e * .15, .065, .41, .014), (e * .23, .015, .355, .01)], .01)


def hand(clay, at, turn, length=.185, bend=0., side=1, spread=.2):
    """A hand that hangs down from the wrist at ``at``: the back of the hand looks along u of the part, times ``side``.

    ``bend`` is how much the fingers are closed: 0 is straight, and 1 is a fist.
    """
    p = Part(clay, at, turn, length)
    p.tube([(0, .06, 0, .15), (0, -.12, 0, .16)], .06)
    p.ball((0, -.28, 0), (.1, .25, .215), .08)
    for i, (v, long_) in enumerate(((.16, .43), (.055, .48), (-.05, .45), (-.145, .36))):
        v2 = v * (1 + spread)
        line, spot, angle = [(0, -.44, v, .072)], np.array([0., -.44, v]), 0
        for part in (.42, .32, .26):
            angle += bend * (1.5, 1.7, 1.2)[len(line) - 1] + .12
            spot = spot + np.array([-side * np.sin(angle), -np.cos(angle), (v2 - v) * .5]) * long_ * part
            line.append((*spot, .07 - .006 * len(line)))
        p.tube(line, .018 + .002 * i, steps=5)
    thumb = [(-side * .03, -.14, .17, .085), (-side * .1, -.3, .27 - .06 * bend, .07),
             (-side * (.13 + .1 * bend), -.46, .27 - .16 * bend, .058)]
    p.tube(thumb, .035)
    return p


def aim_hand(fingers, palm, side):
    """The turn of a hand from the directions that the fingers and the palm point. ``side`` as in ``hand``."""
    fingers = np.array(fingers, float) / np.linalg.norm(fingers)
    palm = np.array(palm, float) - fingers * (fingers @ palm)
    across = -side * palm / np.linalg.norm(palm)
    return np.stack([across, -fingers, np.cross(across, -fingers)], 1)


def boot(clay, at, turn, length=.3, high=.12, blunt=1.):
    """A boot on the ground at ``at``, which points forward. ``at`` is under the ankle."""
    p = Part(clay, at, turn, length)
    p.tube([(0, .2, -.16, .165), (0, .19, .1, .175), (0, .16, .42, .165 * blunt), (0, .14, .53, .14 * blunt)], .05)
    p.tube([(0, .2, -.12, .17), (0, high / length, -.1, .16)], .08)
    p.box((0, .035, -.19), (.15, .04, .13), .02, .01)
    p.loft([(0, 0, .17, .183 * blunt, .54), (.065, 0, .17, .188 * blunt, .545)], .004, 2.6)
    return p


def officer_cap(h):
    """The cap of a naval officer on a head: a band, a peak, a badge, and a wide soft crown, highest in front."""
    turn = turned(-9, 0, 0)
    clay, at, size = h.clay, h.spot((0, .24, -.03)), h.size
    own = Part(clay, at, h.turn @ turn, size)
    own.loft([(-.1, 0, 0, .335, .425), (.07, 0, 0, .345, .435)], .012)
    # the crown leans backwards, so that it hangs over the band behind
    soft = Part(clay, own.spot((0, .1, 0)), h.turn @ turn @ turned(-21, 0, 0), size)
    soft.loft([(-.06, 0, .01, .345, .42), (0, 0, -.015, .415, .5), (.06, 0, -.03, .435, .525), (.12, 0, -.03, .4, .48),
               (.165, 0, -.02, .26, .33)], .015, 2, lambda a, y: .005 * np.sin(5 * a + 1) * (np.abs(np.cos(a)) + .3))
    own.ball((0, .23, .28), (.22, .17, .13), .1)
    for u, lean in ((-.17, .05), (.16, -.05), (.05, .03)):
        own.tube([(u, .1, .4, .02), (u + lean, .27, .3, .026), (u + 1.6 * lean, .31, .1, .015)], .05)
    # the peak slopes down over the forehead
    peak = clay.like()
    p = Part(peak, at, h.turn @ turn @ turned(24, 0, 0), size)
    p.loft([(-.03, 0, .22, .31, .35), (-.002, 0, .22, .315, .355)], .004)
    p.box((0, 0, -.3), (.6, .3, .4), carve=True)
    clay.add(peak, .004)
    own.ball((0, .1, .43), (.06, .085, .035), .008)
    own.ball((0, .2, .415), (.03, .035, .03), .008)
    own.tube([(-.27, -.045, .33, .016), (0, -.05, .445, .017), (.27, -.045, .33, .016)], .004)


def fine_head(at, height, turn=None, cell=.0022, neck=.062, triangles=7000, **look):
    """A head in a block of its own, with smaller cubes. Its neck goes down into the clothes of the body.

    Gives the clay and its number of triangles, and the part, for those who put on hair or a cap.
    """
    at = np.array(at, float)
    clay = Clay(at - (.62 * height, .95 * height, .62 * height), at + (.62 * height, .75 * height, .62 * height),
                cell)
    clay.tube([(at[0], at[1] - .85 * height, at[2] - .1 * height, neck), (at[0], at[1] - .3 * height, at[2], neck)],
              .02)
    part = head(clay, at, height, turn, **look)
    return (clay, triangles), part


def fine_hand(at, turn, length=.185, triangles=2200, **look):
    """A hand in a block of its own. Its wrist goes up into the sleeve."""
    at = np.array(at, float)
    clay = Clay(at - length * 1.15, at + length * 1.15, .0026)
    hand(clay, at, turn, length, **look)
    return clay, triangles
