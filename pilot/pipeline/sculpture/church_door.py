"""What is carved around the west door of Borre church: the lamb in its frame of stone, two shields, and the handle.

Shaped after close photographs of the door, taken in the winter of 2026. A photograph from 1950 shows the same frame.
"""
import numpy as np

from .clay import Clay, turned
from .people import Part


def _profile(f, half, out, steps):
    """Mouldings on top of one another. ``steps``: height of the middle, half height, and how far each stands out."""
    for y, high, more in steps:
        f.box((0, y, 0), (half + more, high, out + more), .004, .002)


def _scrolls(f):
    """The scrolls at the sides: a small capital, a volute that turns inwards, and a curve down to the foot."""
    for e in (-1, 1):
        f.box((e * .27, .484, 0), (.082, .014, .075), .004, .002)
        f.box((e * .262, .462, 0), (.058, .014, .066), .008, .004)
        f.tube([(e * .2, .43, .0, .034), (e * .27, .437, .0, .03)], .01)
        f.box((e * .24, .3, 0), (.05, .15, .035), .006, .004)
        # the outer band, and the disc of the volute with its spiral
        f.tube([(e * .235, .403, .02, .022), (e * .3, .4, .02, .024), (e * .337, .35, .02, .025),
                (e * .322, .275, .02, .024), (e * .28, .215, .02, .02), (e * .258, .165, .02, .012)], .008)
        f.loft([(0, 0, 0, .062, .062), (.075, 0, 0, .06, .06)], .003, at=(e * .275, .343, 0), turn=turned(90))
        spiral = [(e * .275 + .036 * (1 - t / 9) * np.cos(t), .343 + .036 * (1 - t / 9) * np.sin(t), .078, .006)
                  for t in np.linspace(.5, 7, 12)]
        f.tube(spiral, .004)
        for y, wide in ((.158, .262), (.138, .25), (.118, .262)):
            f.box((e * (wide - .04), y, 0), (.04, .0085, .06), .004, .003)


def _star(f, at, size, high):
    """A star with five points that slope down from a ridge."""
    for k in range(5):
        a = np.radians(90 + 72 * k)
        tip = (at[0] + size * np.cos(a), at[1] + size * np.sin(a), at[2] - .004, .003)
        f.tube([(*at, high), tip], .003, steps=2)


def _lamb(f, back):
    """The lamb with its banner on a hill, under a star between clouds, with a lily at each side."""
    v = back + .028
    f.ball((.008, .222, v), (.066, .042, .03), .008)
    wool = lambda u, y, w: .0028 * np.sin(u * 420 + 2 * np.sin(y * 260)) * np.sin(y * 380)
    f.press((-.055, .185, back), (.07, .262, v + .05), wool)
    # the neck, and the head that is raised and looks back
    f.tube([(-.045, .235, v, .026), (-.052, .27, v + .004, .021), (-.044, .29, v + .008, .019)], .008)
    f.tube([(-.046, .296, v + .012, .0165), (-.026, .283, v + .02, .0115)], .005)
    f.tube([(-.055, .3, v + .02, .006), (-.068, .284, v + .022, .007)], .003)
    for u, w in ((-.043, .012), (-.027, -.004), (.048, .012), (.064, -.004)):
        f.tube([(u, .2, v + w, .0105), (u + .002, .168, v + w, .0065), (u, .136, v + w, .007)], .004)
    # the staff behind the back, and the cloth that hangs from it
    f.tube([(-.02, .25, v + .026, .004), (.045, .292, v + .018, .004)], .002)
    f.tube([(.04, .287, v + .01, .012), (.075, .268, v + .012, .017), (.093, .23, v + .008, .014)], .004,
           squash=(2, .55))
    # hill, grass and lilies
    f.ball((.0, .1, v - .005), (.08, .046, .032), .006)
    f.ball((-.055, .098, v), (.04, .032, .03), .004)
    for e in (-1, 1):
        f.tube([(e * .1, .105, back + .012, .009), (e * .099, .145, back + .016, .007),
                (e * .096, .165, back + .02, .011)],
               .004)
        for k, wide in enumerate((.034, .03, .026)):
            f.ball((e * (.05 + .021 * k), .345 + .005 * (k % 2), back + .012), (wide, .017, .02), .004)
    _star(f, (.0, .392, back + .02), .046, .011)


def _shell(f):
    """The scallop under the sill."""
    for k in range(-3, 4):
        a = np.radians(27 * k)
        long_ = .072 - .003 * abs(k)
        f.tube([(0, .012, .13, .008), (long_ * .55 * np.sin(a), .012 + long_ * .55 * np.cos(a), .143, .0125),
                (long_ * np.sin(a), .012 + long_ * np.cos(a), .134, .0135)], .002)


