"""The sitting lion by the front door of Semb, after photographs from the time of Sam Eyde in the National Library.

The mouth is open, the mane hangs like a collar over the chest, and the tail lies around the right hind foot.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part

SLAB = .14  # the top of the slab that he sits on
MANY = 26  # locks around the face


def _body(f):
    """The back, the haunches, the straight front legs, the paws and the tail."""
    f.loft([(-.01, 0, -.21, .12, .12), (.12, 0, -.19, .15, .17), (.27, 0, -.13, .145, .17), (.42, 0, -.05, .14, .14),
            (.55, 0, .0, .13, .12)], .03)
    f.ball((0, .4, .06), (.12, .16, .11), .05)
    for e in (-1, 1):
        # the haunch with the knee, and the long hind foot
        f.ball((e * .125, .14, -.12), (.075, .135, .165), .03)
        f.ball((e * .15, .185, -.02), (.05, .07, .07), .04)
        f.tube([(e * .15, .035, -.16, .038), (e * .16, .03, .05, .036)], .02)
        f.ball((e * .163, .028, .075), (.045, .034, .055), .012)
        # the front leg: a strong shoulder, a wrist, and a broad paw
        f.tube([(e * .082, .44, .03, .075), (e * .072, .3, .08, .062), (e * .066, .18, .1, .052),
                (e * .063, .07, .115, .047), (e * .063, .035, .13, .047)], .025)
        f.tube([(e * .07, .33, .145, .012), (e * .07, .1, .165, .01)], .02)
        f.ball((e * .068, .03, .175), (.058, .036, .06), .012)
        for u, v in ((e * .163, .115), (e * .068, .215)):
            for k in (-1.5, -.5, .5, 1.5):
                f.ball((u + k * .026, .024, v), (.0155, .024, .028), .005)
            for k in (-1, 0, 1):
                f.tube([(u + k * .026, .05, v - .005, .0025), (u + k * .026, .01, v + .026, .0035)], .004, carve=True)
        # the ribs, and the crease between the haunch and the belly
        for k in range(4):
            f.tube([(e * .16, .4 - k * .03, -.06 - k * .025, .006), (e * .165, .33 - k * .03, -.03 - k * .025, .006)],
                   .02, carve=True)
    f.tube([(-.05, .03, -.34, .022), (-.17, .03, -.33, .021), (-.235, .03, -.2, .02), (-.24, .035, -.05, .02),
            (-.215, .06, .06, .021), (-.17, .075, .1, .028)], .008)
    f.ball((-.15, .075, .115), (.045, .032, .032), .012)


def _locks(h, u, y, v):
    """How far the locks stand out: layers of them flow backwards from the face, and those on the sides hang."""
    x, up, out = (np.asarray(p) - at for p, at in zip((u, y, v), h.at))
    x, up, out = x / h.size, up / h.size + .12, out / h.size + .1
    away = np.sqrt(x * x + up * up + out * out) + 1e-6
    back = np.arccos(np.clip(out / away, -1, 1))
    around = np.arctan2(x, -up)
    bent = around + .16 * np.sin(back * 5 + 2 * np.cos(around)) - .25 * np.sin(around) * back
    share = bent * MANY / (2 * np.pi)
    lock = np.floor(share)
    across = 2 * (share - lock) - 1
    layer = back / .4 + .5 * np.mod(lock, 2) + .22 * np.sin(lock * 12.9)
    along = layer - np.floor(layer)
    # thick towards the tip, which lies on top of the next lock
    tip = np.clip((1 - along) / .16, 0, 1)
    swell = np.sqrt(np.clip(1 - across ** 2 * (.55 + .45 * along), 0, 1))
    hair = .16 * np.cos(across * 8 + 1.5 * np.sin(along * 4 + lock))
    return h.size * .085 * ((.25 + .75 * along) * tip * swell + hair * tip) * np.clip((back - .55) / .3, 0, 1)


def _mane(h):
    """The mane: one great mass around the head that ends in an edge of tufts over the chest, with locks cut in it."""
    dice = np.random.default_rng(5)
    mass = h.clay.like()
    m = Part(mass, h.at, h.turn, h.size)
    m.ball((0, .04, -.14), (.54, .54, .44), .1)
    m.ball((0, -.3, -.1), (.56, .45, .43), .12)
    m.ball((0, -.58, .1), (.43, .25, .43), .08)
    m.ball((0, -.5, -.42), (.36, .5, .24), .12)
    for k in range(17):
        a = np.pi * (k - 8) / 11
        c, s = np.cos(a), np.sin(a)
        low = -.72 - .13 * max(0, c) + dice.uniform(-.03, .03)
        out = .06 + c * (.46 if c > 0 else .3)
        m.tube([(s * .42, low + .2, out - .06 * c, .08), (s * .46, low + .09, out, .075),
                (s * .45 + .02, low - .04, out - .02 * c, .015)], .02)
    low, high = h.at - .36, h.at + .3
    mass.press(low, high, lambda u, y, v: _locks(h, u, y, v))
    h.clay.add(mass, .006)


def _face(h):
    """A broad face with heavy brows, a flat nose and the open mouth with its teeth."""
    h.ball((0, .05, .12), (.36, .37, .32), .05)
    h.tube([(0, .1, .3, .15), (0, .02, .5, .125), (0, .0, .56, .11)], .06)
    for e in (-1, 1):
        h.ball((e * .1, -.05, .5), (.13, .1, .12), .03)
        h.ball((e * .2, .02, .32), (.12, .12, .12), .06)
        h.ball((e * .165, .16, .42), (.075, .05, .07), .03, carve=True)
        h.ball((e * .16, .15, .385), (.052, .038, .05), .006)
        h.tube([(e * .05, .19, .45, .04), (e * .15, .245, .43, .048), (e * .27, .2, .32, .035)], .02)
        h.tube([(e * .04, .4, .3, .02), (e * .045, .22, .45, .018)], .03, carve=True)
        h.loft([(.34, e * .33, .06, .1, .05), (.44, e * .36, .05, .09, .045), (.52, e * .37, .04, .03, .02)], .03)
        h.ball((e * .345, .43, .12), (.055, .06, .04), .02, carve=True)
        for k in range(3):
            h.tube([(e * .07, -.03 - k * .035, .615, .004), (e * .19, -.02 - k * .04, .55, .004)], .008, carve=True)
    # the nose, the lower jaw with its beard, and the open mouth
    h.ball((0, .045, .625), (.095, .055, .045), .015)
    for e in (-1, 1):
        h.ball((e * .045, .025, .655), (.02, .016, .025), .008, carve=True)
    h.tube([(0, .0, .64, .008), (0, -.08, .62, .008)], .01, carve=True)
    h.ball((0, -.3, .36), (.17, .09, .19), .04)
    h.ball((0, -.18, .5), (.115, .075, .2), .02, carve=True)
    h.ball((0, -.235, .42), (.07, .03, .14), .012)
    for e in (-1, 1):
        h.tube([(e * .085, -.1, .555, .02), (e * .085, -.17, .55, .008)], .006)
        h.tube([(e * .075, -.27, .515, .018), (e * .075, -.2, .52, .007)], .006)
    for k in (-1, 0, 1):
        h.tube([(k * .06, -.34, .4, .05), (k * .07, -.46, .33, .045), (k * .06, -.54, .3, .02)], .01)


def semb_lion():
    """The lion and the slab, about a metre high."""
    clay = Clay((-.29, -.01, -.4), (.29, 1.05, .34), .0036)
    clay.box((0, SLAB / 2, -.055), (.25, SLAB / 2, .31), .006)
    f = Part(clay, (0, SLAB, .02))
    _body(f)
    h = Part(clay, (0, .775, .055), turned(3, 0, 0), .33)
    _mane(h)
    _face(h)
    # worn by the weather, under many coats of white paint
    worn = hills(9, 40)
    clay.press((-.29, .1, -.4), (.29, 1.05, .34), lambda u, y, v: .0012 * worn(u, y, v))
    return [(clay, 21000)]
