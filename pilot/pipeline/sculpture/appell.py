"""«Appell» by Odd Hilt (1950), the woman on the monument to the fallen in Horten, after postcards from the 1950s."""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, fine_hand, fine_head

FLOOR = .095  # the top of the slab of bronze


def _legs(clay):
    """Bare legs and feet. She stands with her feet apart and turned out."""
    for ankle, hip, turn in ((-.24, -.1, -38), (.2, .1, 40)):
        clay.tube([(hip, .75, .0, .1), (ankle * .86, .5, .01, .072), (ankle * .97, .36, -.012, .064),
                   (ankle, .2, -.008, .048),
                   (ankle, .09 + FLOOR, .0, .036), (ankle, .045 + FLOOR, .0, .038)], .012)
        f = Part(clay, (ankle, FLOOR, .0), turned(0, turn, 0), .25)
        f.tube([(0, .12, -.17, .12), (0, .2, .1, .14), (0, .13, .42, .13), (0, .08, .62, .09)], .05)
        f.ball((0, .1, .5), (.19, .09, .22), .06)
        for k, (side, reach, thick) in enumerate(((-.13, .72, .062), (-.04, .76, .045), (.03, .74, .042),
                                                  (.09, .7, .04),
                                                  (.145, .64, .038))):
            side = side if turn > 0 else -side
            f.tube([(side * .9, .09, .55, thick), (side, .055, reach, thick)], .012)
        for e in (-1, 1):
            f.ball((e * .15, .33, -.02), (.05, .06, .06), .05)


def _dress(clay):
    """A summer dress: tight above the waist, and with deep, soft pleats down to below the knees."""
    rough = hills(51, 9)
    cloth = clay.like()

    def pleats(angle, y):
        """Soft waves that grow towards the hem."""
        grow = np.clip((1.02 - y) / .65, 0, 1)
        return .017 * grow * np.sin(9 * angle + 1.2 * np.sin(2 * angle) + .5)

    cloth.loft([(.352, -.02, .0, .272, .2), (.4, -.02, .0, .268, .197), (.6, -.013, .0, .238, .178),
                (.8, -.004, .0, .2, .155),
                (.95, .004, .0, .165, .135), (1.06, .006, .0, .138, .112), (1.135, .006, .0, .134, .104),
                (1.23, .004, .005, .145, .112), (1.32, .006, .005, .152, .112), (1.42, .012, -.008, .148, .088),
                (1.475, .024, -.012, .108, .066), (1.505, .03, -.01, .07, .056)], .008, 2.1, pleats)
    for e in (-1, 1):
        cloth.ball((e * .068 + .006, 1.285, .085), (.066, .06, .046), .06)
    # her right arm hangs a little out from the body, and the left one is stretched up to the side
    cloth.tube([(-.1, 1.445, -.012, .056), (-.148, 1.425, -.014, .062), (-.178, 1.35, -.014, .06),
                (-.196, 1.28, -.012, .057)],
               .03)
    cloth.tube([(.11, 1.45, -.012, .056), (.18, 1.44, -.012, .066), (.25, 1.442, -.008, .065),
                (.305, 1.462, -.004, .061)], .035)
    for points, wide, high in (
            (((-.067, 1.0), (-.058, .72), (.0, .36)), .024, .02),
            (((.061, 1.02), (.043, .8), (.055, .36)), .02, .02),
            (((.13, .98), (.1, .88), (.13, .7), (.17, .37)), .022, .015),
(((-.19, .86), (-.192, .6), (-.2, .36)), .018, .013),
            (((.21, .8), (.22, .6), (.225, .36)), .018, .012),
            (((-.09, 1.25), (-.07, 1.15), (-.03, 1.05)), .014, .005),
(((.09, 1.24), (.08, 1.15), (.06, 1.05)), .014, .005)):
        cloth.ridge(points, wide, high, .02)
        cloth.ridge([(-u, y) for u, y in points], wide, high * .8, -.02, "back")
    # the cloth is drawn towards the lifted arm
    for u0, y0, u1, y1 in ((.17, 1.3, .24, 1.46), (.15, 1.26, .215, 1.45), (.2, 1.33, .275, 1.45),
                           (.1, 1.33, .19, 1.4)):
        cloth.ridge([(u0, y0), ((u0 + u1) / 2 - .01, (y0 + y1) / 2 + .01), (u1, y1)], .008, .008, .0)
    cloth.press((-.35, .3, -.3), (.35, 1.5, .3), lambda u, y, v: .0025 * rough(u, y, v))
    # it is hollow below, where the legs come out
    cloth.loft([(.33, -.02, .0, .25, .18), (.375, -.02, .0, .24, .17), (.4, -.02, .0, .1, .08)], .004, 2.1, pleats,
               carve=True)
    clay.add(cloth, .004)


