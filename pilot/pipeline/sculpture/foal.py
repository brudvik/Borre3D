"""«Fole» by Arne Durban (1961), after the newspaper's photograph of his model: a foal still on long legs."""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _body(clay):
    """The short body, the neck that slopes up from the chest, the short mane and the woolly tail."""
    for y, v, wide, high, long in ((.87, -.2, .135, .165, .19), (.885, .02, .135, .15, .2), (.87, .22, .13, .17, .19),
                                   (.86, .37, .115, .15, .15)):
        clay.ball((0, y, v), (wide, high, long), .1)
    clay.tube([(0, .9, .36, .125), (0, 1.02, .44, .1), (-.01, 1.14, .52, .08), (-.02, 1.25, .58, .07)], .06)
    clay.tube([(0, 1.0, .3, .05), (0, 1.12, .38, .04), (-.01, 1.24, .48, .035), (-.02, 1.33, .56, .035)], .05)
    for e in (-1, 1):
        clay.ball((e * .07, .86, .37), (.065, .16, .1), .07)
        clay.ball((e * .065, .88, -.24), (.085, .16, .13), .07)
    curls = hills(51, 26)
    for y, v, r in ((.97, -.37, .05), (.91, -.43, .07), (.83, -.465, .083), (.74, -.475, .085), (.66, -.46, .07),
                    (.6, -.44, .045)):
        clay.ball((0, y, v), (r * .9, r * 1.2, r), .05)
    clay.press((-.14, .5, -.6), (.14, 1.0, -.42), lambda u, y, v: .008 * curls(u * 1.4, y * .7, v * 1.4))


def _legs(clay):
    """Legs that are too long for the body, with big knees and hocks."""
    for e, on in ((-1, 0), (1, .035)):
        clay.tube([(e * .075, .82, .37 + on, .085), (e * .082, .68, .35 + on, .07), (e * .085, .53, .345 + on, .051),
                   (e * .085, .43, .35 + on, .044), (e * .085, .37, .35 + on, .045), (e * .085, .31, .342 + on, .036),
                   (e * .085, .2, .34 + on, .033), (e * .085, .14, .34 + on, .037),
                   (e * .085, .085, .358 + on, .03)], .02)
        back = -.05 if e > 0 else 0
        clay.tube([(e * .08, .86, -.2 + back * .5, .12), (e * .088, .7, -.18 + back, .088),
                   (e * .09, .58, -.24 + back, .056), (e * .09, .45, -.315 + back, .044),
                   (e * .09, .4, -.32 + back, .045),
                   (e * .09, .32, -.305 + back, .037), (e * .09, .2, -.285 + back, .034),
                   (e * .09, .14, -.275 + back, .038),
                   (e * .09, .085, -.25 + back, .031)], .02)
        clay.ball((e * .09, .455, -.35 + back), (.022, .04, .025), .025)
        for v in (.372 + on, -.235 + back):
            clay.loft([(.0, 0, 0, .043, .05), (.03, 0, -.004, .039, .045), (.07, 0, -.012, .033, .037)], .01,
                      at=(e * .088, 0, v))


def _head():
    """A blunt head that looks a little to the side, with large eyes, soft nostrils and ears that listen."""
    at = np.array((-.025, 1.27, .6))
    clay = Clay(at - (.3, .33, .17), at + (.16, .24, .32), .0032)
    clay.tube([(-.01, 1.14, .52, .08), (-.02, 1.25, .58, .068)], .05)
    h = Part(clay, at, turned(56, -24, 0), .315)
    h.ball((0, .03, .08), (.22, .25, .27), .1)
    h.ball((0, -.12, .2), (.165, .25, .27), .1)
    h.tube([(0, .05, .3, .19), (0, .02, .58, .135), (0, -.01, .82, .125)], .09)
    h.ball((0, -.03, .93), (.135, .13, .1), .05)
    h.ball((0, -.13, .87), (.09, .06, .1), .04)
    for e in (-1, 1):
        h.ball((e * .155, .08, .34), (.075, .08, .11), .06)
        h.ball((e * .228, .06, .35), (.04, .055, .07), .015, carve=True)
        h.ball((e * .185, .06, .35), (.048, .05, .06), .004)
        h.tube([(e * .195, .055, .27, .009), (e * .212, .115, .345, .012), (e * .18, .06, .43, .009)], .012)
        h.tube([(e * .195, .05, .27, .007), (e * .206, .0, .35, .008), (e * .18, .055, .43, .007)], .012)
        h.ball((e * .085, .03, .99), (.03, .022, .045), .015, carve=True)
        h.tube([(e * .125, -.085, .76, .009), (e * .1, -.075, .92, .01), (e * .02, -.08, 1.02, .009)], .01,
               carve=True)
        ear = turned(-40, e * 30, -e * 14)
        h.ball((e * .135, .2, -.1), (.09, .1, .08), .06)
        h.ball((e * .165, .33, -.17), (.105, .2, .07), .05, ear)
        h.ball((e * .19, .37, -.115), (.065, .15, .06), .02, ear, carve=True)
    marks = hills(52, 55)
    clay.press(at - (.3, .33, .17), at + (.16, .24, .32), lambda u, y, v: .001 * marks(u, y, v))
    return clay, 8000


def foal():
    """The foal, without its block of granite."""
    clay = Clay((-.22, -.01, -.58), (.22, 1.4, .68), .006)
    _body(clay)
    _legs(clay)
    broad, fine = hills(53, 14), hills(54, 44)
    clay.press((-.22, .1, -.4), (.22, 1.4, .68), lambda u, y, v: .0022 * broad(u, y, v) + .0016 * fine(u, y, v))
    return [(clay, 18000), _head()]
