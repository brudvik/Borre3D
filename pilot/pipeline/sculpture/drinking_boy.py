"""The drinking boy by Per Palle Storm (1958), after the photo from the side in «Skulptur i Horten» by Svein Bjørkås
(1978), and the one from the front in Gjengangeren on 18 December 1958.

He sits on a small square block with his knees up and wide apart, bends down over a wide, flat bowl, and holds it by its
near edge with both hands. The figure is simplified, and has got a plain shirt and shorts.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, fine_hand, head

HEAD, TALL = np.array((0, .708, .187)), .236  # the middle between his ears, and the height of the head
SHOULDER, ELBOW, WRIST = np.array((.165, .705, .005)), np.array((.243, .505, -.04)), np.array((.114, .572, .163))
HIP, KNEE, ANKLE = np.array((.085, .2, -.14)), np.array((.222, .44, .155)), np.array((.14, .075, .02))
BOWL = np.array((0, .606, .372))  # the middle of its rim


def _bowed_head():
    """A head that is bent down to the bowl, with hair cropped so short that it is only a rough cap."""
    clay = Clay(HEAD - .165, HEAD + .165, .0024)
    clay.tube([(0, .67, .0, .062), (0, .695, .07, .054), (0, .7, .14, .052)], .015)
    h = head(clay, HEAD, TALL, turned(45, 0, 0), .98)
    hair = clay.like()
    c = Part(hair, HEAD, h.turn, TALL)
    c.ball((0, .145, -.065), (.34, .37, .41), .02)
    c.ball((0, -.06, -.17), (.3, .27, .29), .08)
    c.ball((0, -.13, .4), (.29, .33, .36), .03, carve=True)
    for e in (-1, 1):
        c.ball((e * .34, -.1, .05), (.1, .17, .14), .02, carve=True)
    c.ball((0, -.5, -.05), (.6, .24, .6), .03, carve=True)
    curls = hills(105, 95)
    hair.press(HEAD - .16, HEAD + .16, lambda u, y, v: .0026 * curls(u, y, v))
    clay.add(hair, .002)
    marks = hills(106, 70)
    clay.press(HEAD - .16, HEAD + .16, lambda u, y, v: .0007 * marks(u, y, v))
    return clay, 7000


def _bowl():
    """A wide, flat bowl with a thin rim and a low foot, leaning a little towards his mouth."""
    clay = Clay(BOWL - .19, BOWL + .19, .0026)
    b = Part(clay, BOWL, turned(-5, 0, 0))
    b.loft([(-.128, 0, 0, .056, .056), (-.112, 0, 0, .058, .058), (-.095, 0, 0, .084, .084), (-.06, 0, 0, .12, .12),
            (-.025, 0, 0, .145, .145), (0, 0, 0, .158, .158)], .004)
    b.loft([(-.088, 0, 0, .05, .05), (-.075, 0, 0, .084, .084), (-.05, 0, 0, .117, .117), (-.02, 0, 0, .14, .14),
            (.03, 0, 0, .157, .157)], .004, carve=True)
    marks = hills(107, 60)
    clay.press(BOWL - .18, BOWL + .18, lambda u, y, v: .0009 * marks(u, y, v))
    return clay, 4200


def _band(clay, at, along, wide, thick, deep=None, soft=.005):
    """The hem of a sleeve, a leg or a collar: a ring around the line ``along``."""
    y = np.array(along, float) / np.linalg.norm(along)
    u = np.cross(y, (0, 0, 1.))
    u /= np.linalg.norm(u)
    v = np.cross(u, y)
    around = np.linspace(0, 2 * np.pi, 21)
    ring = [(*(np.array(at) + u * wide * np.sin(a) + v * (deep or wide) * np.cos(a)), thick) for a in around]
    clay.tube(ring, soft, steps=2)


def _cut_off(clay, a, b, part, wide, thick):
    """Ends the cloth around the line from a to b straight, ``part`` of the way, with a hem of that width."""
    along = (b - a) / np.linalg.norm(b - a)
    end = a + (b - a) * part
    side = np.cross(along, (0, 0, 1.))
    side /= np.linalg.norm(side)
    clay.box(end + along * .16, (.13, .13, .16), .002, .003, np.column_stack([side, np.cross(along, side), along]),
             carve=True)
    _band(clay, end - along * .006, along, wide, thick)


def _mirrored(at, e):
    """The same spot on his left side (e = 1) or his right side (e = -1)."""
    return np.array((e * at[0], at[1], at[2]))


def _shirt(clay):
    """The deeply curved back in a thin shirt with short sleeves."""
    body = clay.like()
    body.tube([(0, .22, -.165, .112), (0, .36, -.155, .115), (0, .5, -.125, .124), (0, .62, -.06, .112),
               (0, .67, -.02, .09)], .03)
    for e in (-1, 1):
        body.ball((e * .08, .56, -.105), (.085, .14, .08), .05)
        sleeve = clay.like()
        s, w = _mirrored(SHOULDER, e), _mirrored(ELBOW, e)
        sleeve.tube([(e * .09, .69, -.01, .07), (*s, .07), (*(s * .4 + w * .6), .061), (*w, .058)], .03)
        _cut_off(sleeve, s, w, .6, .058, .0065)
        body.add(sleeve, .012)
    body.tube([(0, .66, -.02, .075), (0, .69, .03, .062)], .02)
    creases = hills(101, 6)

    def folds(u, y, v):
        """Soft creases across the back, deepest at the waist and between the shoulders."""
        way = 52 * y + 150 * u * u + 2.6 * creases(u, y, v)
        return .003 * np.sin(way) * np.clip(.25 + 4 * np.abs(y - .5), .25, 1)

    body.press((-.3, .15, -.33), (.3, .74, .1), folds)
    _band(body, (0, .692, .035), (0, .25, 1), .06, .011, .058, .006)
    # the hem at his waist is only seen from behind and from the sides
    around = np.linspace(-1.9, 1.9, 15)
    body.tube([(.121 * np.sin(a), .262, -.163 - .118 * np.cos(a), .008) for a in around], .012, steps=2)
    body.ridge([(.002, .64), (0, .5), (.003, .33)], .005, .004, -.12, 'back')
    clay.add(body, .002)


def _shorts(clay):
    """Shorts that end on the thighs, some way behind the knees."""
    s = clay.like()
    s.ball((0, .205, -.165), (.165, .108, .118), .03)
    s.ball((0, .2, -.075), (.13, .085, .075), .05)  # the cloth is stretched over his lap
    for e in (-1, 1):
        leg = clay.like()
        a, b = _mirrored(HIP, e), _mirrored(KNEE, e)
        leg.tube([(*a, .096), (*(a * .5 + b * .5), .085), (*b, .078)], .03)
        _cut_off(leg, a, b, .66, .079, .0065)
        s.add(leg, .025)
    creases = hills(102, 7)
    s.press((-.36, .06, -.32), (.36, .5, .2),
            lambda u, y, v: .003 * np.sin(70 * (v + .5 * y) + 5 * creases(u, y, v)))
    clay.add(s, .002)


def _leg(clay, e):
    """One bare leg from the thigh down, with a long foot that lies flat."""
    a, k, f = (_mirrored(p, e) for p in (HIP, KNEE, ANKLE))
    clay.tube([(*(a * .5 + k * .5), .07), (*(a * .2 + k * .8), .06), (*k, .05)], .015)
    clay.ball(k + (e * .002, .014, .012), (.044, .044, .044), .03)
    clay.tube([(*k, .048), (*(k * .72 + f * .28 + (e * .004, 0, -.012)), .053), (*(k * .4 + f * .6), .042),
               (*(k * .1 + f * .9), .029), (*f, .031)], .015)
    for side in (-1, 1):
        clay.ball(f + (side * .027, .008, .0), (.012, .015, .014), .012)
    clay.ball(f + (0, -.045, -.024), (.031, .031, .034), .02)
    clay.tube([(*(f + (0, -.02, .015)), .034), (*(f + (e * .008, -.028, .08)), .033),
               (*(f + (e * .017, -.047, .15)), .027), (*(f + (e * .02, -.056, .18)), .022)], .02)
    for i in range(5):
        out = f[0] + e * (-.018 + i * .0185 + .004 * (i > 0))
        size = .0155 if i == 0 else .0118 - .0007 * i
        reach = .247 - .009 * i
        clay.tube([(out, .02, .175, size), (out, .026, reach - .02, size), (out, .0145, reach, size)], .004)


def drinking_boy():
    """The boy, the block he sits on, and the bowl. The slab under him is of stone, and is not in here."""
    clay = Clay((-.35, -.004, -.33), (.35, .8, .3), .0044)
    clay.box((0, .05, -.185), (.074, .052, .074), .006, .004)
    for e in (-1, 1):
        _leg(clay, e)
    _shorts(clay)
    _shirt(clay)
    hands = []
    for e in (-1, 1):
        s, w, h = (_mirrored(p, e) for p in (SHOULDER, ELBOW, WRIST))
        clay.tube([(*(s * .6 + w * .4), .047), (*(s * .3 + w * .7), .043), (*w, .036)], .012)
        clay.ball(w + (e * .003, -.004, -.006), (.032, .034, .034), .02)
        clay.tube([(*w, .036), (*(w * .65 + h * .35), .039), (*h, .025)], .012)
        # the fingers lie forward along the side of the bowl, with the thumb on its edge
        along = np.array((e * .2, -.1, 1.))
        along /= np.linalg.norm(along)
        out = np.array((1., 0, 0)) - along[0] * along
        out /= np.linalg.norm(out)
        turn = np.column_stack([out, -along, np.cross(out, -along)])
        hands.append(fine_hand(h, turn, .2, 2400, bend=.17, side=e, spread=.2))
    marks, grain = hills(104, 38), hills(108, 90)
    clay.press((-.34, .0, -.32), (.34, .78, .29), lambda u, y, v: .0011 * marks(u, y, v) + .0008 * grain(u, y, v))
    return [(clay, 15500), _bowed_head(), _bowl(), *hands]
