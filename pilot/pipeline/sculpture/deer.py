"""«Knelende hjort» by Ørnulf Bast (1958): a hind that is about to rise from its knees and looks back with its ears up.

Shaped after a photograph by Mittet and the one in «Skulptur i Horten», which shows it from the other end. The places of
the joints are measured in both, and in a newer photo.
"""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part


def _body(clay):
    """The deep chest, the narrow waist, the back that rises to the rump, and the slender neck."""
    for y, v, wide, high, long in ((.67, .36, .15, .205, .19), (.74, .2, .16, .215, .2), (.813, .03, .16, .212, .19),
                                   (.935, -.16, .158, .222, .2), (.99, -.33, .155, .222, .195)):
        clay.ball((0, y, v), (wide, high, long), .12)
    clay.tube([(0, .68, .4, .165), (0, .84, .485, .13), (.01, 1.0, .53, .099), (.018, 1.11, .53, .081),
               (.03, 1.19, .505, .076)], .05)
    for e in (-1, 1):
        # the shoulder blade, the edge of the shoulder in front of it, the hip, and the muscle of the thigh
        clay.ball((e * .09, .72, .25), (.07, .18, .11), .07)
        clay.ball((e * .1, .63, .3), (.06, .12, .075), .05)
        clay.ball((e * .085, .97, -.36), (.085, .17, .14), .07)
        clay.ball((e * .05, 1.14, -.27), (.05, .05, .09), .07)
    # the neck is set off from the shoulder by a soft groove
    for e in (-1, 1):
        clay.tube([(e * .165, .88, .37, .008), (e * .185, .74, .42, .01), (e * .15, .6, .48, .008)], .05, carve=True)
    clay.ball((0, 1.03, -.41), (.11, .14, .12), .08)
    clay.tube([(0, 1.06, -.505, .034), (0, 1.13, -.53, .03), (0, 1.175, -.535, .026), (0, 1.2, -.525, .015)], .012)


def _hoof(clay, at, tilt):
    """A cloven hoof with the two small claws above it. ``tilt`` is how far it is turned backwards, in degrees."""
    turn = turned(tilt, 0, 0)
    f = Part(clay, at, turn)
    for e in (-1, 1):
        f.ball((e * .0145, .004, .003), (.0165, .058, .031), .003)
        f.ball((e * .015, .083, -.021), (.008, .016, .008), .008)
    f.ball((0, .055, -.004), (.027, .04, .025), .015)


def _legs(clay):
    """Thin legs with clear joints. The forelegs are folded; the right knee is well behind the left one."""
    for e, knee, foot, lift, lean in ((1, .395, -.12, .208, .13), (-1, .215, -.255, .218, .01)):
        u = e * .1
        elbow = knee - lean
        clay.tube([(u, .62, elbow + .02, .09), (u, .5, elbow + .005, .066), (u, .37, elbow + .27 * lean, .049),
                   (u, .24, knee - .035, .04), (u, .16, knee - .005, .041), (u, .135, knee, .037)], .03)
        clay.ball((u, .135, knee + .012), (.036, .034, .034), .015)
        long = knee - foot
        clay.tube([(u, .135, knee - .01, .036), (u, .138, knee - .25 * long, .027), (u, .155, knee - .55 * long, .025),
                   (u * .98, .185, knee - .78 * long, .034), (u * .96, .2, knee - .86 * long, .027)], .015)
        _hoof(clay, (u * .95, lift, foot + .005), 74)
    for e, back, foot in ((1, 0, -.45), (-1, .13, -.235)):
        u = e * .1
        hock = -.625 + back
        clay.tube([(e * .085, .94, -.36, .135), (e * .1, .8, -.4 + back * .5, .1), (u, .7, -.5 + back * .8, .062),
                   (u, .635, hock + .015, .042), (u, .6, hock + .01, .036), (u, .52, hock + .035, .025),
                   (u, .36, (hock + foot) / 2 + .01, .0235), (u, .24, foot - .018, .029), (u, .19, foot - .004, .026)],
                  .02)
        # the point of the hock, and the sinew above it
        clay.ball((u, .645, hock - .022), (.022, .04, .024), .02)
        clay.tube([(u, .66, hock - .015, .014), (u, .78, -.515 + back * .6, .016)], .02)
        _hoof(clay, (u, .15, foot + .005), 12)


