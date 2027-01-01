"""«Fole» by Arne Durban (1961), after the photo in «Skulptur i Horten»: a foal on long legs, which looks back.

It turns its head to the left. The newspaper's photograph of the model is the other way around, for it was printed from
the wrong side.
"""
import numpy as np

from .clay import Clay, hills, smooth_line, turned
from .people import Part


def _body(clay):
    """The short body, and the neck that slopes up from the chest and turns to the left."""
    for y, v, wide, high, long in ((.885, -.22, .135, .168, .19), (.86, .0, .135, .165, .22),
                                   (.87, .2, .13, .18, .19),
                                   (.86, .34, .118, .165, .15)):
        clay.ball((0, y, v), (wide, high, long), .1)
    clay.tube([(0, .88, .34, .13), (0, 1.0, .42, .108), (.006, 1.14, .495, .086), (.024, 1.29, .556, .07)], .06)
    for e in (-1, 1):
        clay.ball((e * .072, .86, .33), (.06, .17, .1), .07)
        clay.ball((e * .062, .89, -.24), (.08, .16, .14), .09)
        clay.ball((e * .045, 1.02, -.24), (.05, .04, .09), .06)
        clay.ball((e * .035, .84, .47), (.05, .08, .04), .05)
    clay.tube([(0, .745, -.07, .02), (0, .725, -.1, .016)], .03)


def _hair(clay):
    """The mane, which is short and stands up, and the thin tail with a tuft at its end."""
    mane = [(0, 1.0, .225, .02), (0, 1.08, .32, .022), (.004, 1.2, .404, .024), (.016, 1.32, .47, .024),
            (.03, 1.405, .53, .022), (.042, 1.425, .57, .02)]
    line = smooth_line(mane, 5)
    clay.tube(mane, .025)
    for u, y, v, _ in line[1:]:
        clay.ball((u, y + .012, v - .016), (.013, .02, .016), .008)
    tail = [(0, .985, -.34, .034), (0, .975, -.395, .034), (0, .92, -.435, .033), (0, .84, -.447, .033),
            (.004, .75, -.452, .034), (.008, .68, -.465, .036), (.008, .645, -.485, .028)]
    clay.tube(tail, .03)
    for k in range(3):
        side = -.018 + .018 * k
        clay.tube([(side, .8, -.48, .006), (side + .014, .71, -.494, .007), (side - .004, .65, -.513, .006)], .006,
                  carve=True)


def _legs(clay):
    """Legs that are too long for the body, with big knees and hocks. The right hind leg is set far back."""
    for e, on in ((-1, 0), (1, .045)):
        clay.tube([(e * .075, .82, .34 + on, .088), (e * .082, .69, .335 + on, .07), (e * .085, .56, .34 + on, .05),
                   (e * .085, .47, .35 + on, .045), (e * .085, .42, .352 + on, .047), (e * .085, .35, .342 + on, .036),
                   (e * .085, .22, .338 + on, .032), (e * .085, .145, .338 + on, .038),
                   (e * .085, .085, .36 + on, .03)], .02)
        clay.ball((e * .085, .445, .385 + on), (.038, .05, .025), .02)
        back = 0 if e > 0 else -.19
        clay.tube([(e * .08, .88, -.2 + back * .2, .125), (e * .088, .73, -.2 + back * .55, .088),
                   (e * .09, .62, -.25 + back * .8, .056), (e * .09, .5, -.32 + back, .043),
                   (e * .09, .44, -.325 + back, .044),
                   (e * .09, .35, -.305 + back, .035), (e * .09, .22, -.28 + back, .032),
                   (e * .09, .145, -.268 + back, .038),
                   (e * .09, .085, -.24 + back, .031)], .02)
        clay.ball((e * .09, .5, -.355 + back), (.02, .045, .022), .025)
        for v in (.374 + on, -.225 + back):
            clay.loft([(.0, 0, 0, .043, .05), (.03, 0, -.004, .039, .045), (.07, 0, -.012, .033, .037)], .01,
                      at=(e * .088, 0, v))


def _head():
    """A blunt head that looks to the left, with large eyes, soft nostrils, a cap of hair and ears that listen."""
    at = np.array((.04, 1.335, .59))
    clay = Clay(at - (.19, .36, .19), at + (.32, .26, .32), .0032)
    clay.tube([(.012, 1.19, .515, .081), (.028, 1.32, .565, .068)], .05)
    h = Part(clay, at, turned(46, 38, 0), .315)
    h.ball((0, .03, .08), (.22, .25, .27), .1)
    h.ball((0, -.12, .2), (.165, .25, .27), .1)
    h.tube([(0, .05, .3, .19), (0, .02, .58, .135), (0, -.01, .82, .125)], .09)
    h.ball((0, -.03, .92), (.125, .13, .105), .05)
    h.ball((0, -.13, .87), (.09, .06, .1), .04)
    for e in (-1, 1):
        # the eyes sit on the corner between the forehead and the cheek, with thick lids
        h.ball((e * .15, .085, .35), (.085, .085, .11), .06)
        h.ball((e * .208, .112, .37), (.046, .05, .07), .014, carve=True)
        h.ball((e * .18, .095, .37), (.046, .045, .058), .004)
        h.tube([(e * .2, .09, .285, .01), (e * .188, .153, .365, .015), (e * .165, .11, .455, .01)], .012)
        h.tube([(e * .2, .08, .285, .009), (e * .222, .06, .375, .011), (e * .185, .095, .455, .009)], .012)
        h.ball((e * .1, .0, .93), (.05, .07, .07), .03)
        h.ball((e * .098, .045, .985), (.028, .032, .042), .012, carve=True)
        h.tube([(e * .125, -.085, .76, .01), (e * .1, -.075, .92, .012), (e * .02, -.08, 1.02, .011)], .01,
               carve=True)
        ear = turned(-30, e * 30, -e * 12)
        h.ball((e * .135, .2, -.1), (.09, .1, .08), .06)
        h.ball((e * .165, .31, -.12), (.1, .17, .065), .05, ear)
        h.tube([(e * .17, .36, -.13, .07), (e * .185, .47, -.19, .035), (e * .18, .545, -.225, .012)], .03)
        h.ball((e * .19, .35, -.07), (.062, .15, .06), .02, ear, carve=True)
    # the forelock is a cap of short hair, cut straight over the forehead
    h.ball((0, .25, -.03), (.13, .085, .14), .03)
    for u in (-.08, -.03, .03, .08):
        h.tube([(u, .29, .09, .012), (u, .345, -.02, .012), (u, .33, -.12, .012)], .01, carve=True)
    marks = hills(52, 55)
    clay.press(at - (.19, .36, .19), at + (.32, .26, .32), lambda u, y, v: .001 * marks(u, y, v))
    return clay, 8000


def foal():
    """The foal. The lumps of stone under its hooves are not a part of it."""
    clay = Clay((-.22, -.01, -.6), (.22, 1.46, .68), .006)
    _body(clay)
    _legs(clay)
    _hair(clay)
    broad, fine = hills(53, 14), hills(54, 44)
    clay.press((-.22, .1, -.45), (.22, 1.46, .68), lambda u, y, v: .0022 * broad(u, y, v) + .0016 * fine(u, y, v))
    return [(clay, 18000), _head()]
