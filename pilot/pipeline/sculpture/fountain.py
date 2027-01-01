"""The figures of the fountain on Torget by Carl E. Paulsen (1954), after postcards seen from three sides and the photo
in «Skulptur i Horten».

A bear cub lies on its back and balances a ball on its feet, and four small, laughing children sit on shelves around the
pillar, each in its own way. The children are without clothes in reality. Here they have got a plain bathing suit.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, aim_hand, fine_hand


def _bear_head(clay):
    """The head is lifted from the chest and turned to one side: a broad skull, round ears and a short muzzle."""
    h = Part(clay, (-.1, .44, .15), turned(30, 34, 2), .345)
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
    clay = Clay((-.36, .02, -.32), (.36, 1.03, .36), .004)
    fur = clay.like()
    fur.ball((0, .24, 0), (.27, .215, .245), .02)
    fur.ball((.08, .22, 0), (.215, .2, .24), .06)
    fur.ball((-.12, .33, 0), (.16, .15, .19), .08)
    for e in (-1, 1):
        # the hind legs go straight up, close to each other, and the soles are under the ball
        fur.tube([(.15, .2, e * .12, .14), (.18, .35, e * .088, .112), (.155, .48, e * .07, .082),
                  (.14, .57, e * .072, .066)], .03)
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
    clay.tube([(0, .0, 0, .14), (0, .08, 0, .145)], .02)
    ball = clay.like()
    ball.ball((0, .775, 0), (.222, .222, .222), .001)
    ball.press((-.24, .54, -.24), (.24, 1.02, .24), lambda u, y, v: .0016 * hills(73, 30)(u, y, v))
    clay.add(ball, .004)
    # the nozzle on the top of the ball
    clay.tube([(0, .97, 0, .035), (0, .985, 0, .028)], .004)
    return [(clay, 17000)]


def _child_head(at, turn):
    """A round head with full cheeks, a laughing mouth and a large lock of hair that is swept up from the forehead."""
    at = np.array(at, float)
    clay = Clay(at - .14, at + .14, .0021)
    clay.tube([(0, .27, .1, .04), (*(at - (0, .045, .007)), .042)], .02)
    h = Part(clay, at, turned(*turn), .19)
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
    h.tube([(-.16, .36, .28, .05), (-.04, .46, .29, .075), (.1, .55, .16, .07), (.1, .62, .0, .045),
            (.0, .62, -.1, .02)], .03)
    fluff = hills(81, 45)
    clay.press(at - .13, at + .13, lambda u, y, v: .0011 * fluff(u, y, v) * np.clip((y - at[1] - .035) / .03, 0, 1))
    return clay, 3000


def _seated_child(arms, face, *, head=(0, .375, .115), hangs=False):
    """A child of a year or so that sits with its back to the pillar at v = 0.

    ``arms``: for the right arm and the left one the elbow, the wrist, and the directions of the fingers and the palm.
    ``face``: how the head is turned. ``hangs``: the feet hang over the edge; if not, the soles are held together.
    """
    clay = Clay((-.26, -.16, -.01), (.26, .46, .4), .0034)
    clay.loft([(.2, 0, .102, .072, .062), (.26, 0, .092, .078, .056), (.3, 0, .09, .045, .042)], .015, 2.2)
    for e in (-1, 1):
        if hangs:
            leg = [(.055, .045, .12, .056), (.082, .056, .21, .051), (.085, .045, .29, .043), (.066, -.02, .325, .037),
                   (.046, -.085, .318, .027)]
            foot = [(.044, -.1, .32, .025), (.04, -.118, .345, .024), (.036, -.13, .372, .02)]
        else:
            leg = [(.055, .045, .12, .056), (.092, .05, .2, .052), (.112, .045, .25, .043), (.085, .005, .295, .038),
                   (.055, -.035, .315, .029)]
            foot = [(.052, -.045, .312, .025), (.04, -.062, .342, .025), (.034, -.074, .366, .021)]
        clay.tube([(e * u, y, v, r) for u, y, v, r in leg], .015)
        clay.tube([(e * u, y, v, r) for u, y, v, r in foot], .012)
        u, y, v, _ = foot[-1]
        for k in range(4):
            clay.ball((e * (u + .018 - k * .012), y - .006 + .002 * k, v + .019 - abs(k - 2.5) * .003),
                      (.0075, .008, .011), .003)
    # the plain bathing suit, a little thicker than the child
    suit = clay.like()
    suit.loft([(-.002, 0, .1, .094, .09), (.05, 0, .1, .107, .096), (.12, 0, .113, .098, .092),
               (.19, 0, .103, .085, .075), (.245, 0, .094, .083, .063)], .015, 2.2)
    suit.ball((0, .12, .15), (.072, .07, .06), .04)
    for e in (-1, 1):
        suit.tube([(e * .055, .045, .12, .06), (e * .08, .052, .165, .0595)], .012)
        suit.tube([(e * .05, .235, .145, .012), (e * .054, .285, .125, .011), (e * .05, .29, .08, .011)], .004)
    clay.add(suit, .002)
    hands = []
    for e, (elbow, wrist, fingers, palm) in zip((-1, 1), arms):
        elbow, wrist = np.array(elbow, float), np.array(wrist, float)
        shoulder = np.array((e * .07, .272, .09))
        clay.tube([(*shoulder, .034), (*(.5 * shoulder + .5 * elbow), .033), (*elbow, .029),
                   (*(.5 * elbow + .5 * wrist), .026), (*wrist, .0165)], .014)
        hands.append(fine_hand(wrist, aim_hand(fingers, palm, e), .095, 750, bend=.2, side=e, spread=1))
    return [(clay, 4300), _child_head(head, face), *hands]


def fountain_child():
    """The one that stretches both arms up and out, as in «Skulptur i Horten»."""
    return _seated_child((((-.13, .325, .115), (-.19, .415, .135), (-.45, .9, .1), (.1, 0, 1)),
                          ((.145, .305, .12), (.228, .365, .145), (.8, .6, .1), (0, .1, 1))), (-10, -4, -4))


def fountain_child_ear():
    """The one that holds its right hand at the ear and the left one out to the side."""
    return _seated_child((((-.165, .305, .11), (-.135, .395, .115), (.5, .75, .1), (1, -.4, .1)),
                          ((.14, .25, .145), (.215, .285, .18), (.85, .35, .25), (-.2, .8, .5))), (-12, -10, 6),
                         hangs=True)


def fountain_child_lean():
    """The one that leans out from the pillar, looks up, and has its right arm behind it against the stone."""
    return _seated_child((((-.125, .335, .06), (-.145, .415, .032), (-.15, .95, -.1), (0, .1, -1)),
                          ((.13, .19, .13), (.1, .125, .21), (-.1, -.3, .95), (0, -1, -.3))), (-20, -6, 0),
                         head=(0, .37, .135), hangs=True)


def fountain_child_bent():
    """The one that lifts both hands with bent arms, one higher than the other."""
    return _seated_child((((-.15, .265, .135), (-.195, .35, .15), (-.85, .45, .2), (.2, .8, .5)),
                          ((.15, .285, .12), (.185, .395, .125), (.3, .95, .1), (-.3, .1, 1))), (-6, 8, -3))
