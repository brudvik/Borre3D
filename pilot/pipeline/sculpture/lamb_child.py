"""The child with a lamb on the top of Lykkebrønnen at Apenes.

Shaped after the photo in «Skulptur i Horten» and a colour photograph by Jan Ingar Hansen in Hortenleksikon. The child
is without clothes in reality. Here she has got a plain frock.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _lamb(clay):
    """A plump lamb that stands aslant on its hind legs, with its head against the chest of the child."""
    wool = clay.like()
    wool.ball((-.185, .27, -.045), (.078, .088, .085), .03)
    wool.tube([(-.185, .27, -.04, .076), (-.17, .37, .005, .07), (-.14, .46, .055, .058), (-.11, .525, .09, .046)], .03)
    curls = hills(83, 34)
    wool.press((-.3, .1, -.2), (.0, .6, .2), lambda u, y, v: .0026 * np.abs(curls(u, y, v)))
    clay.add(wool, .008)
    # the head rests on the arm, with the muzzle towards the child
    clay.tube([(-.118, .56, .09, .047), (-.09, .56, .125, .041), (-.055, .538, .155, .028), (-.042, .53, .164, .024)],
              .014)
    for at, tip in (((-.15, .575, .105), (-.185, .55, .125)), ((-.098, .592, .07), (-.085, .6, .03))):
        middle = .5 * (np.array(at) + tip)
        clay.tube([(*at, .012), (*middle, .016), (*tip, .009)], .006)
    for at in ((-.108, .574, .158), (-.062, .574, .128)):
        clay.ball(at, (.007, .007, .007), .003)
    clay.tube([(-.07, .522, .176, .003), (-.045, .512, .184, .003), (-.026, .518, .17, .003)], .003, carve=True)
    for u, v in ((-.222, -.075), (-.145, -.02)):
        clay.tube([(.5 * u - .09, .24, v, .054), (u, .15, v + .022, .033), (u + .008, .075, v - .008, .024),
                   (u + .008, .012, v + .004, .026)], .016)
    # the forelegs are folded in front of its chest
    for u, v in ((-.15, .1), (-.085, .1)):
        clay.tube([(u, .43, v - .03, .026), (u + .01, .375, v + .008, .021), (u + .03, .37, v - .03, .017)], .014)


def _bobbed_head():
    """A bowed head with a thick cap of hair, cut straight over the forehead and at the ears."""
    at = np.array((-.004, .808, .012))
    clay = Clay(at - .165, at + .165, .0025)
    clay.tube([(0, .68, -.01, .05), (0, .75, .0, .046)], .02)
    h = Part(clay, at, turned(3, -14, 6), .212)
    h.ball((0, .06, -.04), (.37, .4, .42), .06)
    h.ball((0, -.14, .08), (.33, .32, .32), .1)
    h.ball((0, -.37, .25), (.1, .075, .085), .06)
    h.tube([(0, .06, .33, .04), (0, -.05, .385, .042), (0, -.08, .41, .048)], .05)
    # a smile
    h.tube([(-.115, -.212, .325, .016), (0, -.232, .382, .024), (.115, -.212, .325, .016)], .02)
    h.tube([(-.08, -.262, .335, .018), (0, -.284, .375, .025), (.08, -.262, .335, .018)], .02)
    h.tube([(-.13, -.212, .345, .007), (-.06, -.246, .388, .008), (0, -.256, .406, .009), (.06, -.246, .388, .008),
            (.13, -.212, .345, .007)], .01, carve=True)
    for e in (-1, 1):
        h.ball((e * .19, -.15, .25), (.115, .105, .11), .06)
        h.ball((e * .16, .0, .42), (.07, .036, .05), .03, carve=True)
        h.ball((e * .155, -.006, .328), (.06, .034, .05), .012)
        h.tube([(e * .085, -.005, .375, .009), (e * .155, .022, .385, .012), (e * .225, -.015, .335, .009)], .01)
    hair = clay.like()
    c = Part(hair, at, h.turn, .212)
    c.ball((0, .1, -.04), (.51, .44, .53), .02)
    c.ball((0, -.1, -.06), (.53, .29, .46), .08)
    c.ball((0, -.22, .47), (.33, .34, .36), .04, carve=True)
    c.ball((0, -.66, .06), (.7, .33, .7), .03, carve=True)
    clay.add(hair, .006)
    way = lambda u, y, v: .0017 * np.sin(26 * np.arctan2(u - at[0], v - at[2] + .02) + 40 * (y - at[1]))
    clay.press(at - .14, at + .14, lambda u, y, v: way(u, y, v)
               * np.clip((y - at[1] - .008) / .02 - (v - at[2] - .07) / .03, 0, 1))
    return clay, 5000


def lamb_child():
    """The child with the lamb, .92 metres high. The slab below is not a part of it."""
    clay = Clay((-.27, -.01, -.2), (.25, .8, .2), .0044)
    folds = lambda a, y: np.clip((.6 - y) * 3, 0, 1) * .0065 * np.sin(10 * a + .6)
    clay.loft([(.235, .02, 0, .132, .112), (.33, .022, 0, .128, .108), (.45, .02, .008, .116, .104),
               (.55, .014, .002, .106, .09), (.63, .01, -.003, .104, .082),
               (.69, .005, -.008, .084, .062), (.715, 0, -.01, .046, .042)], .02, 2, folds)
    for e, ahead in ((-1, .012), (1, -.004)):
        u = .02 + e * .052
        clay.tube([(u, .32, 0, .05), (u, .19, ahead + .006, .041), (u, .08, ahead - .004, .031)], .012)
        clay.ball((u + e * .004, .026, ahead + .032), (.034, .028, .068), .02)
    # the left arm hangs down and a little behind
    clay.tube([(.095, .66, -.008, .038), (.148, .54, -.025, .034), (.158, .43, -.02, .028), (.15, .37, -.005, .022)],
              .02)
    clay.ball((.147, .335, .0), (.019, .038, .026), .015)
    _lamb(clay)
    # the right arm goes around the neck of the lamb, and the hand lies on its chest
    clay.tube([(-.08, .665, -.006, .038), (-.15, .6, .005, .036), (-.198, .52, .03, .033), (-.196, .478, .095, .028),
               (-.158, .455, .136, .023)], .016)
    clay.ball((-.138, .442, .147), (.027, .024, .015), .012)
    for k in range(4):
        clay.tube([(-.148 + k * .012, .438 + k * .006, .153, .0075), (-.138 + k * .014, .408 + k * .007, .152, .0068),
                   (-.13 + k * .014, .388 + k * .008, .143, .0055)], .003)
    # a trunk behind, which carries the weight of the stone
    clay.tube([(.08, .0, -.085, .075), (.08, .15, -.085, .065), (.05, .3, -.07, .05)], .03)
    marks = hills(82, 40)
    clay.press((-.27, .0, -.2), (.25, .76, .2), lambda u, y, v: .0014 * marks(u, y, v))
    return [(clay, 14000), _bobbed_head()]
