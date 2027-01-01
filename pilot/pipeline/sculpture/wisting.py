"""Oscar Wisting with the polar dog, by Carl E. Paulsen (1938).

Shaped after two postcards in the National Library and the photograph in «Skulptur i Horten»: one is taken from the
front, and the two others from each side. The places are measured in the first. The figure is made in natural size. The
bronze is a quarter larger.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import boot, fine_hand, fine_head
from .polar_dog import polar_dog

GROUND = .08  # the top of the slab of bronze that he stands on


def _legs(clay):
    """Wide windproof trousers in large folds, gathered over the boots. The left knee is bent and comes forward."""
    rough, fine = hills(11, 5), hills(12, 40)
    cloth = clay.like()
    for rings in ([(.225, -.04, .02, .07, .078), (.26, -.04, .01, .09, .1), (.36, -.047, .01, .106, .112),
                   (.5, -.06, .015, .108, .113), (.68, -.085, .0, .112, .122), (.86, -.1, -.01, .118, .138),
                   (1.02, -.08, -.01, .12, .13)],
                  [(.225, .194, .05, .07, .078), (.26, .194, .045, .088, .1), (.36, .186, .05, .104, .112),
                   (.5, .17, .07, .11, .117), (.62, .14, .075, .108, .12), (.76, .112, .035, .112, .13),
                   (.9, .1, .0, .118, .138), (1.02, .08, -.01, .12, .13)]):
        cloth.loft(rings, .02, 2.35)
    # the knee under the cloth, and the folds that are seen on the photographs: (u, y) from the front
    cloth.ball((.175, .6, .165), (.055, .07, .035), .05)
    for line, wide, high in (
            # his right leg: long folds from the crotch, which end in a loop above the gathered hem
            ([(.0, .84), (-.03, .62), (-.02, .44)], .016, .018),
            ([(-.03, .84), (-.07, .68), (-.05, .58)], .018, -.01),
            ([(-.06, .84), (-.1, .62), (-.09, .42), (-.03, .32)], .018, .016),
            ([(-.12, .84), (-.14, .6), (-.12, .38)], .02, .011),
            ([(-.1, .42), (-.06, .33), (.01, .31)], .016, .013), ([(.02, .5), (.0, .38), (.02, .3)], .014, .012),
            # his left leg: deep folds from the crotch across to the outside, and two at the bent knee
            ([(.02, .8), (.06, .62), (.1, .47), (.15, .33)], .024, .015),
            ([(.045, .78), (.095, .58), (.14, .42), (.19, .34)], .018, -.01),
            ([(.07, .82), (.13, .66), (.16, .6)], .02, .012), ([(.19, .63), (.235, .56), (.27, .51)], .013, .019),
            ([(.2, .59), (.24, .515), (.265, .48)], .015, -.008), ([(.27, .5), (.25, .4), (.26, .3)], .018, .014),
            ([(.12, .44), (.13, .35), (.13, .28)], .015, .012), ([(.2, .46), (.215, .36), (.2, .3)], .018, .01)):
        cloth.ridge(line, wide, high, .0)
    for e, foot in ((-1, -.05), (1, .18)):
        side, hip = "left" if e > 0 else "right", e * .09
        for v0, y0, v1, y1 in ((-.06, .8, .05, .5), (.08, .75, -.03, .42), (-.05, .5, .1, .4), (.1, .36, -.04, .32)):
            cloth.ridge([(v0, y0), ((v0 + v1) / 2 + .02, (y0 + y1) / 2), (v1, y1)], .022, .014, e * .05, side)
        for u0, u1 in ((-.05, -.05), (.0, .01), (.05, .06)):
            cloth.ridge([(hip + u0, .84), (foot + u1, .55), (foot + u0 * .5, .3)], .02, .014, -.02, "back")
        # gathered in small pleats above the boot
        for u in (-.06, -.025, .015, .05):
            cloth.ridge([(foot + u, .215), (foot + u * 1.15, .25), (foot + u, .3)], .009, .007, .02)
    cloth.press((-.3, .15, -.25), (.4, 1.05, .3), lambda u, y, v: .004 * rough(u, y, v) + .0008 * fine(u, y, v))
    clay.add(cloth)


def _anorak(clay):
    """The long anorak: the shoulders hang low over the sleeves, and the sleeves are gathered at the wrist."""
    rough, fine = hills(21, 5), hills(22, 42)
    cloth = clay.like()
    cloth.loft([(.87, .005, .0, .212, .168), (.95, .005, .0, .219, .175), (1.1, .0, .0, .214, .172),
                (1.25, 0, .0, .222, .165), (1.32, .003, -.005, .264, .15), (1.347, .005, -.01, .285, .138),
                (1.385, .005, -.012, .272, .128), (1.425, .002, -.012, .235, .12), (1.465, 0, -.01, .155, .108),
                (1.52, 0, -.008, .095, .09)], .02, 2.35)
    arms = cloth.like()
    # his right arm goes down to the head of the dog, and the left one hangs
    arms.tube([(-.2, 1.325, -.015, .06), (-.25, 1.27, -.018, .074), (-.277, 1.15, -.02, .076),
               (-.292, 1.05, .005, .077), (-.318, .965, .045, .072), (-.342, .905, .075, .056)], .02)
    arms.tube([(.205, 1.325, -.015, .06), (.255, 1.27, -.018, .074), (.282, 1.15, -.025, .077),
               (.3, 1.04, -.01, .08), (.307, .965, .012, .077), (.302, .92, .022, .058)], .02)
    for line, wide, high in (
            ([(.33, 1.15), (.26, 1.1), (.21, 1.07)], .013, .016),
            ([(.35, 1.06), (.3, 1.07), (.24, 1.03)], .013, .016),
            ([(.33, 1.14), (.35, 1.07), (.3, 1.0)], .012, .012),
            ([(.37, .99), (.3, .985), (.25, .955)], .012, .013),
            ([(.27, 1.29), (.3, 1.2), (.29, 1.1)], .02, .014),
            ([(.23, 1.28), (.235, 1.18), (.22, 1.08)], .014, .012),
            ([(-.24, 1.29), (-.24, 1.15), (-.25, 1.02)], .018, .012),
            ([(-.29, 1.28), (-.3, 1.14), (-.3, 1.0)], .018, .014),
            ([(-.265, 1.26), (-.27, 1.14), (-.28, 1.03)], .016, -.007),
            ([(-.38, 1.0), (-.33, .98), (-.27, .99)], .013, .013),
            ([(-.36, 1.07), (-.3, 1.05), (-.25, 1.07)], .013, .011)):
        arms.ridge(line, wide, high, -.06)
    for e in (-1, 1):
        out = "left" if e > 0 else "right"
        for v0, y0, v1, y1 in ((-.07, 1.22, .05, 1.1), (-.07, 1.07, .07, 1.12), (-.06, .99, .09, 1.02)):
            arms.ridge([(v0, y0), ((v0 + v1) / 2, min(y0, y1) + .01), (v1, y1)], .016, .014, e * .22, out)
        cloth.ridge([(e * .1, 1.34), (e * .14, 1.15), (e * .1, .93)], .03, .012, -.02, "back")
    cloth.add(arms, .012)
    # long folds that run down and outwards from the patch under the collar, and the slack at the armholes
    for line, wide, high in (
            ([(.035, 1.4), (.075, 1.23), (.12, .95)], .017, .012),
            ([(-.055, 1.4), (-.09, 1.2), (-.13, .95)], .022, .011),
            ([(-.02, 1.38), (-.03, 1.2), (-.05, 1.0)], .02, -.006),
            ([(.005, 1.4), (.015, 1.2), (.03, .97)], .026, .008),
            ([(-.14, 1.36), (-.18, 1.2), (-.17, .95)], .024, .008),
            ([(.14, 1.45), (.17, 1.37), (.155, 1.28)], .018, .01),
            ([(.17, 1.33), (.185, 1.2), (.18, .96)], .02, .008),
            ([(.19, 1.37), (.235, 1.345), (.27, 1.32)], .016, .007)):
        cloth.ridge(line, wide, high, .0)
    # the patch in front, with the slit
    cloth.patch([(-.125, 1.5), (.11, 1.5), (.075, 1.44), (.045, 1.408), (-.09, 1.408), (-.105, 1.44)], .006, -.02)
    cloth.patch([(-.1, 1.42), (.055, 1.42), (.045, 1.404), (-.09, 1.404)], .006, -.02)
    cloth.patch([(-.016, 1.5), (.002, 1.5), (.002, 1.425), (-.016, 1.425)], .006, -.02)
    cloth.press((-.45, .8, -.25), (.45, 1.55, .25), lambda u, y, v: .0035 * rough(u, y, v) + .0008 * fine(u, y, v))
    clay.add(cloth)
    # the broad hem is folded double, and hangs lower on his right side
    band, slant = clay.like(), turned(0, 0, 6)
    band.loft([(-.046, 0, 0, .222, .176), (.046, 0, 0, .227, .182)], .004, 2.4, at=(.005, .875, 0), turn=slant)
    band.ridge([(-.2, .835), (-.02, .88), (.2, .9)], .012, .007, .0)
    band.ridge([(.088, .935), (.092, .84)], .005, -.006, .0, steps=1)
    band.press((-.3, .78, -.25), (.3, .98, .25), lambda u, y, v: .003 * rough(u * 1.5, y, v) + .0014 * fine(u, y, v))
    clay.add(band, .004)
    for at, turn in (((.302, .905, .024), turned(-6, 0, 3)), ((-.347, .892, .08), turned(-30, 0, -14))):
        clay.loft([(-.014, 0, 0, .046, .05), (.014, 0, 0, .05, .054)], .003, at=at, turn=turn)


def _collar(clay):
    """The collar is folded out flat and frayed, and the thick rolled neck of the sweater stands in it."""
    collar = clay.like()
    collar.loft([(1.462, -.003, .0, .146, .122), (1.474, -.003, .0, .149, .124), (1.492, -.003, .0, .12, .107),
                 (1.51, -.003, .0, .095, .094)], .003, 2.1,
                lambda a, y: .005 * np.sin(7 * a + 1) + .003 * np.sin(13 * a))
    collar.ball((-.007, 1.53, .13), (.022, .05, .06), .01, carve=True)
    for u, lean in ((-.055, -.02), (.045, .02), (-.02, -.03), (.02, .035)):
        collar.ridge([(u, 1.505), (u + lean, 1.47)], .007, .009, .02, steps=1)
    clay.add(collar, .003)
    for y, r in ((1.505, .086), (1.523, .085), (1.54, .08)):
        clay.loft([(y - .009, 0, .002, r - .006, r - .003), (y, 0, .003, r, r + .003),
                   (y + .009, 0, .003, r - .006, r - .003)],
                  .005, 2, lambda a, h: .0025 * np.sin(22 * a + 60 * h))


def oscar_wisting():
    """The whole monument above the stone."""
    clay = Clay((-.62, -.01, -.45), (.5, 1.9, .42), .0045)
    clay.box((-.07, GROUND / 2, -.03), (.48, GROUND / 2, .37), .008)
    clay.press((-.6, 0, -.45), (.5, .1, .42), lambda u, y, v: .002 * hills(2, 9)(u, y, v))
    _legs(clay)
    for at, turn in (((-.045, GROUND, .045), -22), ((.2, GROUND, .085), 6)):
        b = boot(clay, at, turned(0, turn, 0), .31, .14, 1.05)
        # the blunt toe is high, with a seam along it, and the thick sole stands out around the boot
        b.ball((0, .2, .4), (.155, .13, .2), .05)
        b.loft([(-.0, 0, .15, .2, .575), (.05, 0, .15, .2, .575)], .003, 2.8)
        b.tube([(0, .345, .36, .016), (0, .31, .5, .016), (0, .15, .595, .016)], .008, carve=True)
        # the laces, and the thick sock that is folded down over the top
        for z, y in ((.14, .44), (.2, .425), (.26, .4)):
            b.tube([(-.12, y - .09, z - .01, .016), (0, y, z, .018), (.12, y - .09, z - .01, .016)], .004)
        b.tube([(-.17, .1, -.2, .016), (-.175, .2, .0, .016), (-.13, .33, .13, .016)], .006)
        b.tube([(.17, .1, -.2, .016), (.175, .2, .0, .016), (.13, .33, .13, .016)], .006)
        b.loft([(.36, 0, -.06, .2, .23), (.41, 0, -.06, .225, .25), (.5, 0, -.07, .2, .22)], .01, 2,
               lambda a, y: .002 * np.sin(26 * a))
    _anorak(clay)
    _collar(clay)
    face, h = fine_head((-.002, 1.667, .018), .292, turned(-2, 6, 0), lean=1.03, old=.8, ears=1.2)
    # a rim of short hair around the back of the head
    bristle = hills(31, 60)
    h.clay.press(h.at + (-.12, -.06, -.13), h.at + (.12, .07, .03), lambda u, y, v:
                 np.clip((.05 - v + h.at[2]) / .09, 0, 1) * (.003 + .0015 * bristle(u, y * .5, v)))
    # the right hand lies over the crown of the dog, with the palm down
    fingers = np.array((-.2, -.5, .84)) / np.linalg.norm((-.2, -.5, .84))
    palm = np.array((.25, -1, 0)) - fingers * (fingers @ (.25, -1, 0))
    palm /= np.linalg.norm(palm)
    lying = np.stack([palm, -fingers, np.cross(palm, -fingers)], 1)
    return [(clay, 16500), polar_dog((-.335, GROUND, .1)), face,
            fine_hand((-.35, .9, .055), lying, .215, bend=.3, side=-1, spread=.4),
            fine_hand((.302, .9, .03), turned(-12, -35, 4), .215, bend=.5, spread=.1)]
