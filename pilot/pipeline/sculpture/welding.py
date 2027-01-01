"""Captain Leif Welding Olsen, by Carl E. Paulsen (1950).

Shaped after the postcards by Mittet in the National Library and the photograph in «Skulptur i Horten», which shows him
from his other side. The places of the joints are measured in both.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, boot, fine_hand, fine_head, officer_cap

FLOOR = .15  # the top of the slab under his right foot
RISE = .035  # how much higher his left foot stands


def _slab(clay):
    """The slab of bronze: a raised end under each foot, and a deep hollow like a wave between them."""
    clay.box((-.2, FLOOR / 2, .0), (.23, FLOOR / 2, .27), .008)
    clay.box((.21, (FLOOR + RISE) / 2, .0), (.22, (FLOOR + RISE) / 2, .27), .008)
    clay.ball((-.05, .235, .0), (.19, .125, 2.2), .02, carve=True)
    clay.ball((.055, .2, .0), (.13, .11, 2.2), .008, carve=True)


def _trousers(clay):
    """Wide trousers in large, flat planes. He stands with his legs apart, and the right one is farthest out."""
    rough, fine = hills(4, 5), hills(43, 45)
    cloth = clay.like()
    for e, foot, low, v in ((-1, -.31, FLOOR, .0), (1, .225, FLOOR + RISE, -.02)):
        cloth.loft([(low + .018, foot, v - .005, .098, .125), (low + .1, foot * .98, v - .005, .092, .115),
                    (.4, foot * .84, v + .01, .088, .106), (.56, foot * .69, v + .03, .092, .108),
                    (.74, foot * .5, v + .015, .112, .124), (.9, foot * .34, .0, .13, .14),
                    (1.02, foot * .25, -.01, .125, .135)], .025, 2.5)
        # the crease in front, and the large folds from the crotch and around the knee
        cloth.ridge([(foot * .48, .8), (foot * .76, .48), (foot * .97, low + .06)], .016, .016, .02)
        for u0, y0, u1, y1, wide, high in ((.03, .84, .19, .56, .022, .014), (.05, .76, .17, .6, .014, -.012),
                                           (.11, .62, .17, .52, .016, .014), (.17, .52, .25, .55, .014, .012),
                                           (.17, .49, .27, .5, .012, -.01), (.16, .36, .2, .24, .018, .012),
                                           (.26, .36, .27, .22, .02, .011)):
            k = abs(foot) / .27
            cloth.ridge([(e * u0 * k, y0), (e * (u0 + u1) / 2 * k, (y0 + y1) / 2 - .014), (e * u1 * k, y1)], wide,
                        high, .02)
        side = "left" if e > 0 else "right"
        for v0, y0, v1, y1 in ((-.08, .82, .06, .52), (.08, .5, -.07, .42), (-.07, .36, .07, .22)):
            cloth.ridge([(v0, y0), ((v0 + v1) / 2 + .02, (y0 + y1) / 2), (v1, y1)], .022, .014, e * .05, side)
            cloth.ridge([(foot * .4 + v0 * .5, y0), (foot * .78 + v1 * .5, y1)], .022, .013, -.02, "back")
        # the hem is cut open over the shoe
        cloth.ball((foot * 1.02, low - .005, v + .14), (.075, .05, .07), .012, carve=True)
    cloth.press((-.5, .1, -.25), (.5, 1.04, .25),
                lambda u, y, v: .003 * rough(u, y, v) + .0014 * fine(u, y, v))
    clay.add(cloth)


def _sleeve(cloth, points, stripes):
    """A sleeve, and the stripes of his rank around the cuff. ``stripes`` are metres from the end."""
    cloth.tube(points, .012)
    a, b = (np.array(p, float) for p in points[-2:])
    along = (b - a)[:3] / np.linalg.norm((b - a)[:3])
    side = np.cross(along, (0, 0, 1))
    side /= np.linalg.norm(side)
    own = Part(cloth, b[:3], np.stack([side, along, np.cross(side, along)], 1))
    r = b[3]
    own.loft([(-.1, 0, 0, r + .002, r + .002), (.03, 0, 0, r + .008, r + .008)], .01)
    own.ball((0, .05, 0), (r - .008, .035, r - .008), .003, carve=True)
    for s in stripes:
        own.loft([(-s - .005, 0, 0, r + .0095, r + .0095), (-s + .005, 0, 0, r + .0095, r + .0095)], .002)


def _jacket(clay):
    """The double-breasted jacket: broad, square shoulders that stand out over the sleeves, and a wide skirt."""
    rough, fine = hills(41, 5), hills(42, 45)
    cloth = clay.like()
    cloth.loft([(.93, .005, .0, .256, .185), (.98, .005, .0, .25, .18), (1.1, .005, .0, .218, .157),
                (1.21, .005, .0, .196, .138), (1.33, .012, .005, .216, .15), (1.44, .018, .0, .243, .15),
                (1.52, .022, -.01, .282, .13), (1.548, .024, -.015, .282, .116), (1.585, .03, -.02, .15, .095),
                (1.61, .034, -.02, .1, .08)], .02, 2.6)
    # the right arm is held out from the body, and the left fist is on the hip with the elbow pulled back
    arms = cloth.like()
    _sleeve(arms, [(-.2, 1.49, -.015, .06), (-.245, 1.42, -.018, .07), (-.29, 1.3, -.015, .066),
                   (-.335, 1.19, .0, .061), (-.405, 1.08, .045, .056), (-.462, 1.005, .078, .052)], (.035, .055, .075))
    _sleeve(arms, [(.235, 1.495, -.02, .062), (.3, 1.45, -.045, .073), (.39, 1.37, -.12, .066),
                   (.475, 1.29, -.19, .06), (.44, 1.19, -.145, .06), (.352, 1.095, -.08, .062)], (.035, .055, .075))
    for u0, y0, u1, y1, wide, high in (
            (.27, 1.47, .4, 1.3, .014, .012), (.33, 1.33, .44, 1.24, .013, .013), (.38, 1.27, .49, 1.24, .012, .013),
            (.37, 1.22, .49, 1.2, .012, .012), (.36, 1.17, .46, 1.14, .012, .01),
            (-.21, 1.43, -.3, 1.22, .016, .013), (-.27, 1.27, -.37, 1.2, .014, .013),
            (-.3, 1.19, -.4, 1.15, .013, .012), (-.33, 1.12, -.43, 1.1, .012, .01)):
        arms.ridge([(u0, y0), ((u0 + u1) / 2, (y0 + y1) / 2 - .014), (u1, y1)], wide, high, -.2)
    cloth.add(arms, .012)
    # pulled in at the waist: folds that point to the belt, above and below
    for u0, y0, u1, y1 in ((-.19, 1.42, -.13, 1.24), (.2, 1.42, .14, 1.24), (.14, 1.36, .1, 1.24),
                           (-.15, 1.18, -.2, .95), (.14, 1.18, .2, .95), (.03, 1.18, .06, .97)):
        cloth.ridge([(u0, y0), ((u0 + u1) / 2 + .006, (y0 + y1) / 2), (u1, y1)], .018, .011, .02)
        cloth.ridge([(u0 * .9, y0), (u1 * .9, y1)], .02, .01, -.02, "back")
    cloth.press((-.55, .85, -.3), (.6, 1.62, .25),
                lambda u, y, v: .004 * rough(u, y, v) + .0013 * fine(u, y, v))
    # the edge where it is buttoned
    cloth.ridge([(-.078, 1.34), (-.082, 1.1), (-.087, .9)], .007, .008, .02)
    cloth.ridge([(-.09, 1.34), (-.094, 1.1), (-.099, .9)], .005, -.008, .02)
    # the wide lapels: his left one lies over the other, and both are cut to a point
    cloth.patch([(-.02, 1.4), (-.06, 1.445), (-.15, 1.525), (-.13, 1.55), (-.1, 1.542), (-.115, 1.585), (-.06, 1.64),
                 (.0, 1.64), (.03, 1.48)], .013, -.03)
    cloth.patch([(-.1, 1.312), (-.01, 1.375), (.1, 1.465), (.19, 1.54), (.163, 1.565), (.135, 1.555), (.15, 1.6),
                 (.1, 1.64), (.05, 1.64), (-.02, 1.49), (-.1, 1.37)], .024, -.03)
    clay.add(cloth)


def _belt(clay):
    """The belt with its buckle. The loose end hangs down over his right hip."""
    belt = clay.like()
    tilt = turned(0, 0, 2.5)
    belt.loft([(-.026, 0, 0, .207, .15), (.026, 0, 0, .207, .15)], .003, 2.6, at=(.005, 1.21, 0), turn=tilt)
    clay.add(belt, .004)
    for u, wide in ((-.1, .03), (.045, .008)):
        v = .153 * (1 - (abs(u) / .215) ** 2.6) ** (1 / 2.6)
        clay.box((u, 1.21 + u * .044, v), (wide, .034, .01), .004, .002, turned(0, u * 110, 2.5))
    clay.box((-.1, 1.206, .149), (.019, .021, .012), .003, .002, turned(0, -11, 2.5), carve=True)
    clay.box((-.1, 1.206, .141), (.006, .03, .008), .003, .002, turned(0, -11, 2.5))
    clay.tube([(-.135, 1.2, .133, .016), (-.175, 1.18, .105, .018), (-.212, 1.15, .07, .018),
               (-.232, 1.125, .045, .016)], .004)


def _buttons(clay):
    """Two rows of large, round buttons."""
    for u, y, v in ((-.1, 1.42, .153), (.125, 1.41, .147), (-.085, 1.3, .145), (.085, 1.3, .149),
                    (-.095, 1.12, .153), (.08, 1.12, .157)):
        clay.ball((u, y, v), (.0165, .0165, .013), .003)


def _collar(clay):
    """The collar is turned up. It stands wide behind his right cheek, and its edge is ribbed. Inside is a scarf."""
    wall = clay.like()
    wall.loft([(1.53, .02, -.025, .14, .11), (1.62, .005, -.03, .142, .123), (1.73, -.02, -.04, .165, .14)], .004)
    for angle in np.radians(np.arange(190, 300, 5)):
        out = np.array((.158 * np.sin(angle), 0, .136 * np.cos(angle)))
        low, top = np.array((-.005, 1.66, -.035)) + out * .97, np.array((-.015, 1.72, -.04)) + out
        wall.tube([(*low, .004), (*top, .006)], .004)
    wall.loft([(1.5, .02, -.025, .122, .092), (1.62, .005, -.03, .124, .105), (1.75, -.02, -.04, .147, .122)], .004,
              carve=True)
    # the edge slopes from behind his right ear down to the left side of his chest
    u, y, v = np.meshgrid(*wall.axes, indexing="ij", sparse=True)
    wall.field = np.maximum(wall.field, .93 * (y - 1.655 + .3 * u + .25 * v)).astype("f4")
    wall.ball((.045, 1.66, .1), (.05, .09, .08), .01, carve=True)
    clay.add(wall, .008)
    scarf = clay.like()
    for y, r in ((1.58, .1), (1.607, .096), (1.634, .09), (1.658, .083)):
        scarf.loft([(y - .015, .045, -.003, r - .008, r), (y, .045, .0, r, r + .008),
                    (y + .015, .045, -.003, r - .008, r)], .006)
    clay.add(scarf, .006)


def leif_welding():
    """The man and the slab of bronze that he stands on."""
    clay = Clay((-.6, -.01, -.32), (.6, 1.76, .32), .0045)
    _slab(clay)
    _trousers(clay)
    boot(clay, (-.315, FLOOR, .02), turned(0, -38, 0), .285, .1, .9)
    boot(clay, (.23, FLOOR + RISE, .0), turned(0, 24, 0), .285, .1, .9)
    _jacket(clay)
    _belt(clay)
    _buttons(clay)
    _collar(clay)
    face, h = fine_head((.055, 1.768, .028), .298, turned(-1, 58, 0), lean=.95, old=.5, neck=.068, triangles=8500)
    officer_cap(h)
    return [(clay, 17500), face, fine_hand((-.475, .985, .088), turned(-35, -20, -40), .215, bend=1., side=1, spread=0),
            fine_hand((.315, 1.07, -.055), turned(-35, 10, -60), .215, bend=1., side=-1, spread=0)]
