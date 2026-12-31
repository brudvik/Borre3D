"""The figures of the fountain on Torget by Carl E. Paulsen (1954), after postcards seen from three sides.

A bear cub lies on its back and balances a ball on its feet, and small,
laughing children sit on a shelf around the pillar.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, fine_hand


def _bear_head(clay):
    """The head is lifted from the chest and turned to one side: a broad skull, round ears and a short muzzle."""
    h = Part(clay, (-.105, .455, .15), turned(33, 16, 5), .3)
    h.ball((0, 0, 0), (.47, .43, .44), .05)
    h.ball((0, -.12, .3), (.34, .3, .26), .12)
    h.ball((0, -.17, .5), (.2, .17, .18), .06)
    h.ball((0, -.1, .66), (.085, .06, .05), .015)
    h.tube([(-.16, -.26, .5, .018), (0, -.25, .67, .018), (.16, -.26, .5, .018)], .015, carve=True)
    for e in (-1, 1):
        h.ball((e * .4, .3, -.03), (.17, .18, .11), .02)
        h.ball((e * .4, .3, .06), (.1, .1, .05), .02, carve=True)
        h.ball((e * .16, .05, .46), (.05, .045, .05), .015, carve=True)
        h.ball((e * .16, .045, .43), (.034, .034, .04), .005)
        h.tube([(e * .07, .1, .45, .025), (e * .22, .12, .38, .03)], .03)


def bear_cub():
    """The cub and its ball, with the small foot of bronze under its back."""
    clay = Clay((-.36, -.04, -.32), (.36, 1.0, .34), .004)
    fur = clay.like()
    fur.ball((0, .24, 0), (.27, .215, .245), .02)
    fur.ball((.09, .2, 0), (.2, .19, .235), .06)
    fur.ball((-.12, .33, 0), (.16, .15, .19), .08)
    for e in (-1, 1):
        # the hind legs go straight up, close to each other, and the soles are under the ball
        fur.tube([(.15, .2, e * .12, .13), (.19, .35, e * .085, .1), (.165, .49, e * .066, .07),
                  (.14, .57, e * .072, .058)], .03)
        fur.ball((.115, .605, e * .085), (.085, .045, .062), .02, turned(0, 0, 25))
        for k in (-1, 0, 1):
            fur.ball((.17, .64, e * .085 + k * .032), (.024, .02, .015), .006)
        # the forelegs hold it from the other side
        fur.tube([(-.13, .38, e * .16, .07), (-.2, .5, e * .13, .056), (-.18, .6, e * .085, .05),
                  (-.165, .65, e * .07, .044)],
                 .03)
        for k in (-1, 0, 1):
            fur.ball((-.165, .68, e * .07 + k * .026), (.022, .026, .013), .005)
    _bear_head(fur)
    fur.ball((.27, .13, 0), (.04, .045, .045), .03)
    comb, curls = hills(71, 9), hills(72, 34)

    def coat(u, y, v):
        """Lines of fur that run around the body."""
        way = 330 * (.6 * y + .4 * np.abs(v) - .35 * u) + 9 * comb(u, y, v)
        return .0016 * np.sin(way) * (.6 + .4 * np.sin(way * .31)) + .0016 * curls(u, y, v)

    fur.press((-.36, .0, -.32), (.36, .72, .34), coat)
    clay.add(fur)
    clay.tube([(0, -.03, 0, .15), (0, .06, 0, .16)], .02)
    ball = clay.like()
    ball.ball((0, .77, 0), (.2, .2, .2), .001)
    ball.press((-.22, .55, -.22), (.22, 1., .22), lambda u, y, v: .0012 * hills(73, 25)(u, y, v))
    clay.add(ball, .004)
    # the nozzle on the top of the ball
    clay.tube([(0, .96, 0, .035), (0, .975, 0, .03)], .004)
    return [(clay, 17000)]


def _child_head():
    """A round head with full cheeks, a laughing mouth and a curl on the top."""
    at = np.array((0, .375, .115))
    clay = Clay(at - .14, at + .14, .0021)
    clay.tube([(0, .27, .1, .04), (0, .33, .108, .042)], .02)
    h = Part(clay, at, turned(-8, 0, 0), .19)
    h.ball((0, .1, -.05), (.41, .42, .46), .06)
    h.ball((0, -.13, .08), (.36, .33, .33), .1)
    h.ball((0, -.36, .27), (.13, .09, .1), .06)
    h.ball((0, -.03, .41), (.075, .07, .075), .035)
    h.ball((0, -.22, .4), (.16, .1, .13), .02, carve=True)
    h.ball((0, -.27, .31), (.11, .04, .1), .02)
    h.tube([(-.17, -.17, .34, .025), (0, -.135, .43, .03), (.17, -.17, .34, .025)], .02)
    h.tube([(-.16, -.22, .33, .025), (0, -.325, .385, .032), (.16, -.22, .33, .025)], .02)
    for e in (-1, 1):
        h.ball((e * .22, -.12, .26), (.13, .12, .12), .06)
        h.ball((e * .15, .06, .43), (.085, .045, .06), .03, carve=True)
        h.ball((e * .15, .05, .36), (.06, .042, .05), .008)
        h.tube([(e * .07, .035, .41, .012), (e * .15, .075, .418, .016), (e * .23, .03, .36, .012)], .01)
        h.tube([(e * .06, .165, .4, .016), (e * .16, .18, .385, .02), (e * .26, .12, .31, .016)], .05)
        h.ball((e * .42, -.02, -.03), (.05, .11, .075), .02)
        h.ball((e * .455, -.02, -.0), (.03, .065, .04), .015, carve=True)
    for u, y, v, lean in ((0, .5, .06, 0), (-.13, .5, -.03, -.05), (.13, .5, -.05, .05), (0, .52, -.14, 0),
                          (.05, .47, .2, .02),
                          (-.08, .49, .16, -.02)):
        h.tube([(u, y - .06, v, .07), (u + lean, y + .02, v + .03, .05), (u + lean * 1.6, y + .06, v + .08, .02)],
               .03)
    fluff = hills(81, 45)
    clay.press(at - .13, at + .13, lambda u, y, v: .0011 * fluff(u, y, v) * np.clip((y - at[1] - .035) / .03, 0, 1))
    return clay, 5500


def fountain_child():
    """A child of a year or so that sits and stretches its arms up. Its back is against the pillar at v = 0."""
    clay = Clay((-.26, -.12, -.01), (.26, .34, .4), .0034)
    clay.loft([(.0, 0, .1, .088, .085), (.05, 0, .1, .1, .09), (.12, 0, .112, .092, .086), (.19, 0, .102, .08, .07),
               (.26, 0, .092, .08, .058), (.3, 0, .09, .045, .042)], .015, 2.2)
    clay.ball((0, .12, .15), (.072, .07, .058), .04)
    clay.ball((0, .118, .212), (.007, .008, .012), .004, carve=True)
    for e in (-1, 1):
        clay.ball((e * .038, .225, .143), (.038, .032, .02), .02)
        # full thighs, the knees out to the sides, and the feet towards each other
        clay.tube([(e * .055, .045, .12, .056), (e * .092, .05, .2, .052), (e * .112, .045, .25, .043),
                   (e * .085, .005, .295, .038),
                   (e * .055, -.035, .315, .029)], .015)
        clay.tube([(e * .052, -.045, .312, .025), (e * .04, -.062, .342, .025), (e * .034, -.074, .366, .021)], .012)
        for k in range(4):
            clay.ball((e * (.052 - k * .012), -.08 + .002 * k, .385 - abs(k - 2.5) * .003), (.0075, .008, .011), .003)
        # creases in the thigh and the arm
        clay.tube([(e * .05, .1, .19, .003), (e * .1, .1, .19, .003), (e * .145, .05, .19, .003)], .008, carve=True)
        clay.tube([(e * .07, .275, .09, .034), (e * .118, .262, .1, .032), (e * .15, .272, .112, .029),
                   (e * .172, .31, .115, .026),
                   (e * .186, .333, .116, .021)], .014)
    return [(clay, 8500), _child_head(), fine_hand((-.188, .336, .116), turned(0, 60, 197), .095, 1500, bend=.25,
                                                   side=-1, spread=1),
            fine_hand((.188, .336, .116), turned(0, -60, 163), .095, 1500, bend=.25, side=1, spread=1)]