def lamb_frame():
    """The frame over the door: a crown of mouldings, a niche with a round top, scrolls, and a sill."""
    f = Clay((-.37, -.006, -.02), (.37, .62, .18), .003)
    _profile(f, .2, .1, ((.31, .2, 0), (.513, .015, .006), (.538, .01, .014), (.55, .009, .026), (.562, .008, .036),
                         (.588, .016, .046)))
    _scrolls(f)
    f.box((0, .096, 0), (.288, .012, .135), .011, .003)
    f.box((0, .073, 0), (.292, .013, .142), .012, .003)
    f.box((0, .03, 0), (.187, .035, .115), .004, .003)
    f.box((0, .004, 0), (.205, .01, .125), .004, .004)
    # the niche, with a thin edge around it
    back = .035
    for wide, deep in ((.129, .092), (.117, back)):
        hole = f.like()
        hole.box((0, .212, deep + .1), (wide, .105, .1), .002, .001)
        hole.loft([(0, 0, 0, wide, wide), (.2, 0, 0, wide, wide)], .001, at=(0, .316, deep), turn=turned(90))
        f.field = np.maximum(f.field, -hole.field)
    _lamb(f, back)
    _shell(f)
    f.field = np.maximum(f.field, -f.axes[2][None, None, :])
    return [(f, 11000)]


def _shield(p, middle, wide, high, curls):
    """The shield of a carving: a soft swell with a rolled edge, open where the ends of the edge curl."""
    u, y = middle
    p.ball((u, y, -.03), (wide * 1.05, high * 1.05, .12), .01)
    around = np.linspace(0, 2 * np.pi, 41)
    c, s = np.cos(around), np.sin(around)
    rim = [(u + wide * np.sign(a) * abs(a) ** .8, y + high * np.sign(b) * abs(b) ** .8, .026, .025)
           for a, b in zip(c, s)]
    p.tube(rim, .008, steps=2)
    for x, z in curls:
        a = np.arctan2((z - y) / high, (x - u) / wide)
        p.ball((u + wide * np.cos(a), y + high * np.sin(a), .045), (.034, .034, .034), .004)


def _face(p, u, y, e):
    """A small head that looks down towards the shield."""
    p.ball((u, y, .1), (.083, .1, .08), .01)
    p.ball((u - e * .015, y - .06, .115), (.05, .05, .06), .02)
    p.ball((u - e * .03, y - .03, .185), (.012, .02, .018), .008)
    for k in (-1, 1):
        p.ball((u - e * .03 + k * .035, y - .005, .178), (.018, .009, .012), .004, carve=True)
    p.tube([(u - e * .055, y - .068, .168, .005), (u - e * .005, y - .066, .168, .005)], .003, carve=True)


def _letters(p, strokes, v):
    """Flat letters on the shield. ``strokes``: middle, half width, half height, and degrees."""
    for u, y, wide, high, lean in strokes:
        p.box((u, y, v), (wide, high, .022), .003, .002, turned(0, 0, lean))


