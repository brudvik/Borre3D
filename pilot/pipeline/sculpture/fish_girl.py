"""The girl with the fish by Arne Durban (1958). No picture of it was found, so all of this plain figure is assumed."""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _fish(clay, at, turn, size):
    """A fat fish that stands on its tail in her arms, with its mouth up."""
    f = Part(clay, at, turn, size)
    f.ball((0, .05, 0), (.17, .36, .22), .02)
    f.tube([(0, -.2, 0, .13), (0, -.4, -.02, .07), (0, -.5, -.03, .05)], .05)
    f.ball((0, -.6, .08), (.035, .12, .1), .03, turned(35, 0, 0))
    f.ball((0, -.6, -.12), (.035, .12, .1), .03, turned(-35, 0, 0))
    f.ball((0, .05, -.24), (.03, .2, .09), .03)
    f.ball((0, .43, .02), (.07, .05, .08), .02)
    f.ball((0, .5, .02), (.035, .06, .045), .01, carve=True)
    for e in (-1, 1):
        f.ball((e * .14, .27, .05), (.03, .035, .035), .008)
        f.tube([(e * .15, .17, -.14, .012), (e * .185, .14, .02, .012), (e * .14, .15, .16, .012)], .01, carve=True)


def _round_head():
    """A small child's head: high forehead, full cheeks, a stub of a nose, and short hair with a fringe."""
    at = np.array((0, .775, .008))
    clay = Clay(at - .135, at + .135, .0021)
    clay.tube([(0, .64, -.008, .033), (0, .72, 0, .034)], .015)
    h = Part(clay, at, turned(12, -8, 0), .175)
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
    hair = clay.like()
    c = Part(hair, at, h.turn, .175)
    c.ball((0, .12, -.07), (.425, .44, .47), .02)
    c.ball((0, -.14, -.16), (.42, .3, .33), .1)
    c.ball((0, -.1, .42), (.3, .33, .34), .05, carve=True)
    c.ball((0, -.62, .1), (.6, .22, .6), .03, carve=True)
    clay.add(hair, .006)
    strands = hills(62, 30)
    clay.press(at - .13, at + .13, lambda u, y, v: .0014 * strands(u * 2.2, y * .5, v * 2.2)
               * np.clip((y - at[1] - .02) / .03 - (v - at[2] - .055) / .03, 0, 1))
    return clay, 5000


def fish_girl():
    """The figure, without its stone."""
    clay = Clay((-.24, -.01, -.2), (.24, .8, .26), .0042)
    folds = lambda a, y: np.clip((.62 - y) * 3, 0, 1) * .006 * np.sin(9 * a + 1)
    clay.loft([(.25, 0, 0, .135, .12), (.36, 0, 0, .12, .107), (.48, 0, 0, .103, .09), (.58, 0, -.003, .096, .08),
               (.645, 0, -.008, .08, .062), (.67, 0, -.01, .045, .042)], .02, 2, folds)
    for e in (-1, 1):
        clay.tube([(e * .05, .3, 0, .046), (e * .052, .17, .004, .037), (e * .052, .07, -.004, .028)], .01)
        clay.ball((e * .055, .025, .028), (.032, .027, .066), .02)
        clay.tube([(e * .082, .625, -.008, .034), (e * .128, .53, .012, .029), (e * .115, .455, .075, .024),
                   (e * .045, .458, .135, .02)], .02)
        clay.ball((e * .03, .458, .147), (.034, .03, .022), .015)
    _fish(clay, (0, .49, .115), turned(-14, 0, 6), .24)
    marks = hills(61, 40)
    clay.press((-.24, .05, -.2), (.24, .7, .26), lambda u, y, v: .0012 * marks(u, y, v))
    return [(clay, 9000), _round_head()]
