"""Peter Tordenskiold by Anders Svor (1891), cast in bronze for the stairs of Sjømilitære Samfund in 1958.

Shaped after a photograph by Jan Ingar Hansen in Hortenleksikon, taken from the front and a little from his right. What
his left arm and his back look like is assumed. The figure is made in natural size; the bronze is smaller.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, aim_hand, fine_hand, fine_head

GROUND = .07  # the top of the round slab


def _legs(clay):
    """High boots of soft leather that fall in folds over the ankles. The weight is on the right leg."""
    rough = hills(71, 7)
    cloth = clay.like()
    for rings in ([(.16, -.1, .01, .055, .06), (.25, -.1, .0, .062, .07), (.34, -.103, -.01, .074, .082),
                   (.46, -.107, -.018, .078, .088), (.56, -.108, -.005, .082, .09), (.63, -.105, .0, .09, .098),
                   (.8, -.095, -.01, .098, .11), (.95, -.08, -.01, .1, .11)],
                  [(.16, .255, .1, .055, .06), (.25, .24, .09, .062, .07), (.34, .222, .08, .076, .084),
                   (.46, .2, .078, .082, .09), (.56, .178, .085, .086, .092), (.63, .162, .08, .094, .1),
                   (.8, .115, .04, .1, .112), (.95, .08, .0, .1, .11)]):
        cloth.loft(rings, .015, 2.15)
    for u0, lean in ((-.1, 0), (.22, .05)):
        # deep folds around the ankle, and the edge of the boot under the knee
        for y, tilt in ((.19, .02), (.225, -.02), (.265, .025), (.31, -.018), (.36, .02)):
            at = u0 - lean * (y - .2) * 2
            cloth.ridge([(at - .075, y + tilt), (at, y - .01), (at + .075, y - tilt)], .014, .009, .0)
            for side in ("left", "right", "back"):
                cloth.ridge([(-.09, y - tilt), (.02, y + .012), (.12, y + tilt)], .014, .007,
                            {"left": u0, "right": u0, "back": .0}[side], side)
        top = u0 - lean * .9
        cloth.ridge([(top - .1, .565), (top, .55), (top + .1, .57)], .008, .012, .0)
        cloth.ridge([(top - .09, .6), (top, .62), (top + .09, .6)], .016, .008, .0)
        cloth.ridge([(top - .06, .48), (top + .03, .44), (top + .07, .5)], .02, .007, .0)
    cloth.press((-.3, .1, -.25), (.4, .95, .3), lambda u, y, v: .0035 * rough(u, y, v))
    clay.add(cloth)
    for at, turn in (((-.1, GROUND, .0), -8), ((.265, GROUND, .1), 52)):
        b = Part(clay, at, turned(0, turn, 0), .29)
        b.tube([(0, .2, -.14, .15), (0, .22, .1, .165), (0, .15, .4, .135), (0, .12, .6, .1)], .05)
        b.box((0, .12, .56), (.1, .07, .12), .05, .04)
        b.loft([(0, 0, .2, .165, .5), (.05, 0, .2, .17, .505)], .004, 2.7)
        b.box((0, .09, -.2), (.13, .09, .1), .03, .01)
        b.tube([(-.1, .33, .12, .03), (0, .36, .16, .035), (.1, .33, .12, .03)], .02)


def _coat(clay):
    """A long coat that is buttoned down the breast, with a sash around the waist and wide skirts that open in front."""
    rough, fine = hills(81, 6), hills(82, 36)
    cloth = clay.like()

    def pleats(angle, y):
        """The skirts hang in folds at the sides and behind."""
        grow = np.clip((.98 - y) / .35, 0, 1)
        side = np.clip(np.abs(angle) - .55, 0, 1)
        return .02 * grow * side * np.sin(11 * angle + .6)

    cloth.loft([(.62, .005, .0, .262, .215), (.72, .005, .0, .244, .2), (.85, .003, .0, .215, .176),
                (.97, .0, .0, .18, .145), (1.04, .0, .0, .168, .132), (1.12, .0, .003, .178, .138),
                (1.25, .0, .006, .2, .148), (1.35, .0, .0, .205, .138), (1.42, .0, -.008, .18, .118),
                (1.475, .0, -.01, .125, .095), (1.515, .0, -.008, .078, .078)], .01, 2.25, pleats)
    # the skirts fall apart in front of his left leg
    cloth.ridge([(.045, .98), (.05, .8), (.04, .62)], .01, -.05, .05)
    cloth.ridge([(.075, .96), (.085, .8), (.09, .62)], .02, .016, .05)
    cloth.ridge([(.02, .97), (.02, .8), (.01, .62)], .014, .014, .05)
    cloth.ball((.055, .6, .2), (.035, .09, .09), .02, carve=True)
    arms = cloth.like()
    # his right hand rests on the hip with the elbow far out; the left arm goes back behind the sword
    arms.tube([(-.155, 1.385, -.015, .07), (-.225, 1.34, -.03, .078), (-.31, 1.2, -.055, .07),
               (-.375, 1.085, -.06, .072), (-.33, 1.0, -.01, .066), (-.25, .955, .06, .056)], .03)
    arms.tube([(.155, 1.385, -.015, .07), (.22, 1.33, -.03, .076), (.265, 1.2, -.07, .07), (.285, 1.07, -.1, .068),
               (.262, .98, -.055, .06), (.235, .93, .0, .052)], .03)
    for line, wide, high in (
            ([(-.2, 1.38), (-.26, 1.33), (-.3, 1.26)], .016, .014), ([(-.17, 1.33), (-.24, 1.25),
            (-.32, 1.17)], .015, .014),
            ([(-.22, 1.25), (-.3, 1.17), (-.38, 1.13)], .014, .012), ([(-.3, 1.13), (-.36, 1.06),
            (-.4, 1.04)], .014, .013),
            ([(-.29, 1.09), (-.33, 1.05), (-.4, 1.0)], .013, .012), ([(.22, 1.33), (.27, 1.2),
            (.28, 1.08)], .016, .012)):
        arms.ridge(line, wide, high, -.08)
    cloth.add(arms, .016)
    # folds that run from the arms to the buttons, and from the breast to the sash
    for line, wide, high in (
            ([(-.19, 1.3), (-.12, 1.24), (-.02, 1.23)], .014, .009), ([(-.185, 1.25), (-.1, 1.19),
            (-.02, 1.19)], .014, .008),
            ([(-.17, 1.18), (-.1, 1.12), (-.03, 1.11)], .013, .008), ([(-.16, 1.1), (-.09, 1.07),
            (-.02, 1.07)], .012, .008),
            ([(.18, 1.28), (.12, 1.23), (.05, 1.24)], .014, .008), ([(.17, 1.16), (.11, 1.12),
            (.05, 1.13)], .013, .008),
            ([(.16, 1.08), (.1, 1.07), (.05, 1.08)], .012, .008)):
        cloth.ridge(line, wide, high, .02)
    cloth.ridge([(.032, 1.38), (.036, 1.2), (.036, 1.05)], .007, .009, .04)
    cloth.ridge([(.045, 1.38), (.049, 1.2), (.049, 1.05)], .005, -.008, .04)
    for y in (1.1, 1.15, 1.2):
        cloth.ridge([(-.05, y), (.03, y + .004)], .004, .005, .04, steps=1)
    # the collar is buttoned back in two flaps
    cloth.patch([(-.16, 1.44), (-.02, 1.46), (-.01, 1.3), (-.1, 1.33)], .007, .0)
    cloth.patch([(.16, 1.44), (.04, 1.46), (.045, 1.3), (.12, 1.33)], .007, .0)
    # pockets with pleats under them
    for e in (-1, 1):
        cloth.patch([(e * .185, .9), (e * .07, .9), (e * .06, .775), (e * .12, .785), (e * .2, .795)], .01, .02)
        for u in (.09, .115, .14, .165):
            cloth.ridge([(e * u, .89), (e * u, .8)], .006, .008, .03, steps=1)
    cloth.press((-.5, .58, -.3), (.5, 1.55, .3), lambda u, y, v: .003 * rough(u, y, v) + .0008 * fine(u, y, v))
    # it is hollow below
    cloth.loft([(.6, .005, .0, .236, .19), (.66, .005, .0, .225, .178), (.7, .005, .0, .1, .1)], .004, 2.25,
               carve=True)
    clay.add(cloth, .003)
    for u, y in ((-.115, 1.405), (-.06, 1.335), (-.02, 1.225), (-.012, 1.16), (-.004, 1.1), (.145, 1.4), (.155, 1.335),
                 (.13, 1.22), (.125, 1.16), (.12, 1.1)):
        _button(clay, u, y)
    # the sash is wound several times around him
    for y, tilt, r in ((1.055, .004, .014), (1.03, -.006, .017), (1.005, .006, .018), (.98, -.004, .016),
            (.958, .01, .013)):
        ring = [(np.sin(a) * .18, y + tilt * np.sin(3 * a), np.cos(a) * .146, r) for a in np.linspace(0, 2 * np.pi, 25)]
        clay.tube(ring, .008, steps=2)


def _button(clay, u, y):
    """A round button on the breast, where the surface is."""
    i, j = (int(round((q - low) / clay.cell)) for q, low in zip((u, y), clay.low))
    column = np.nonzero(clay.field[i, j] < 0)[0]
    if len(column):
        clay.ball((u, y, clay.axes[2][column[-1]] + .002), (.011, .011, .007), .002)


def _cuffs(clay):
    """Wide cuffs that are folded back, with buttons, on both sleeves."""
    for at, turn in (((-.325, .985, .005), turned(-38, 0, 58)), ((.262, .97, -.045), turned(38, 0, -18))):
        cuff = clay.like()
        cuff.loft([(-.1, 0, 0, .066, .072), (-.04, 0, 0, .08, .088),
            (.05, 0, 0, .092, .1)], .006, 2.2, at=at, turn=turn)
        clay.add(cuff, .004)


def _sword(clay):
    """The hilt in front of his left hip, and the sheath that comes out behind the skirts."""
    clay.tube([(.262, 1.03, .07, .014), (.25, .9, .075, .015)], .004)
    clay.ball((.264, 1.045, .07), (.021, .021, .021), .004)
    clay.tube([(.264, 1.035, .08, .007), (.318, .99, .09, .008), (.315, .91, .09, .008), (.25, .885, .08, .01)], .004)
    clay.tube([(.21, .885, .06, .01), (.29, .88, .09, .01)], .004)
    clay.tube([(.255, .9, .07, .017), (.275, .72, -.05, .015), (.3, .52, -.2, .012)], .003)


def _hair_and_hat(h):
    """Long curls down to the shoulders, and a hat with the brim folded up, lowest over the forehead's left side."""
    clay = h.clay
    curls = clay.like()
    p = Part(curls, h.at, h.turn, h.size)
    p.ball((0, .08, -.08), (.38, .4, .44), .02)
    random = np.random.default_rng(1720)
    for a in np.linspace(.4 * np.pi, 1.6 * np.pi, 27):
        wide = .33 + .05 * random.random()
        x, z = np.sin(a) * wide, np.cos(a) * (wide + .06) - .06
        long_ = .98 - .42 * max(0, abs(a - np.pi) - .9)
        turns = random.uniform(0, 6.28)
        line = [(x * (1 + .32 * t) + .025 * np.sin(21 * t + turns), .1 - long_ * t,
                 z * (1 + .2 * t) + .025 * np.cos(21 * t + turns), .05 + .012 * np.sin(25 * t + turns))
                for t in np.linspace(0, 1, 15)]
        p.tube(line, .02, steps=3)
    p.ball((0, -.1, .4), (.3, .46, .4), .02, carve=True)
    clay.add(curls, .004)
    # the crown, and the brim: turned up at the sides and behind, and drawn out to a point in front
    tilt = h.turn @ turned(-7, 0, 5)
    top = h.spot((0, .3, -.03))
    crown = Part(clay, top, tilt, h.size)
    crown.loft([(-.06, 0, 0, .37, .44), (.1, 0, -.01, .35, .42), (.22, 0, -.02, .27, .33),
            (.27, 0, -.02, .14, .18)], .02)
    brim = clay.like()
    b = Part(brim, top, tilt, h.size)
    for a in np.linspace(0, 2 * np.pi, 120, endpoint=False):
        # three sides are folded up, so there are corners in front and at the back of each side
        bend = (.5 + .5 * np.cos(3 * a)) ** 1.6
        out = .52 + .17 * bend
        high = .24 - .24 * bend
        foot = (np.sin(a) * .36, -.05, np.cos(a) * .43)
        edge = (np.sin(a) * out, -.03 + high, np.cos(a) * (out + .05))
        mid = tuple((f + e) / 2 - (.03 if i == 1 else 0) for i, (f, e) in enumerate(zip(foot, edge)))
        b.tube([(*foot, .036), (*mid, .034), (*edge, .032)], .03, steps=3)
    clay.add(brim, .008)


