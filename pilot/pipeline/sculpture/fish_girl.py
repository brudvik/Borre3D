"""The girl with the fish by Arne Durban (1958), after the photo from behind in «Skulptur i Horten» by Svein Bjørkås
(1978).

She stands with her feet apart and holds the fish up in her left hand, so that water can run from its mouth. The
figure is simplified, and has got a plain frock. What is in front is assumed.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, child_face, fine_hand

HEAD, TALL = np.array((-.03, .772, .01)), .195  # the middle between her ears, and the height of the head
FIST = np.array((.082, .892, .07))  # the middle of her left hand, around the fish


def _fish():
    """A slim fish that she grips just in front of the tail. The mouth is open and points out over the pond."""
    along = np.array((-.62, .16, .77))
    along /= np.linalg.norm(along)
    side = np.cross(along, (0, 1., 0))
    side /= np.linalg.norm(side)
    turn = np.column_stack([side, along, np.cross(side, along)])
    size = .27
    at = FIST + along * .088
    clay = Clay(at - .23, at + .23, .0026)
    f = Part(clay, at, turn, size)
    f.tube([(0, -.43, 0, .046), (0, -.28, 0, .058), (0, -.06, 0, .11), (0, .2, 0, .13), (0, .36, 0, .1),
            (0, .45, 0, .066)], .03)
    f.tube([(0, .4, -.07, .03), (0, .5, -.045, .028)], .02)
    f.tube([(0, .38, .05, .035), (0, .49, .05, .03)], .02)
    f.ball((0, .52, .003), (.04, .07, .034), .008, carve=True)
    for e in (-1, 1):
        f.ball((0, -.53, e * .085), (.026, .11, .06), .02, turned(e * -32, 0, 0))
        f.ball((e * .092, .33, -.035), (.022, .026, .026), .006)
        f.tube([(e * .1, .2, -.1, .009), (e * .134, .225, .0, .009), (e * .1, .2, .1, .009)], .008, carve=True)
        f.ball((e * .125, .1, .04), (.02, .08, .035), .015, turned(20, 0, e * 14))
    f.ball((0, .03, -.15), (.018, .17, .05), .02)
    scales = lambda u, y, v: .0006 * np.sin(330 * u) * np.sin(330 * y) * np.sin(330 * v)
    clay.press(at - .2, at + .2, scales)
    return clay, 3200


def _round_head():
    """A small child's head with thick, straight hair, cut off straight all round below the ears."""
    clay = Clay(HEAD - .15, HEAD + .15, .0022)
    clay.tube([(-.012, .64, -.008, .037), (-.024, .72, .0, .037)], .015)
    h = Part(clay, HEAD, turned(-4, 10, -3), TALL)
    child_face(h)
    hair = clay.like()
    c = Part(hair, HEAD, h.turn, TALL)
    c.ball((0, .1, -.05), (.46, .45, .49), .02)
    c.ball((0, -.17, -.09), (.455, .4, .42), .1)
    c.ball((0, -.16, .47), (.33, .32, .36), .04, carve=True)
    c.ball((0, -.7, .05), (.75, .27, .75), .015, carve=True)

    def strands(u, y, v):
        """Locks that run from the crown and down to the edge."""
        p = [(a - b) / TALL for a, b in zip((u, y, v), HEAD)]
        q = [sum(h.turn[j, i] * p[j] for j in range(3)) for i in range(3)]
        around = np.arctan2(q[0], q[2] + .1)
        waves = .7 * np.sin(27 * around + 3 * np.sin(4 * q[1])) + .4 * np.sin(47 * around + 2 * q[1])
        return .0016 * waves * np.clip(np.hypot(q[0], q[2] + .1) * 5 - .5, 0, 1)

    hair.press(HEAD - .145, HEAD + .145, strands)
    clay.add(hair, .004)
    return clay, 6000


def _band(clay, at, turn, wide, deep, thick):
    """The hem of an armhole or a neck."""
    r = Part(clay, at, turn)
    around = np.linspace(0, 2 * np.pi, 17)
    r.tube([(wide * np.sin(a), 0, deep * np.cos(a), thick) for a in around], .004, steps=3)


