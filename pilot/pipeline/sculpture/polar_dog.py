"""The polar dog beside Oscar Wisting: a ruff of tufts around the face, long locks on the chest, and a broad harness."""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _body(f):
    """The sitting body, the legs and the tail. It slopes backwards from the chest to the seat."""
    f.loft([(.0, 0, -.27, .13, .13), (.12, 0, -.24, .15, .16), (.28, 0, -.13, .137, .16), (.42, 0, -.03, .125, .12),
            (.53, 0, .0, .1, .1)], .03)
    f.ball((0, .39, .035), (.125, .15, .1), .05)
    f.ball((0, .55, .02), (.1, .085, .1), .05)
    f.tube([(.05, .03, -.36, .05), (.18, .05, -.36, .055), (.2, .12, -.22, .04)], .03)
    for e in (-1, 1):
        f.ball((e * .105, .11, -.17), (.07, .12, .16), .04)
        f.tube([(e * .115, .04, -.12, .045), (e * .12, .03, .02, .04)], .03)
        f.tube([(e * .07, .36, .05, .062), (e * .064, .2, .075, .047), (e * .06, .06, .085, .035)], .035)
        f.ball((e * .06, .03, .115), (.042, .032, .06), .015)
        for k in (-1, 0, 1):
            f.ball((e * .06 + k * .022, .022, .166), (.013, .021, .024), .006)
            f.tube([(e * .06 + k * .012, .042, .16, .003), (e * .06 + k * .012, .012, .187, .003)], .005, carve=True)


def _locks(fur, at):
    """Long locks on the chest and the shoulders, and short curls down the legs."""
    dice = np.random.default_rng(7)
    grain, curls = hills(3, 11), hills(5, 30)
    fur.press(at + (-.3, .08, -.5), at + (.3, .62, .3), lambda u, y, v:
              .008 * np.abs(grain(u * 1.5, y * .45, v * 1.5)) + .004 * curls(u * 1.6, y * .5, v * 1.6))
    u0, y0, v0 = at
    for e in (-1, 1):
        for row in range(9):
            for k in range(6):
                u, y = .125 - k * .019 + dice.uniform(-.005, .005), .475 - row * .027 + dice.uniform(-.008, .008)
                drop, bend = dice.uniform(.035, .055), .008 + .022 * row / 8
                fur.ridge([(u0 + e * u, y0 + y), (u0 + e * (u - bend * .3), y0 + y - drop * .6),
                           (u0 + e * (u - bend), y0 + y - drop)], .0055, dice.uniform(.005, .009), v0 - .03)
        for y in np.arange(.08, .26, .016):
            u = .06 + dice.uniform(-.022, .022)
            curl = [(u0 + e * (u + .014), y0 + y + .012), (u0 + e * u, y0 + y), (u0 + e * (u - .012), y0 + y + .003)]
            fur.ridge(curl, .0045, .005, v0)
        side = "left" if e > 0 else "right"
        for _ in range(60):
            v, y = dice.uniform(-.34, .06), dice.uniform(.05, .46)
            if v < -.12 - .4 * (.46 - y):
                continue
            fur.ridge([(v0 + v, y0 + y), (v0 + v - .012, y0 + y - .025), (v0 + v - .034, y0 + y - .045)],
                      .006, dice.uniform(.005, .009), u0 + e * .03, side)


def _face(h):
    """The head: broad between the ears, with a short muzzle that is lifted."""
    h.ball((0, .08, -.05), (.44, .37, .42), .08)
    h.ball((0, -.03, .1), (.43, .31, .34), .1)
    h.tube([(0, .03, .28, .2), (0, -.02, .5, .165), (0, -.035, .62, .135)], .07)
    h.tube([(0, -.19, .28, .15), (0, -.18, .53, .1)], .05)
    h.ball((0, .045, .72), (.08, .06, .05), .015)
    for e in (-1, 1):
        # the lips, the nostrils, the eyes under their brows, and the ears
        h.ball((e * .085, -.09, .57), (.095, .075, .1), .03)
        h.tube([(0, -.115, .73, .02), (e * .1, -.165, .62, .022), (e * .2, -.19, .4, .02)], .012, carve=True)
        h.ball((e * .04, .035, .768), (.018, .014, .02), .005, carve=True)
        h.ball((e * .175, .14, .37), (.08, .05, .07), .03, carve=True)
        h.ball((e * .17, .13, .335), (.055, .036, .045), .006)
        h.tube([(e * .06, .2, .38, .035), (e * .17, .225, .355, .04), (e * .28, .17, .25, .03)], .02)
        h.tube([(e * .02, .3, .3, .02), (e * .03, .16, .44, .015)], .02, carve=True)
        h.loft([(.22, e * .29, -.03, .16, .1), (.42, e * .35, -.03, .115, .07), (.62, e * .4, -.02, .025, .02)], .04)
        h.ball((e * .345, .4, .06), (.075, .16, .06), .02, carve=True)


def _ruff(h):
    """Tufts of long hair that stand out around the face, from below the ears to the chin."""
    dice = np.random.default_rng(12)
    layers = ((.3, .58, -.2), (.3, .55, -.08), (.28, .5, .04), (.26, .44, .14))
    for layer, (inner, outer, back) in enumerate(layers):
        for angle in np.radians(np.arange(-196 + 4 * layer, 18, 8)):
            a, long = angle + dice.uniform(-.05, .05), outer * dice.uniform(.94, 1.06)
            c, s = np.cos(a), np.sin(a)
            # each tuft is broad, and hangs a little
            long *= 1 + .12 * max(0, -s)
            h.tube([(c * inner, s * inner - .03, back + .1, .055),
                    (c * (inner + long) / 2, s * (inner + long) / 2 - .05, back + .07, .047),
                    (c * long, s * long - .1, back + .0, .02)], .006)


def _throat(h):
    """Locks that hang like rays from the cheeks and the chin down over the throat, in two layers."""
    dice = np.random.default_rng(14)
    u0, y0, v0 = h.at
    for start, end, turn in ((.26, .44, 0), (.4, .62, 4)):
        for angle in np.radians(np.arange(-172 + turn, -6, 8)):
            c, s = np.cos(angle), np.sin(angle)
            long = end * dice.uniform(.92, 1.08)
            line = [(u0 + c * r * h.size, y0 + (s * r - .1 - (r - start) * .25) * h.size)
                    for r in (start, (start + long) / 2, long)]
            h.clay.ridge(line, .0052, .0095, v0 + .01)


def polar_dog(at):
    """The dog, on the slab at ``at``, as a piece of its own."""
    at = np.array(at, float)
    fur = Clay(tuple(at + (-.19, -.02, -.46)), tuple(at + (.28, .86, .28)), .0034)
    f = Part(fur, at)
    _body(f)
    _locks(fur, at)
    h = Part(fur, at + (0, .64, .04), turned(5, 4, 0), .215)
    _ruff(h)
    _face(h)
    _throat(h)
    # the harness: a broad band around the neck, and a strap from it down the chest
    f.loft([(.45, 0, .008, .13, .127), (.468, 0, .008, .143, .138), (.492, 0, .006, .138, .134),
            (.51, 0, .006, .12, .118)], .003)
    u, y, v = at
    fur.panel([(u + a, y + b) for a, b in ((-.05, .497), (.05, .497), (.034, .462), (.014, .425), (.014, .19),
                                           (-.014, .19), (-.014, .425), (-.034, .462))], .02, v - .02, .003)
    fur.ridge([(u - .014, y + .385), (u + .014, y + .385)], .004, .005, v, steps=1)
    return fur, 9500