def _scarf(clay):
    """A scarf is knotted under the chin, and its ends hang down over the breast."""
    clay.tube([(-.07, 1.5, .03, .024), (-.03, 1.49, .085, .026), (.04, 1.495, .085, .026),
            (.075, 1.505, .02, .024)], .01)
    clay.ball((.02, 1.475, .11), (.03, .026, .024), .008)
    for line in ([(.0, 1.47, .12, .014), (-.005, 1.41, .145, .02), (.02, 1.345, .16, .017)],
                 [(.02, 1.47, .125, .014), (.03, 1.4, .155, .019), (.045, 1.325, .165, .015)],
                 [(.04, 1.47, .115, .013), (.06, 1.42, .14, .018), (.066, 1.36, .155, .014)]):
        clay.tube(line, .005)


def peter_tordenskiold():
    """The figure on its round slab. He looks out to his left."""
    clay = Clay((-.56, -.01, -.42), (.52, 1.62, .46), .0045)
    clay.loft([(.0, .06, .03, .41, .36), (GROUND, .06, .03, .405, .355)], .006)
    clay.press((-.4, .03, -.4), (.5, .1, .44), lambda u, y, v: .002 * hills(3, 9)(u, y, v))
    _legs(clay)
    _coat(clay)
    _cuffs(clay)
    _sword(clay)
    _scarf(clay)
    face, h = fine_head((.01, 1.665, .012), .262, turned(-3, 62, 0), neck=.055, triangles=12000, lean=.92, old=.25)
    h.tube([(0, .04, .36, .04), (0, -.06, .43, .045), (0, -.15, .455, .045)], .03)
    _hair_and_hat(h)
    resting = aim_hand((.75, -.35, .5), (.45, .1, -1), -1)
    return [(clay, 21000), face, fine_hand((-.235, .955, .085), resting, .2, bend=.18, side=-1, spread=.25)]