def door_shield():
    """The upper shield: IHS with a cross on the H, held by two winged children in robes."""
    f = Clay((-.165, -.09, -.004), (.165, .09, .055), .0012)
    p = Part(f, (0, 0, 0), None, .2247)
    for e in (-1, 1):
        at = lambda x, y, v, r: (e * (720 - x) / 1000, (400 - y) / 1000, v, r)
        spot = lambda x, y, v: at(x, y, v, 0)[:3]
        # the wing, with rows of feathers
        p.ball(spot(105, 280, .03), (.075, .125, .035), .01)
        p.tube([at(190, 185, .05, .022), at(95, 175, .055, .024), at(45, 215, .05, .02), at(60, 330, .045, .014)],
               .008)
        for k in range(4):
            p.tube([at(62 + 28 * k, 250 + 6 * k, .062, .013), at(80 + 22 * k, 400 + 6 * k, .045, .01)], .003)
        # the body in its robe, with one leg before the other
        p.tube([at(250, 235, .05, .075), at(225, 330, .06, .08), at(265, 470, .06, .085)], .03)
        p.tube([at(280, 490, .08, .078), at(300, 580, .09, .072), at(200, 655, .08, .05), at(215, 755, .06, .022)],
               .015)
        p.tube([at(190, 520, .05, .06), at(130, 620, .05, .035), at(50, 655, .045, .02)], .015)
        p.ball(spot(385, 690, .02), (.085, .045, .03), .01)
        # the arm in its wide sleeve, and the fingers at the edge of the shield
        p.tube([at(205, 265, .09, .05), at(225, 370, .12, .05), at(320, 402, .12, .043), at(400, 408, .11, .034)],
               .01)
        for k in range(4):
            p.tube([at(395, 378 + 19 * k, .115, .011), at(438, 380 + 19 * k, .1, .01)], .003)
        for k in range(4):
            p.tube([at(190 + 32 * k, 320 + 8 * k, .15, .012), at(110 + 32 * k, 520 + 14 * k, .09, .016)], .008)
        p.tube([at(240, 520, .15, .01), at(290, 640, .14, .009)], .01, carve=True)
        _face(p, *spot(345, 155, 0)[:2], e * 1.)
        for x, y, r in ((290, 80, .05), (245, 115, .045), (220, 175, .035), (345, 62, .045), (400, 95, .035),
                        (262, 160, .03)):
            p.ball(spot(x, y, .1), (r, r * .8, r), .006)
    curls = [((x - 720) / 1000, (400 - y) / 1000) for x, y in ((638, 138), (822, 138), (602, 650), (822, 650))]
    _shield(p, (0, 0), .315, .29, curls)
    v = .088
    _letters(p, ((-.2, .005, .022, .097, 0), (-.093, -.035, .017, .088, 0), (.088, -.04, .017, .09, 0),
                 (-.002, -.04, .09, .022, 0), (-.002, .07, .017, .125, 0), (-.002, .118, .078, .02, 0)), v)
    p.tube([((x - 720) / 1000, (400 - y) / 1000, v, .02) for x, y in (
        (952, 335), (918, 286), (879, 315), (893, 370), (938, 420), (946, 463), (908, 480), (876, 445))], .003)
    f.field = np.maximum(f.field, -f.axes[2][None, None, :])
    return [(f, 9000)]


