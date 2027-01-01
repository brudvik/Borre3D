"""What is carved on Lykkebrønnen at Apenes: the masks, the vines and the garlands. The child is in lamb_child.py.

Shaped after the photo in «Skulptur i Horten» and a colour photograph by Jan Ingar Hansen in Hortenleksikon.
"""
import numpy as np

from .clay import FAR, Clay, hills, turned

BACK = -.012  # how far behind the wall the reliefs go


def _relief(half, low, high, deep, cell=.0026):
    """Clay for a relief that comes out of a wall at v = 0."""
    return Clay((-half, low, BACK), (half, high, deep), cell)


def _cut_flat(clay):
    """Nothing is behind the wall."""
    clay.field[..., clay.axes[2] < BACK + .004] = FAR


def _grapes(f, at, wide, long_, size, rng):
    """A bunch that narrows downwards. ``at`` is its stalk."""
    rows = int(long_ / (size * 1.45))
    for row in range(rows):
        share = row / max(rows - 1, 1)
        half = wide * (.55 + .9 * share if share < .35 else .87 * (1 - (share - .35) / .65) + .12)
        count = max(1, int(round(2 * half / (size * 1.7))))
        for i in range(count):
            u = (i - (count - 1) / 2) * size * 1.75 + rng.uniform(-.15, .15) * size
            out = size * (.5 + .9 * np.sqrt(max(0, 1 - (u / (half + size)) ** 2)))
            f.ball((at[0] + u, at[1] - size - row * size * 1.45, out), size, .0015)


def _leaf(f, at, angle, size):
    """A vine leaf with five points and a rib in each, on a short stalk."""
    f.ball((*at, .003), (size * .5, size * .5, size * .22), .004)
    back = np.radians(angle)
    f.tube([(*at, .003, size * .1), (at[0] - np.sin(back) * size * .8, at[1] + np.cos(back) * size * .8, .003,
                                     size * .07)], .003)
    for turn, long_ in ((0, 1), (48, .8), (-48, .8), (100, .55), (-100, .55)):
        a = np.radians(angle + turn)
        tip = np.array([np.sin(a), -np.cos(a)]) * size * long_
        f.tube([(*at, .003, size * .3), (at[0] + tip[0] * .55, at[1] + tip[1] * .55, .006, size * .3),
                (at[0] + tip[0], at[1] + tip[1], .003, size * .06)], .004)
        f.tube([(*at, size * .3 + .002, .0014), (at[0] + tip[0] * .8, at[1] + tip[1] * .8, size * .28 + .003, .001)],
               .002, carve=True)


def theatre_mask():
    """A grinning mask, .24 metres high. The water runs out of its wide mouth."""
    f = Clay((-.125, -.135, BACK), (.125, .14, .125), .0026)
    f.ball((0, .015, .012), (.078, .092, .068), .01)
    f.ball((0, -.055, .02), (.062, .07, .055), .03)
    for e in (-1, 1):
        # knitted brows, narrow eyes, and cheeks that are pushed up by the grin
        f.tube([(e * .008, .036, .078, .009), (e * .032, .052, .072, .0115), (e * .06, .041, .048, .008)], .008)
        f.ball((e * .032, .026, .079), (.02, .0115, .016), .006, carve=True)
        f.ball((e * .032, .024, .063), (.016, .01, .012), .002)
        f.tube([(e * .014, .017, .075, .003), (e * .033, .013, .074, .004), (e * .05, .021, .062, .003)], .003)
        f.ball((e * .042, -.012, .06), (.024, .02, .019), .012)
        f.ball((e * .013, -.006, .088), (.0095, .008, .009), .004)
        f.tube([(e * .018, .004, .084, .003), (e * .04, -.022, .076, .0035), (e * .053, -.05, .056, .003)], .006,
               carve=True)
        f.tube([(e * .09, .03, .01, .013), (e * .097, .005, .012, .015), (e * .088, -.025, .01, .01)], .004)
    f.tube([(0, .042, .074, .008), (0, .015, .086, .009), (0, -.004, .092, .0125)], .008)
    f.ball((0, .044, .088), (.004, .014, .006), .004, carve=True)
    # the lower lip is a spout that reaches out and down
    f.loft([(-.128, 0, .03, .022, .026), (-.112, 0, .032, .04, .044), (-.075, 0, .032, .05, .052),
            (-.036, 0, .03, .055, .046)], .008)
    f.ball((0, -.066, .074), (.041, .041, .05), .006, carve=True)
    f.ball((0, -.034, .07), (.05, .016, .05), .006, carve=True)
    f.tube([(-.05, -.02, .06, .005), (-.024, -.027, .081, .006), (0, -.023, .088, .006), (.024, -.027, .081, .006),
            (.05, -.02, .06, .005)], .004)
    # the locks, with two that stand up over the forehead
    for e in (-1, 1):
        for u, y, turn, size in ((.022, .098, 30, 1.15), (.05, .088, 60, 1), (.074, .066, 95, 1), (.086, .04, 120, .9),
                                 (.088, -.04, 160, .8)):
            a = np.radians(turn)
            f.tube([(e * u, y, .03, .014 * size),
                    (e * (u + .017 * np.sin(a)), y + .017 * np.cos(a), .04, .0125 * size),
                    (e * (u + .026 * np.sin(a + .9)), y + .026 * np.cos(a + .9), .034, .009 * size)], .003)
        f.tube([(e * .008, .1, .045, .012), (e * .012, .122, .05, .0105), (e * .03, .132, .046, .007)], .003)
        f.ball((e * .03, .083, .058), (.022, .014, .014), .006)
    # a thick mane on both sides, in waves that go down beside the cheeks
    for e in (-1, 1):
        f.tube([(e * .07, .075, .0, .024), (e * .082, .02, .0, .025), (e * .078, -.04, .0, .022),
                (e * .066, -.075, .0, .012)], .01)
        for k, (top, out) in enumerate(((.085, .06), (.06, .074), (.02, .083))):
            f.tube([(e * (out - .012), top, .02, .012), (e * (out + .014), top - .03, .03, .015),
                    (e * (out + .002), top - .062, .03, .014), (e * (out + .012), top - .092, .022, .012),
                    (e * (out - .002), top - .115, .012, .007)], .004)
    marks = hills(81, 90)
    f.press((-.125, -.135, .0), (.125, .14, .125), lambda u, y, v: .0009 * marks(u, y, v))
    _cut_flat(f)
    return [(f, 5200)]


