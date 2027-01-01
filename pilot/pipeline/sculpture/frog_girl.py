"""The girl with the frog by Arne Durban (1958), after the photo in Gjengangeren on 28 July 1958, seen from the side,
and one by Leif Preus in Hortenleksikon.

She squats on a round plate with her head bent, and holds the frog down at its edge. The figure
is simplified, and has got a plain dress.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, child_face, fine_hand

FLOOR = .055  # the top of the plate
FOOT = -.04  # its lower edge


def _bowl_head():
    """A head that is bent over the frog, with thick, straight hair that is cut round like a bowl."""
    at, size = np.array((0, .52, .218)), .212
    clay = Clay(at - .165, at + .165, .0024)
    clay.tube([(0, .43, .1, .036), (0, .5, .17, .036)], .015)
    h = Part(clay, at, turned(56, 0, 0), size)
    child_face(h)
    hair = clay.like()
    c = Part(hair, at, h.turn, size)
    c.ball((0, .12, -.07), (.47, .46, .5), .02)
    c.ball((0, -.1, -.13), (.47, .3, .37), .1)
    c.ball((0, -.13, .46), (.33, .3, .36), .04, carve=True)
    c.ball((0, -.62, .05), (.7, .27, .7), .02, carve=True)

    def strands(u, y, v):
        """Lines that run from the crown and down to the edge."""
        p = [(a - b) / size for a, b in zip((u, y, v), at)]
        q = [sum(h.turn[j, i] * p[j] for j in range(3)) for i in range(3)]
        around = np.arctan2(q[0], q[2] + .12)
        waves = .6 * np.sin(38 * around + 3 * np.sin(5 * q[1])) + .4 * np.sin(61 * around + 2 * q[1])
        return .0015 * waves * np.clip(np.hypot(q[0], q[2] + .12) * 5 - .6, 0, 1)

    hair.press(at - .16, at + .16, strands)
    clay.add(hair, .004)
    return clay, 6500


def _ring(clay, at, turn, wide, deep, thick, soft=.004):
    """A band around an arm or a neck."""
    r = Part(clay, at, turn)
    around = np.linspace(0, 2 * np.pi, 17)
    r.tube([(wide * np.sin(a), 0, deep * np.cos(a), thick) for a in around], soft, steps=3)


def _dress(clay):
    """A curved back, a wide skirt that hangs from the knees, a collar and puffed sleeves."""
    d = clay.like()
    d.tube([(0, .19, -.1, .1), (0, .29, -.07, .1), (0, .385, 0, .088), (0, .43, .055, .068)], .03)
    ripples = hills(91, 5)

    def folds(around, y):
        """Deeper towards the hem."""
        deep = np.clip((.36 - y) / .2, 0, 1)
        return .0085 * deep * np.sin(15 * around + 1.6 * np.sin(3 * around) + 2 * ripples(np.sin(around), y, 0))

    d.loft([(.112, 0, -.012, .208, .182), (.2, 0, -.012, .196, .168), (.29, 0, -.01, .178, .148),
            (.335, 0, -.02, .14, .11)], .05, 2.3, folds)
    for e in (-1, 1):
        d.ball((e * .132, .318, .08), (.062, .052, .066), .05)
        d.ball((e * .062, .425, .05), (.052, .042, .05), .04)
        d.ball((e * .106, .4, .066), (.05, .052, .052), .02)
        _ring(d, (e * .106, .356, .098), turned(-35, 0, 0), .042, .042, .0095)
    # it is hollow under the hem
    d.loft([(.05, 0, -.012, .192, .166), (.125, 0, -.012, .19, .164), (.15, 0, -.012, .16, .13)], .006, 2.3, carve=True)
    _ring(d, (0, .462, .098), turned(48, 0, 0), .054, .05, .013, .012)
    _ring(d, (0, .305, -.055), turned(26, 0, 0), .103, .1, .007, .012)
    clay.add(d, .003)


def _frog(clay):
    """A small frog that sits at the edge of the plate and looks out."""
    f = Part(clay, (0, FLOOR + .004, .222), turned(-24, 0, 0), .1)
    f.ball((0, .24, 0), (.24, .2, .38), .05)
    f.ball((0, .32, .33), (.2, .13, .2), .06)
    f.tube([(-.16, .29, .43, .012), (0, .28, .53, .012), (.16, .29, .43, .012)], .01, carve=True)
    for e in (-1, 1):
        f.ball((e * .12, .44, .3), (.06, .065, .065), .02)
        f.tube([(e * .2, .2, -.25, .1), (e * .34, .2, .02, .085), (e * .3, .04, -.2, .05), (e * .36, .02, .05, .04)],
               .03)
        f.tube([(e * .17, .2, .22, .06), (e * .24, .05, .3, .045), (e * .25, -.04, .4, .045)], .03)


def frog_girl():
    """The girl, the frog and the round plate they are on."""
    clay = Clay((-.3, FOOT - .01, -.3), (.3, .52, .3), .0042)
    # a wide ring with a smaller one on it, and a low rim around the top
    clay.loft([(FOOT, 0, 0, .276, .276), (.018, 0, 0, .28, .28), (.024, 0, 0, .276, .276)], .004)
    clay.loft([(.01, 0, 0, .25, .25), (FLOOR - .004, 0, 0, .252, .252), (FLOOR, 0, 0, .249, .249)], .004)
    waves = hills(92, 16)
    clay.press((-.3, .045, -.3), (.3, .07, .3), lambda u, y, v: .0018 * waves(u, y, v))
    for e in (-1, 1):
        clay.tube([(e * .138, .325, .115, .05), (e * .128, .22, .055, .045), (e * .115, .11, -.005, .032),
                   (e * .115, FLOOR + .03, -.012, .031)], .015)
        clay.tube([(e * .115, FLOOR + .024, -.03, .029), (e * .122, FLOOR + .024, .04, .028),
                   (e * .132, FLOOR + .015, .1, .025)], .02)
        for k in range(4):
            clay.ball((e * (.116 + k * .012), FLOOR + .012, .13 - .005 * k), (.0075, .01, .013), .004)
        clay.ball((e * .104, FLOOR + .013, .128), (.011, .012, .016), .004)
    _dress(clay)
    hands = []
    for e in (-1, 1):
        # arms that go straight down between the knees
        clay.tube([(e * .098, .42, .055, .042), (e * .102, .375, .09, .03)], .012)
        clay.tube([(e * .1, .37, .1, .027), (e * .086, .255, .165, .025), (e * .06, .16, .192, .019)], .01)
        hands.append(fine_hand((e * .056, .142, .197), turned(-22, 0, e * 14), .092, 1600, bend=.35, side=e, spread=.3))
    _frog(clay)
    marks = hills(93, 40)
    clay.press((-.3, .06, -.3), (.3, .5, .3), lambda u, y, v: .0009 * marks(u, y, v))
    return [(clay, 13000), _bowl_head(), *hands]