def door_monogram():
    """The lower shield: the first two Greek letters of Christ, between two winged figures that end in scaly tails."""
    f = Clay((-.165, -.09, -.004), (.165, .09, .055), .0012)
    p = Part(f, (0, 0, 0), None, .2247)
    for e in (-1, 1):
        at = lambda x, y, v, r: (e * (712 - x) / 1000, (365 - y) / 1000, v, r)
        spot = lambda x, y, v: at(x, y, v, 0)[:3]
        # the wing stands up, with three rows of feathers
        p.ball(spot(90, 200, .03), (.055, .16, .04), .01)
        for k in range(12):
            p.ball(spot(60 + 27 * (k % 3), 130 + 27 * (k // 3) + 40 * (k % 3) * .3, .07 - .008 * (k % 3)),
                   (.017, .024, .014), .003)
        # shoulders, and arms that rest on the edge of the shield
        p.ball(spot(225, 290, .05), (.115, .1, .06), .02)
        p.tube([at(140, 260, .08, .052), at(175, 355, .11, .052), at(290, 385, .12, .045), at(400, 355, .11, .035)],
               .012)
        for k in range(4):
            p.tube([at(395, 325 + 19 * k, .115, .011), at(435, 320 + 19 * k, .1, .01)], .003)
        _face(p, *spot(290, 190, 0)[:2], e * 1.)
        p.ball(spot(270, 105, .1), (.1, .075, .085), .01)
        p.tube([at(185, 120, .12, .03), at(180, 190, .12, .028), at(140, 205, .1, .02)], .008)
        p.tube([at(345, 90, .12, .025), at(430, 110, .08, .028), at(490, 140, .07, .02)], .01)
        # the beam with a panel, and a small scroll at its end
        p.box(spot(245, 450, .05), (.115, .055, .055), .004, .003)
        p.box(spot(245, 452, .115), (.085, .022, .015), .003, .002, carve=True)
        p.box(spot(245, 452, .1), (.075, .011, .012), .003, .002)
        for y in (415, 470):
            p.ball(spot(88, y, .05), (.038, .035, .05), .004)
        # leaves, and the tail with scales that turns up again
        p.tube([at(260, 540, .05, .085), at(285, 620, .05, .085), at(225, 675, .05, .055), at(140, 655, .045, .035),
                at(110, 590, .04, .025)], .01)
        for k in range(5):
            p.tube([at(165 + 45 * k, 510, .115, .024), at(170 + 43 * k, 570, .1, .006)], .003)
        for k in range(14):
            row, column = divmod(k, 4)
            p.ball(spot(215 + 42 * column + 21 * (row % 2), 592 + 26 * row, .118 - .012 * row), (.022, .018, .014),
                   .002)
    curls = [((x - 712) / 1000, (365 - y) / 1000) for x, y in ((602, 220), (845, 235), (605, 660), (805, 655))]
    _shield(p, (0, -.05), .32, .265, curls)
    v = .088
    _letters(p, ((.004, -.075, .019, .18, 0), (-.002, -.123, .16, .017, -31), (-.002, -.123, .16, .017, 28)), v)
    p.tube([((x - 712) / 1000, (365 - y) / 1000, v, .02) for x, y in (
        (728, 268), (795, 272), (828, 322), (798, 372), (730, 385))], .003)
    f.field = np.maximum(f.field, -f.axes[2][None, None, :])
    return [(f, 9000)]


def dolphin_handle():
    """The handle: a dolphin that carries a flat rest for the hand on its tail, before a plate with a lock."""
    f = Clay((-.048, -.12, -.003), (.13, .036, .075), .0014)
    p = Part(f, (0, 0, 0), None, .2)
    at = lambda x, y, v, r: ((x - 1680) / 1000, (180 - y) / 1000, v, r)
    p.box((0, -.2, 0), (.16, .27, .02), .004, .002)
    p.ball((0, .06, 0), (.15, .12, .022), .004)
    p.ball((0, -.47, 0), (.12, .1, .022), .004)
    p.tube([at(1678, 632, .02, .022), at(1678, 700, .02, .012)], .001, carve=True)
    for x, y in ((1618, 620), (1742, 615), (1680, 532)):
        p.ball(at(x, y, .02, 0)[:3], (.02, .02, .008), .002)
    # the round neck that it turns on
    p.ball(at(1700, 180, .03, 0)[:3], (.105, .105, .045), .006)
    p.ball(at(1700, 180, .12, 0)[:3], (.055, .055, .12), .01)
    # the brow, the snout with open lips, and the gill
    p.ball(at(1555, 150, .2, 0)[:3], (.075, .065, .07), .015)
    p.tube([at(1640, 235, .22, .085), at(1560, 235, .22, .045), at(1500, 245, .22, .02)], .02)
    p.tube([at(1640, 275, .22, .06), at(1560, 275, .22, .028), at(1498, 288, .22, .018)], .015)
    p.tube([at(1650, 215, .28, .022), at(1622, 130, .27, .02), at(1665, 65, .25, .018), at(1745, 72, .24, .014)],
           .006)
    p.ball(at(1712, 235, .3, 0)[:3], (.03, .024, .02), .004)
    # the body, bent like a bow, and the curl of the tail
    p.tube([at(1650, 250, .22, .085), at(1730, 300, .22, .092), at(1850, 390, .22, .073), at(1970, 395, .21, .062),
            at(2055, 330, .2, .054), at(2045, 245, .19, .048), at(1980, 235, .18, .042), at(1958, 300, .18, .036)],
           .012)
    # rows of scales across the back
    bow = np.array([(1730, 300), (1790, 350), (1850, 390), (1910, 402), (1970, 395), (2020, 368)], float)
    for k in range(1, len(bow) * 2 - 2):
        i = min(k // 2, len(bow) - 2)
        spot, ahead = bow[i] + (bow[i + 1] - bow[i]) * (k / 2 - i), bow[i + 1] - bow[i]
        ahead /= np.hypot(*ahead)
        across, r = np.array([-ahead[1], ahead[0]]), 78 - 2.5 * k
        cut = [(*(spot + across * r * s + ahead * 16 * (1 - s * s)), .22 + r / 1000 * np.sqrt(1 - s * s) + .003, .007)
               for s in (-.8, -.4, 0, .4, .8)]
        p.tube([at(*c) for c in cut], .003, carve=True)
    p.tube([at(1800, 285, .22, .016), at(1870, 305, .22, .016), at(1888, 255, .22, .014), at(1852, 238, .22, .014)],
           .005)
    # leaves that carry the rest
    p.tube([at(2050, 250, .19, .04), at(2075, 190, .19, .035), at(2110, 160, .19, .03)], .012)
    p.tube([at(2060, 200, .19, .02), at(1985, 195, .19, .018), at(1958, 155, .19, .016)], .008)
    p.tube([at(2100, 200, .19, .022), at(2170, 215, .19, .018), at(2208, 262, .19, .022)], .008)
    p.ball(at(2110, 145, .19, 0)[:3], (.18, .024, .085), .004, turned(0, 0, -23))
    return [(f, 5000)]