def vine_panel():
    """The vine on one side of the pillar, .15 by .64 metres. Its middle is at y = 0."""
    rng = np.random.default_rng(1919)
    f = _relief(.078, -.325, .325, .04)
    stem = [(-.03, -.3), (.03, -.24), (.045, -.17), (.0, -.12), (-.045, -.05), (-.02, .02), (.035, .07), (.03, .14),
            (-.025, .19), (-.03, .26), (.01, .3)]
    f.tube([(u, y, .004, .0075) for u, y in stem], .003)
    for points in ([(.045, -.17), (.06, -.11), (.03, -.075)], [(-.045, -.05), (-.055, -.11), (-.01, -.14)],
                   [(.03, .14), (.062, .18), (.05, .22)], [(.03, -.24), (.055, -.27), (.05, -.305)]):
        f.tube([(u, y, .004, .005 - .001 * i) for i, (u, y) in enumerate(points)], .003)
    _grapes(f, (-.025, .3), .026, .1, .0085, rng)
    _grapes(f, (.03, .085), .028, .13, .0088, rng)
    _grapes(f, (-.035, -.19), .026, .11, .0085, rng)
    for at, angle, size in (((.036, .262), 30, .05), ((-.036, .14), -40, .048), ((.044, .12), 120, .036),
                            ((-.04, .06), -20, .05), ((.004, -.1), 10, .05), ((-.048, -.02), -70, .036),
                            ((.04, -.2), 60, .046), ((.034, -.275), 40, .044), ((-.048, .185), -110, .034),
                            ((-.04, -.15), -60, .042), ((.0, .02), 30, .034)):
        _leaf(f, at, angle, size)
    _cut_flat(f)
    return [(f, 8500)]


def well_garland():
    """A side of the basin, .62 by .32 metres: a garland of fruit between two shields, with ribbons and grapes."""
    rng = np.random.default_rng(1770)
    f = _relief(.315, -.165, .165, .05, .0033)
    for e in (-1, 1):
        middle = np.array((e * .215, .065))
        f.ball((*middle, .004), (.036, .036, .026), .002)
        for k in range(11):
            a = k * 2 * np.pi / 11
            f.ball((middle[0] + .056 * np.sin(a), middle[1] + .056 * np.cos(a), .006), (.0165, .0165, .015), .003)
        _grapes(f, (e * .275, .0), .03, .145, .0105, rng)
        for at, angle, size in (((e * .2, -.03), e * 15, .058), ((e * .165, -.09), e * -25, .058),
                                ((e * .225, -.11), e * 40, .05), ((e * .288, .12), e * 130, .036),
                                ((e * .1, -.125), e * 20, .05), ((e * .155, .02), e * 60, .036)):
            _leaf(f, at, angle, size)
        # ribbons that wave in from the shields
        f.tube([(e * .15, .13, .006, .008), (e * .11, .108, .012, .011), (e * .07, .13, .008, .009),
                (e * .03, .105, .012, .01), (0, .12, .008, .008)], .003)
        f.tube([(e * .13, .085, .005, .007), (e * .09, .07, .011, .009), (e * .05, .083, .007, .007),
                (e * .02, .066, .01, .007)], .003)
    # the garland is thickest in the middle, and full of round fruit and leaves
    line = [(u, .03 - .12 * (1 - (u / .165) ** 2), .004, .016 + .02 * (1 - (u / .165) ** 2))
            for u in np.linspace(-.165, .165, 9)]
    f.tube(line, .004)
    # small flowers over it, under the ribbons
    for u, y in ((-.045, .02), (.0, .035), (.045, .02), (-.09, .045), (.09, .045), (.02, -.012), (-.022, -.01)):
        f.ball((u, y, .002), (.012, .012, .012), .003)
        for k in range(5):
            f.ball((u + .013 * np.sin(k * 1.257), y + .013 * np.cos(k * 1.257), .001), (.0095, .0095, .009), .002)
    for u in np.linspace(-.16, .16, 27):
        deep = 1 - (u / .165) ** 2
        for _ in range(3):
            y = .03 - .12 * deep + rng.uniform(-1, 1) * (.012 + .02 * deep)
            f.ball((u + rng.uniform(-.004, .004), y, .014 + .018 * deep), rng.uniform(.008, .0135), .0015)
    for u, angle in ((-.1, -50), (-.045, -15), (.03, 12), (.09, 45)):
        _leaf(f, (u, -.112 + 4 * u * u), angle, .046)
    _cut_flat(f)
    return [(f, 11000)]
