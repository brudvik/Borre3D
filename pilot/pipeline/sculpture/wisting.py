"""Oscar Wisting with the polar dog, by Carl E. Paulsen (1938), after two postcards in the National Library.

The figure is made in natural size. The bronze is a quarter larger.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import boot, fine_hand, fine_head
from .polar_dog import polar_dog

GROUND = .08  # the top of the slab of bronze that he stands on


def _legs(clay):
    """Wide windproof trousers, gathered over the boots."""
    rough = hills(11, 7)
    cloth = clay.like()
    # his right leg stands under him, and the left one is set out to the side
    cloth.loft([(.2, -.05, .035, .064, .07), (.25, -.052, .02, .1, .108), (.33, -.062, .02, .106, .112),
                (.5, -.085, .02, .1, .108), (.7, -.1, .0, .112, .122), (.9, -.09, -.01, .125, .14),
                (1.02, -.07, -.01, .12, .13)], .03, 2.2)
    cloth.loft([(.2, .205, .07, .064, .072), (.25, .2, .055, .1, .108), (.33, .19, .055, .108, .114),
                (.5, .165, .045, .1, .11), (.7, .13, .02, .112, .122), (.9, .1, .0, .125, .14),
                (1.02, .07, -.01, .12, .13)], .03, 2.2)
    # deep folds: from the crotch to the knees, a few across the knees, and where the cloth is gathered below
    for e, foot in ((-1, -.055), (1, .195)):
        hip = e * .05
        for (from_, y0), (to, y1), wide, high in (
                ((.0, .86), (.03, .36), .02, .02), ((.04, .84), (-.02, .4), .013, -.012),
                ((.06, .9), (.075, .5), .022, .014),
                ((-.02, .8), (-.05, .34), .018, .017), ((.09, .85), (.05, .45), .012, -.01),
                ((.1, .7), (.1, .32), .02, .013)):
            cloth.ridge([(hip + e * from_, y0), ((hip + foot + e * (from_ + to)) / 2 + .012, (y0 + y1) / 2),
                         (foot + e * to, y1)], wide, high, .02)
        for u0, y0, u1, y1, high in ((-.1, .52, .06, .44, .013), (-.04, .46, .1, .5, .01),
                                     (-.09, .41, .03, .37, .012)):
            cloth.ridge([(foot + e * u0, y0), (foot + e * (u0 + u1) / 2, min(y0, y1) - .012), (foot + e * u1, y1)],
                        .016, high, .02)
        side = "left" if e > 0 else "right"
        for v0, y0, v1, y1 in ((-.06, .8, .05, .5), (.08, .75, -.03, .42), (-.05, .5, .1, .42),
                               (.1, .36, -.04, .4)):
            cloth.ridge([(v0, y0), ((v0 + v1) / 2 + .02, (y0 + y1) / 2), (v1, y1)], .02, .013, e * .03, side)
        for u in (-.07, -.035, .01, .045, .08):
            cloth.ridge([(foot + u, .2), (foot + u * 1.1 + .004, .27), (foot + u * .8, .33)], .011, .01, .02)
        for u0, u1 in ((-.02, -.05), (.03, .0), (.07, .05)):
            cloth.ridge([(hip + e * u0, .86), (foot + e * u1, .55), (foot + e * u0 * .5, .3)], .018, .013, -.02,
                        "back")
    cloth.press((-.3, .15, -.25), (.4, 1.05, .3), lambda u, y, v: .006 * rough(u, y, v))
    clay.add(cloth)


def _anorak(clay):
    """The anorak, with a band below and a collar that stands around the neck."""
    rough, fine = hills(21, 6), hills(22, 34)
    cloth = clay.like()
    cloth.loft([(.905, .005, .0, .2, .155), (.94, .005, .0, .222, .175), (1.03, .0, .0, .226, .178),
                (1.2, 0, .0, .222, .172),
                (1.33, 0, -.005, .228, .155), (1.4, 0, -.012, .2, .135), (1.46, 0, -.012, .14, .112),
                (1.51, 0, -.01, .095, .09)], .02, 2.3)
    # his right arm goes down to the head of the dog, and the left one hangs. The shoulders slope
    cloth.tube([(-.16, 1.4, -.012, .068), (-.22, 1.345, -.01, .072), (-.265, 1.22, -.015, .069),
                (-.285, 1.12, .01, .073),
                (-.31, 1.01, .06, .07), (-.332, .945, .088, .055)], .045)
    cloth.tube([(.16, 1.4, -.012, .068), (.22, 1.345, -.01, .072), (.268, 1.22, -.025, .069),
                (.29, 1.12, -.015, .073),
                (.3, 1.0, .015, .072), (.298, .935, .03, .055)], .045)
    for e in (-1, 1):
        out = "left" if e > 0 else "right"
        # slanting folds on the arms: deepest inside the elbow and above the cuff
        for u0, y0, u1, y1, high in ((.24, 1.24, .37, 1.15, .007), (.25, 1.1, .39, 1.17, .009),
                                     (.27, 1.06, .4, 1.03, .008),
                                     (.29, 1.02, .38, .96, .008)):
            cloth.ridge([(e * u0, y0), (e * (u0 + u1) / 2, min(y0, y1) + .01), (e * u1, y1)], .017, high, .0)
        for v0, y0, v1, y1 in ((-.07, 1.24, .06, 1.12), (-.06, 1.08, .09, 1.14), (-.05, 1.0, .11, 1.03)):
            cloth.ridge([(v0, y0), ((v0 + v1) / 2, min(y0, y1) + .01), (v1, y1)], .018, .01, e * .22, out)
        # the seam of the sleeve sits low on the arm
        cloth.ridge([(e * .19, 1.42), (e * .245, 1.33), (e * .222, 1.2)], .009, .01, .0)
        cloth.ridge([(e * .202, 1.42), (e * .259, 1.33), (e * .237, 1.2)], .006, -.009, .0)
        cloth.ridge([(e * .1, 1.36), (e * .14, 1.15), (e * .1, .95)], .03, .01, -.02, "back")
    # long, straight folds that run down from the yoke
    for u0, y0, u1, y1, wide, high in ((.05, 1.36, .13, .95, .016, .014),
                                       (.0, 1.36, .02, .96, .022, .01), (-.06, 1.37, -.1, .95, .02, .013),
                                       (-.17, 1.3, -.16, .94, .02, .008), (.18, 1.28, .19, .94, .018, .008)):
        cloth.ridge([(u0, y0), ((u0 + u1) / 2 + .008, (y0 + y1) / 2), (u1, y1)], wide, high, .02)
    # the yoke in front, with the slit and its lace
    yoke = [(-.15, 1.47), (.15, 1.47), (.135, 1.41), (.068, 1.335), (-.068, 1.335), (-.135, 1.41)]
    cloth.panel(yoke, .009, .02, .003)
    cloth.press((-.45, .8, -.25), (.45, 1.55, .25), lambda u, y, v: .005 * rough(u, y, v) + .0014 * fine(u, y, v))
    clay.add(cloth)
    band = clay.like()
    band.loft([(.835, .005, .0, .213, .166), (.915, .005, .0, .222, .174)], .004, 2.3)
    band.press((-.3, .82, -.2), (.3, .94, .2), lambda u, y, v: .004 * rough(u * 1.5, y, v))
    clay.add(band, .006)
    # the collar is folded out, and the scarf stands in it
    collar = clay.like()
    collar.loft([(1.43, 0, .0, .166, .14), (1.446, 0, .0, .168, .144), (1.49, 0, .0, .128, .116),
                 (1.525, 0, .0, .1, .098)], .003)
    collar.loft([(1.485, 0, .0, .084, .082), (1.56, 0, .0, .092, .09)], .003, carve=True)
    collar.box((0, 1.47, .13), (.005, .06, .05), .002, .006, carve=True)
    clay.add(collar, .003)
    clay.loft([(1.46, 0, 0, .082, .082), (1.52, 0, .004, .08, .083), (1.543, 0, .006, .072, .076)], .006, 2,
              lambda a, y: .004 * np.sin(230 * y + 2 * np.sin(a)))


def oscar_wisting():
    """The whole monument above the stone."""
    clay = Clay((-.62, -.01, -.45), (.5, 1.9, .42), .0045)
    clay.box((-.07, GROUND / 2, -.03), (.48, GROUND / 2, .37), .008)
    clay.press((-.6, 0, -.45), (.5, .1, .42), lambda u, y, v: .002 * hills(2, 9)(u, y, v))
    _legs(clay)
    for at, turn in (((-.055, GROUND, .06), -8), ((.21, GROUND, .1), 14)):
        b = boot(clay, at, turned(0, turn, 0), .315, .17, 1.08)
        # the thick sock is folded down over the boot, and a strap goes over the instep
        b.loft([(.44, 0, -.09, .21, .23), (.5, 0, -.09, .235, .25), (.57, 0, -.09, .21, .23)], .01)
        b.tube([(-.17, .12, .13, .022), (0, .36, .12, .024), (.17, .12, .13, .026)], .004)
        b.tube([(-.165, .1, .33, .012), (0, .335, .36, .013), (.165, .1, .33, .018)], .004)
        b.tube([(-.05, .33, .3, .012), (.05, .37, .18, .012)], .01)
        b.tube([(.05, .33, .3, .012), (-.05, .37, .18, .012)], .01)
    _anorak(clay)
    face, h = fine_head((.004, 1.668, .016), .278, turned(-3, 9, 0), lean=1.05, old=.8)
    # a rim of short hair around the back of the head
    bristle = hills(31, 60)
    h.clay.press(h.at + (-.12, -.06, -.13), h.at + (.12, .07, .03), lambda u, y, v:
                 np.clip((.05 - v + h.at[2]) / .09, 0, 1) * (.003 + .0015 * bristle(u, y * .5, v)))
    return [(clay, 12500), polar_dog((-.335, GROUND, .1)), face,
            fine_hand((-.338, .925, .1), turned(-42, 0, -2), .2, bend=.25, side=-1, spread=.5),
            fine_hand((.298, .915, .035), turned(-10, 20, 3), .2, bend=.85, spread=.05)]