def _frock(clay):
    """A plain summer frock without sleeves, a little wider at the hem."""
    d = clay.like()
    ripples = hills(65, 5)

    def folds(around, y):
        """Deeper towards the hem."""
        deep = np.clip((.55 - y) / .22, 0, 1)
        return .0055 * deep * np.sin(8 * around + 1.2 * np.sin(2 * around) + 2 * ripples(np.sin(around), y, 0))

    d.loft([(.325, 0, .0, .124, .116), (.42, 0, .003, .108, .101), (.52, 0, .003, .095, .087),
            (.6, 0, -.004, .093, .077), (.645, 0, -.008, .074, .058), (.662, -.004, -.008, .05, .046)], .02, 2.2, folds)
    d.loft([(.29, 0, .0, .108, .1), (.345, 0, .0, .106, .098), (.37, 0, .0, .08, .07)], .006, 2.2, carve=True)
    _band(d, (-.006, .662, -.006), turned(8, 0, 4), .05, .046, .0065)
    d.ridge([(0, .64), (.002, .56), (0, .47)], .004, .003, -.1, 'back')
    clay.add(d, .003)


def fish_girl():
    """The girl and the fish. The slab under her is of stone, and is not in here."""
    clay = Clay((-.22, -.004, -.18), (.22, .93, .2), .0042)
    clay.ball((0, .4, -.005), (.085, .08, .072), .03)
    for e, foot, back in ((1, .082, .02), (-1, -.074, -.018)):
        hip = e * .047
        clay.tube([(hip, .37, 0, .055), (hip * .5 + foot * .5, .27, .006 + back * .4, .049),
                   (foot, .19, .006 + back, .037), (foot, .125, -.004 + back, .037),
                   (foot, .05, -.004 + back, .026)], .012)
        clay.ball((foot, .026, -.018 + back), (.026, .027, .028), .015)
        clay.tube([(foot, .03, .0 + back, .025), (foot + e * .006, .022, .045 + back, .024),
                   (foot + e * .01, .015, .078 + back, .019)], .015)
        clay.ball((foot + e * .012, .012, .068 + back), (.03, .013, .022), .01)
        for k in range(5):
            size = .0125 if k == 0 else .0098 - .0005 * k
            spot = (foot + e * (-.01 + k * .0112 + .002 * (k > 0)), .0105, .092 - .005 * k + back)
            clay.ball(spot, (size, size, size * 1.35), .003)
    # her left arm goes up and a little forward, and the right one hangs down
    clay.tube([(.07, .628, -.006, .037), (.108, .67, .014, .034), (.136, .752, .046, .028)], .015)
    clay.tube([(.136, .752, .046, .028), (.122, .8, .064, .027), (.094, .85, .08, .019)], .01)
    clay.tube([(-.07, .628, -.008, .037), (-.108, .59, -.01, .032), (-.138, .48, -.008, .026)], .015)
    clay.tube([(-.138, .48, -.008, .026), (-.147, .43, .006, .026), (-.146, .36, .024, .018)], .01)
    _frock(clay)
    marks = hills(61, 40)
    clay.press((-.22, .03, -.18), (.22, .9, .2), lambda u, y, v: .0009 * marks(u, y, v))
    # the fist around the fish: the fingers are closed across it
    up = np.array((-.08, 1., .05))
    up /= np.linalg.norm(up)
    back = np.array((.77, 0, .62))
    back -= (back @ up) * up
    back /= np.linalg.norm(back)
    raised = np.column_stack([back, -up, np.cross(back, -up)])
    left = fine_hand((.098, .852, .08), raised, .092, 1900, bend=.72, side=1, spread=.1)
    right = fine_hand((-.146, .362, .024), turned(-10, 10, 0), .088, 1700, bend=.85, side=-1, spread=.05)
    return [(clay, 11000), _round_head(), _fish(), left, right]