def _hair(h):
    """Her hair is combed back from the forehead over the ears, into a roll low in the neck."""
    clay = h.clay
    own = clay.like()
    p = Part(own, h.at, h.turn, h.size)
    p.ball((0, .1, -.09), (.36, .42, .43), .02)
    p.ball((0, -.16, -.4), (.2, .15, .13), .08)
    # the face and the neck are free
    p.ball((0, -.2, .33), (.4, .52, .43), .02, carve=True)
    p.ball((0, -.62, .05), (.5, .3, .3), .03, carve=True)
    wave = hills(61, 30)

    def strands(u, y, v):
        """Fine lines that run backwards over the head."""
        x, up, out = np.tensordot(h.turn.T, np.array(np.broadcast_arrays(u - h.at[0], y - h.at[1], v - h.at[2])), 1)
        side = np.arctan2(np.abs(x), up + .35 * out + .02)
        return .0016 * np.sin(30 * side + 2 * wave(u, y, v)) + .001 * np.sin(71 * side)

    own.press(h.at - .2, h.at + .2, strands)
    clay.add(own, .004)


def appell():
    """The woman and the slab under her. She turns her head to her right, away from the lifted arm."""
    clay = Clay((-.5, -.01, -.3), (.5, 1.56, .33), .0044)
    clay.box((-.01, FLOOR / 2, .0), (.44, FLOOR / 2, .28), .004)
    clay.tube([(.02, 1.42, -.01, .07), (.03, 1.5, -.004, .054), (.034, 1.56, .0, .049)], .03)
    clay.tube([(-.12, 1.44, -.02, .04), (.0, 1.505, -.02, .04), (.07, 1.505, -.02, .04), (.17, 1.45, -.02, .04)], .04)
    _legs(clay)
    _dress(clay)
    arm = Clay((.2, 1.32, -.12), (.86, 1.78, .12), .0036)
    arm.tube([(.24, 1.44, -.008, .05), (.36, 1.488, .0, .047), (.5, 1.548, .004, .041), (.6, 1.6, .008, .039),
              (.72, 1.662, .012, .028), (.76, 1.68, .014, .027)], .02)
    other = Clay((-.46, .72, -.1), (-.1, 1.42, .14), .0036)
    other.tube([(-.178, 1.35, -.014, .046), (-.208, 1.2, -.012, .044), (-.24, 1.09, -.004, .039),
                (-.29, .97, .015, .037),
                (-.345, .855, .035, .027), (-.36, .825, .04, .026)], .02)
    face, h = fine_head((.045, 1.64, .012), .222, turned(-4, -68, 0), neck=.047, triangles=7000, lean=.86)
    _hair(h)
    return [(clay, 13000), (arm, 1500), (other, 1500), face,
            fine_hand((.765, 1.682, .014), turned(0, -70, 112), .17, bend=.1, side=1, spread=.35),
            fine_hand((-.362, .822, .042), turned(-14, 60, -24), .17, bend=.12, side=-1, spread=.35)]