def _head():
    """A long, fine head with large eyes, and ears like leaves that are open to the sides."""
    at = np.array((.04, 1.222, .497))
    clay = Clay(at - (.17, .17, .42), at + (.33, .37, .17), .0032)
    clay.tube([(.015, 1.08, .535, .084), (.03, 1.19, .503, .073)], .05)
    h = Part(clay, at, turned(-5, 149, 0), .272)
    h.ball((0, .02, .07), (.23, .24, .27), .1)
    h.ball((0, -.13, .24), (.17, .21, .27), .1)
    h.tube([(0, .03, .3, .2), (0, 0, .58, .145), (0, -.02, .86, .112)], .08)
    h.ball((0, .0, .94), (.108, .1, .085), .04)
    h.ball((0, -.1, .86), (.085, .05, .11), .03)
    for e in (-1, 1):
        h.ball((e * .165, .083, .37), (.072, .085, .105), .055)
        h.ball((e * .234, .066, .38), (.045, .066, .078), .015, carve=True)
        h.ball((e * .19, .066, .38), (.05, .058, .066), .004)
        lid = [(e * .2, .06, .305, .008), (e * .206, .122, .375, .01), (e * .184, .065, .455, .008)]
        h.tube(lid, .012)
        h.tube([(e * .2, .055, .305, .007), (e * .206, .0, .38, .008), (e * .184, .06, .455, .007)], .012)
        h.ball((e * .07, .035, 1.005), (.026, .024, .04), .01, carve=True)
        h.tube([(e * .105, -.085, .7, .009), (e * .085, -.065, .88, .01), (e * .02, -.06, 1.03, .009)], .01,
               carve=True)
        ear = turned(-12, e * 32, -e * 21)
        h.tube([(e * .15, .15, -.02, .075), (e * .19, .29, -.05, .06)], .05)
        h.ball((e * .29, .5, -.09), (.165, .4, .07), .03, ear)
        h.tube([(e * .36, .74, -.12, .07), (e * .4, .93, -.14, .03)], .03)
        h.ball((e * .315, .51, -.03), (.125, .34, .065), .02, ear, carve=True)
    marks = hills(91, 60)
    clay.press(at - (.17, .17, .42), at + (.33, .37, .17), lambda u, y, v: .0009 * marks(u, y, v))
    return clay, 8500


def _rock(clay):
    """The low rock of bronze: rough, straight sides, a round lump under the left shin and a cleft across the front."""
    rock = clay.like()
    rock.loft([(-.05, 0, -.1, .215, .39), (.05, 0, -.1, .215, .39), (.1, 0, -.1, .2, .375)], .02, 7)
    rock.ball((.1, .075, .14), (.12, .065, .14), .03)
    rock.ball((-.05, .085, -.1), (.16, .05, .2), .05)
    rock.ball((-.1, .085, .2), (.1, .045, .1), .04)
    big, small = hills(92, 6), hills(93, 20)

    def hewn(u, y, v):
        """Broad dents and small ones, and the cleft across the front."""
        cleft = np.exp(-((v - .2 - .25 * (u - .1)) / .02) ** 2) * np.clip((u + .02) / .1, 0, 1)
        layers = np.sin(95 * y + 2.2 * big(u, 0, v)) * np.clip((.1 - y) / .03, 0, 1)
        return .011 * np.tanh(big(u, y, v)) + .003 * np.tanh(small(u, y, v)) + .002 * layers - .024 * cleft

    rock.press((-.3, -.06, -.55), (.3, .19, .4), hewn)
    clay.add(rock, .006)


def deer():
    """The hind on its rock. The front of the figure is where the chest is, and the slab of granite is not with it."""
    clay = Clay((-.28, -.045, -.72), (.28, 1.25, .67), .0056)
    _body(clay)
    _legs(clay)
    broad, fine = hills(94, 13), hills(95, 42)
    clay.press((-.28, .2, -.72), (.28, 1.25, .67), lambda u, y, v: .002 * broad(u, y, v) + .0019 * fine(u, y, v))
    _rock(clay)
    return [(clay, 21000), _head()]
