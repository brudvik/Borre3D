"""The drinking boy by Per Palle Storm (1958), after the photo in Gjengangeren on 18 December 1958, seen from the front.

He squats with his knees wide apart, bends his head over a wide bowl, and holds it from below with both hands.
The figure is simplified, and has got a plain shirt and shorts.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, fine_hand, head

HEAD, TALL = np.array((0, .727, .045)), .215  # the middle between his ears, and the height of the head
KNEE = (.245, .425, .19)


def _bowed_head():
    """A head that is bent down into the bowl, with short hair that is combed forward from the crown."""
    clay = Clay(HEAD - .155, HEAD + .155, .0023)
    clay.tube([(0, .57, -.04, .05), (0, .66, .0, .046), (0, .71, .03, .045)], .015)
    h = head(clay, HEAD, TALL, turned(44, 0, 4), .98)
    hair = clay.like()
    c = Part(hair, HEAD, h.turn, TALL)
    c.ball((0, .16, -.07), (.365, .385, .43), .02)
    c.ball((0, -.05, -.17), (.34, .3, .31), .08)
    c.ball((0, -.13, .42), (.3, .3, .36), .04, carve=True)
    for e in (-1, 1):
        c.ball((e * .36, -.1, .03), (.09, .16, .11), .03, carve=True)
    c.ball((0, -.5, -.05), (.6, .24, .6), .03, carve=True)

    def strands(u, y, v):
        """Locks that run out from the crown."""
        p = [(a - b) / TALL for a, b in zip((u, y, v), HEAD)]
        q = [sum(h.turn[j, i] * p[j] for j in range(3)) for i in range(3)]
        around, out = np.arctan2(q[0], q[2] + .2), np.hypot(q[0], q[2] + .2)
        waves = np.sin(23 * around + 4 * np.sin(7 * out)) + .6 * np.sin(41 * around - 5 * out)
        return .0014 * waves * np.clip(out * 5 - .4, 0, 1)

    hair.press(HEAD - .15, HEAD + .15, strands)
    clay.add(hair, .004)
    return clay, 6500


def _bowl():
    """A wide, round bowl with a thin rim and a low foot, leaning a little towards his mouth."""
    at = np.array((.022, .603, .187))
    clay = Clay(at - (.17, .1, .17), at + (.17, .1, .17), .0024)
    b = Part(clay, at, turned(-9, 0, -4))
    b.loft([(-.068, 0, 0, .05, .05), (-.056, 0, 0, .062, .062), (-.04, 0, 0, .098, .098), (-.01, 0, 0, .131, .131),
            (.03, 0, 0, .146, .146), (.042, 0, 0, .149, .149)], .004)
    b.loft([(-.04, 0, 0, .05, .05), (-.028, 0, 0, .09, .09), (0, 0, 0, .125, .125), (.03, 0, 0, .138, .138),
            (.06, 0, 0, .143, .143)], .004, carve=True)
    b.loft([(-.08, 0, 0, .05, .05), (-.06, 0, 0, .046, .046)], .006)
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


def _shirt(clay):
    """The curved back in a loose shirt with short sleeves."""
    s = clay.like()
    s.tube([(0, .24, -.13, .115), (0, .36, -.155, .125), (0, .48, -.12, .127), (0, .58, -.05, .1)], .03)
    for e in (-1, 1):
        s.ball((e * .075, .5, -.1), (.1, .14, .09), .05)
        s.tube([(e * .1, .585, -.03, .072), (e * .165, .59, .015, .066), (e * .195, .578, .05, .062)], .03)
        # the sleeve ends straight, above the elbow
        s.ball((e * .238, .557, .112), (.075, .075, .036), .004, turned(12, e * 40, 0), carve=True)
    s.tube([(0, .6, -.05, .066), (0, .632, -.022, .058)], .02)
    creases = hills(101, 6)

    def folds(u, y, v):
        """Creases that run round the back, deepest where he bends."""
        way = 52 * y + 150 * u * u + 2.6 * creases(u, y, v)
        return .0034 * np.sin(way) * np.clip(.3 + 4 * np.abs(y - .47), .3, 1)

    s.press((-.3, .15, -.32), (.3, .68, .12), folds)
    for e in (-1, 1):
        _band(s, (e * .206, .572, .066), (e * .6, -.22, .75), .063, .009)
    _band(s, (0, .648, -.024), (0, .8, .6), .06, .014, .056, .006)
    # it hangs over the shorts, with a hem, and is buttoned in front
    _band(s, (0, .262, -.128), (0, 1, -.12), .137, .009, .128, .012)
    s.ridge([(0, .57), (.004, .45), (0, .33)], .004, .004, -.05)
    s.ridge([(-.15, .545), (0, .535), (.15, .545)], .0045, .0045, -.1, 'back')
    s.ridge([(.006, .53), (0, .42), (.004, .3)], .006, .005, -.12, 'back')
    clay.add(s, .002)


def _shorts(clay):
    """Wide shorts that end just behind the knees."""
    s = clay.like()
    s.ball((0, .19, -.12), (.17, .11, .13), .03)
    ku, ky, kv = KNEE
    for e in (-1, 1):
        s.tube([(e * .075, .2, -.12, .1), (e * .14, .27, .0, .094), (e * ku * .8, ky * .82, kv * .42, .088)], .03)
    creases = hills(102, 7)
    s.press((-.36, .06, -.3), (.36, .5, .25),
            lambda u, y, v: .0034 * np.sin(70 * (v + .5 * y) + 5 * creases(u, y, v)))
    for e in (-1, 1):
        # wide legs that are cut off straight, some way behind the knee
        along = np.array((e * ku * .55, ky * .42, kv * 1.1))
        along /= np.linalg.norm(along)
        end = np.array((e * ku * .8, ky * .82, kv * .42)) + along * .03
        side = np.cross(along, (0, 1., 0))
        side /= np.linalg.norm(side)
        s.box(end + along * .1, (.12, .12, .1), .002, .003, np.column_stack([side, np.cross(along, side), along]),
              carve=True)
        _band(s, end - along * .008, along, .084, .0065)
    clay.add(s, .002)


def _leg(clay, e):
    """One bare leg from the knee down, with a foot that grips the plate."""
    ku, ky, kv = KNEE
    clay.tube([(e * .15, .29, .02, .072), (e * ku * .86, ky * .87, kv * .66, .062), (e * ku, ky, kv, .05)], .015)
    clay.ball((e * ku * 1.01, ky + .012, kv + .012), (.045, .046, .044), .03)
    clay.tube([(e * ku, ky - .01, kv + .002, .047), (e * .222, .32, .135, .049), (e * .182, .2, .085, .041),
               (e * .148, .1, .045, .029), (e * .142, .07, .035, .03)], .015)
    clay.ball((e * .205, .29, .085), (.046, .085, .05), .04)
    for side in (-1, 1):
        clay.ball((e * .143 + side * .026, .085, .035), (.012, .015, .014), .012)
    clay.tube([(e * .14, .052, .0, .031), (e * .148, .055, .07, .032), (e * .16, .043, .135, .029),
               (e * .165, .036, .17, .026)], .02)
    for k in range(5):
        out = e * (.134 + k * .0195 + .004 * (k > 0))
        size = .0155 if k == 0 else .0118 - .0007 * k
        reach = .232 - .008 * k
        clay.tube([(out, .036, .165, size), (out, .042, reach - .018, size), (out, .031, reach, size)], .004)


def drinking_boy():
    """The boy, the bowl and the thin plate with a low mound that he squats over."""
    clay = Clay((-.35, -.01, -.33), (.35, .72, .33), .0044)
    clay.loft([(0, 0, -.02, .235, .255), (.016, 0, -.02, .232, .252), (.024, 0, -.02, .222, .242)], .004, 3)
    clay.ball((.01, .014, .01), (.14, .066, .17), .04)
    ground = hills(103, 13)
    clay.press((-.25, .012, -.29), (.25, .11, .25), lambda u, y, v: .005 * ground(u, y, v))
    for e in (-1, 1):
        _leg(clay, e)
    _shorts(clay)
    _shirt(clay)
    hands = []
    for e in (-1, 1):
        # the elbows are just above the knees, and the arms go in under the bowl
        elbow = np.array((e * .268, .55, .14))
        wrist = np.array((-.092, .524, .25) if e < 0 else (.142, .546, .2))
        clay.tube([(e * .15, .59, .0, .046), (e * .215, .565, .085, .041), (*elbow, .034)], .012)
        clay.ball(elbow + (e * .008, -.004, .004), (.03, .03, .032), .02)
        clay.tube([(*elbow, .034), (*(elbow * .6 + wrist * .4), .035), (*wrist, .023)], .012)
        hands.append(fine_hand(wrist, _towards(e), .155, 1900, bend=.05 if e < 0 else .2, side=e, spread=.25))
    marks = hills(104, 38)
    clay.press((-.34, .03, -.32), (.34, .7, .32), lambda u, y, v: .0009 * marks(u, y, v))
    return [(clay, 15000), _bowed_head(), _bowl(), *hands]


def _towards(e):
    """How a hand is turned that lies under the bowl with its palm up and its fingers inwards."""
    along = np.array((.96, .1, .02) if e < 0 else (-.86, .02, -.1))
    along /= np.linalg.norm(along)
    up = np.array((0, 1., 0)) - along[1] * along
    up /= np.linalg.norm(up)
    # the back of the hand looks down, and the fingers are along minus y of the part
    u, y = -e * up, -along
    return np.column_stack([u, y, np.cross(u, y)])
