"""«Knelende hjort» by Ørnulf Bast (1958), after a photograph by Mittet: a hind that is about to rise from its knees.

It looks back over its shoulder with its ears up. The hind legs stand,
and the forelegs are bent under the chest on a low
rock of bronze.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _body(clay):
    """The deep chest, the back that rises to the rump, and the neck."""
    for y, v, wide, high, long in ((.63, .52, .145, .2, .19), (.73, .33, .16, .225, .2), (.83, .12, .165, .265, .2),
                                   (.94, -.08, .165, .265, .2), (1.0, -.27, .155, .215, .2)):
        clay.ball((0, y, v), (wide, high, long), .14)
    clay.tube([(0, .64, .52, .16), (0, .79, .6, .142), (.015, .94, .655, .112), (.03, 1.08, .668, .094),
               (.045, 1.19, .635, .088)], .06)
    # the shoulder blades and the hips lie close to the skin
    for e in (-1, 1):
        clay.ball((e * .085, .66, .42), (.075, .17, .12), .08)
        clay.ball((e * .075, .97, -.28), (.09, .16, .16), .08)
        clay.ball((e * .06, 1.13, -.2), (.05, .05, .08), .08)
    clay.tube([(0, 1.05, -.45, .035), (0, .97, -.5, .03), (0, .9, -.5, .015)], .03)


def _legs(clay):
    """Thin legs with clear joints. The forelegs lie folded, with the hooves behind the knees."""
    near = [(.1, .62, .42, .1), (.105, .46, .32, .075), (.105, .32, .35, .047), (.105, .17, .405, .04),
            (.105, .125, .415, .038)]
    clay.tube(near, .03)
    clay.tube([(.105, .125, .4, .036), (.105, .14, .24, .026), (.1, .185, .04, .025), (.095, .215, -.06, .031),
               (.095, .235, -.12, .026)], .015)
    far = [(-.095, .62, .45, .1), (-.1, .45, .42, .068), (-.1, .3, .44, .045), (-.1, .17, .47, .038),
           (-.1, .135, .47, .036)]
    clay.tube(far, .03)
    clay.tube([(-.1, .135, .46, .034), (-.1, .16, .32, .025), (-.095, .2, .16, .025), (-.09, .225, .08, .03),
               (-.09, .24, .03, .025)], .015)
    clay.tube([(.085, .95, -.3, .13), (.1, .8, -.36, .105), (.105, .7, -.48, .062), (.105, .63, -.575, .04),
               (.105, .52, -.555, .029), (.105, .36, -.515, .026), (.105, .22, -.485, .033),
               (.105, .165, -.465, .03)], .025)
    clay.tube([(-.085, .92, -.2, .13), (-.1, .76, -.16, .1), (-.105, .65, -.17, .06), (-.105, .56, -.195, .04),
               (-.105, .47, -.11, .029), (-.105, .34, .01, .026), (-.105, .235, .085, .033),
               (-.105, .19, .12, .03)], .025)
    for u, y, v, tilt in ((.105, .135, -.45, 25), (-.105, .15, .145, 35), (.095, .237, -.135, 80),
                          (-.09, .242, .015, 80)):
        for e in (-1, 1):
            clay.ball((u + e * .016, y, v), (.017, .045, .034), .006, turned(tilt, 0, 0))
        # the two small claws above the hoof
        if tilt < 60:
            clay.ball((u, y + .055, v - .03), (.024, .016, .014), .012)


def _head():
    """A long, fine head with large eyes, and ears like leaves that are open to the sides."""
    at = np.array((.05, 1.215, .63))
    clay = Clay(at - (.17, .17, .42), at + (.33, .37, .17), .0032)
    clay.tube([(.03, 1.06, .67, .092), (.05, 1.2, .635, .084)], .05)
    h = Part(clay, at, turned(-3, 148, 0), .335)
    h.ball((0, .02, .07), (.23, .24, .27), .1)
    h.ball((0, -.13, .24), (.17, .21, .27), .1)
    h.tube([(0, .03, .3, .2), (0, 0, .58, .145), (0, -.02, .86, .112)], .08)
    h.ball((0, .0, .94), (.108, .1, .085), .04)
    h.ball((0, -.1, .86), (.085, .05, .11), .03)
    for e in (-1, 1):
        h.ball((e * .165, .083, .37), (.072, .085, .105), .055)
        h.ball((e * .234, .066, .38), (.045, .066, .078), .015, carve=True)
        h.ball((e * .19, .066, .38), (.05, .058, .066), .004)
        lid = [(e * .2, .06, .305, .008), (e * .206, .122, .375, .01), (e * .184, .065, .455, .008)]
        h.tube(lid, .012)
        h.tube([(e * .2, .055, .305, .007), (e * .206, .0, .38, .008), (e * .184, .06, .455, .007)], .012)
        h.ball((e * .07, .035, 1.005), (.026, .024, .04), .01, carve=True)
        h.tube([(e * .105, -.085, .7, .009), (e * .085, -.065, .88, .01), (e * .02, -.06, 1.03, .009)], .01,
               carve=True)
        ear = turned(-14, e * 58, -e * 15)
        h.tube([(e * .15, .15, -.02, .075), (e * .18, .3, -.05, .07)], .05)
        h.ball((e * .25, .58, -.1), (.155, .42, .075), .03, ear)
        h.ball((e * .29, .6, -.03), (.11, .34, .07), .02, ear, carve=True)
    marks = hills(91, 60)
    clay.press(at - (.17, .17, .42), at + (.33, .37, .17), lambda u, y, v: .0009 * marks(u, y, v))
    return clay, 8500


def _rock(clay):
    """The low rock of bronze: a slab with rough, straight sides, a cleft below the knees and a round lump beside it."""
    rock = clay.like()
    rock.loft([(-.02, 0, -.01, .235, .5), (.05, 0, -.01, .235, .5), (.105, 0, -.01, .225, .49)], .02, 7)
    rock.ball((.1, .08, .28), (.13, .075, .15), .03)
    rock.ball((-.05, .1, .02), (.17, .09, .17), .05)
    rock.ball((-.1, .09, .4), (.1, .07, .09), .04)
    big, small = hills(92, 6), hills(93, 20)

    def hewn(u, y, v):
        """Broad dents and small ones, and the cleft across the front."""
        cleft = np.exp(-((v - .42 - .25 * (u - .1)) / .022) ** 2) * np.clip((u + .02) / .1, 0, 1)
        return .006 * np.tanh(big(u, y, v)) + .002 * np.tanh(small(u, y, v)) - .02 * cleft

    rock.press((-.3, -.02, -.55), (.3, .19, .55), hewn)
    clay.add(rock, .006)


def deer():
    """The hind on its rock. The front of the figure is where the chest is, and the slab of granite is not with it."""
    clay = Clay((-.34, -.01, -.7), (.34, 1.24, .82), .0062)
    _body(clay)
    _legs(clay)
    broad, fine = hills(94, 13), hills(95, 42)
    clay.press((-.34, .2, -.7), (.34, 1.24, .82), lambda u, y, v: .002 * broad(u, y, v) + .0019 * fine(u, y, v))
    _rock(clay)
    return [(clay, 21000), _head()]
