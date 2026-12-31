"""Captain Leif Welding Olsen, by Carl E. Paulsen (1950), after the postcards by Mittet in the National Library."""
import numpy as np

from .clay import Clay, hills, turned
from .people import Part, boot, fine_hand, fine_head, officer_cap

FLOOR = .11  # the top of the slab under his right foot
RISE = .05  # how much higher his left foot stands


def _slab(clay):
    """The slab of bronze: low where the right foot stands, and with a step like a wave up to the left foot."""
    clay.box((-.03, .055, .0), (.49, .055, .3), .008)
    clay.box((.29, .08, .0), (.17, .08, .3), .01, .06)
    clay.ball((.06, .15, .0), (.075, .05, .5), .03, carve=True)


def _trousers(clay):
    """Wide trousers. He stands with his legs apart."""
    rough = hills(4, 6)
    cloth = clay.like()
    for e, foot, low in ((-1, -.25, FLOOR), (1, .255, FLOOR + RISE)):
        v = .02 if e < 0 else .05
        cloth.loft([(low + .025, foot, v + .01, .092, .115), (low + .09, foot * .99, v, .088, .108),
                    (.36, foot * .86, v + .02, .082, .1), (.5, foot * .72, v + .03, .086, .1),
(.7, foot * .52, v + .01, .108, .118),
                    (.88, foot * .36, .0, .125, .135), (1.0, foot * .26, -.01, .12, .13)], .025, 2.3)
        # the crease in front, folds from the crotch, and those over the shoe
        cloth.ridge([(foot * .5, .78), (foot * .8, .45), (foot * .97, low + .05)], .012, .014, .02)
        for u0, y0, u1, y1, wide, high in ((.02, .8, .2, .5, .016, .013), (.03, .74, .17, .58, .01, -.01),
                                           (.0, .72, .13, .55, .014, .012), (.1, .84, .24, .62, .018, .01),
                                           (.15, .52, .25, .46, .014, .01), (.17, .46, .28, .42, .012, .009),
                                           (.2, .3, .3, .22, .014, .01), (.19, .24, .29, .16, .014, .01)):
            cloth.ridge([(e * u0, y0), (e * (u0 + u1) / 2, (y0 + y1) / 2 - .012), (e * u1, y1)], wide, high, .02)
        side = "left" if e > 0 else "right"
        for v0, y0, v1, y1 in ((-.08, .8, .06, .5), (.09, .7, -.04, .4), (-.07, .3, .1, .2), (.08, .28, -.06, .17)):
            cloth.ridge([(v0, y0), ((v0 + v1) / 2 + .02, (y0 + y1) / 2), (v1, y1)], .02, .013, e * .02, side)
            cloth.ridge([(foot * .4 + v0 * .5, y0), (foot * .75 + v1 * .5, y1)], .02, .012, -.02, "back")
    cloth.press((-.45, .1, -.2), (.45, 1.02, .25), lambda u, y, v: .004 * rough(u, y, v))
    clay.add(cloth)


def _jacket(clay):
    """The double-breasted jacket with a belt. The collar is turned up, and the lapels are wide."""
    rough, fine = hills(41, 6), hills(42, 40)
    cloth = clay.like()
    cloth.loft([(.9, .005, .005, .232, .175), (.95, .005, .005, .228, .172), (1.1, .005, .0, .204, .15),
                (1.215, .005, .0, .19, .136),
                (1.33, .01, .005, .208, .148), (1.46, .015, .0, .222, .142), (1.54, .02, -.012, .19, .115),
(1.6, .025, -.02, .1, .085)],
               .02, 2.25)
    # the padded shoulders; his right arm is held out from the body, and the left hand is on the hip
    cloth.tube([(-.15, 1.545, -.01, .062), (-.205, 1.5, -.012, .072), (-.245, 1.36, -.025, .064),
                (-.272, 1.2, -.015, .06),
                (-.325, 1.07, .045, .057), (-.372, .985, .095, .052)], .03)
    cloth.tube([(.18, 1.555, -.012, .062), (.24, 1.515, -.015, .072), (.34, 1.42, -.04, .064),
                (.455, 1.315, -.06, .058),
                (.4, 1.18, .02, .056), (.315, 1.09, .08, .05)], .03)
    for u0, y0, u1, y1, wide, high in (
            (.26, 1.5, .4, 1.36, .012, .009), (.27, 1.44, .43, 1.3, .012, .01), (.35, 1.3, .48, 1.27, .012, .011),
            (.36, 1.24, .48, 1.22, .012, .01), (.33, 1.17, .46, 1.17, .012, .009), (-.31, 1.3, -.2, 1.25, .014, .009),
            (-.33, 1.2, -.22, 1.18, .013, .011), (-.35, 1.13, -.25, 1.14, .012, .01),
(-.4, 1.05, -.29, 1.07, .012, .008)):
        cloth.ridge([(u0, y0), ((u0 + u1) / 2, (y0 + y1) / 2 - .012), (u1, y1)], wide, high, -.03)
    # pulled in at the waist: folds that point to the belt, above and below
    for u0, y0, u1, y1 in ((-.17, 1.38, -.1, 1.23), (.17, 1.42, .11, 1.23), (-.19, 1.3, -.14, 1.22),
                           (.19, 1.33, .15, 1.22),
                           (-.14, 1.18, -.19, .97), (.13, 1.18, .19, .97), (-.08, 1.18, -.12, .98),
(.09, 1.18, .13, .95)):
        cloth.ridge([(u0, y0), ((u0 + u1) / 2 + .006, (y0 + y1) / 2), (u1, y1)], .017, .011, .02)
        cloth.ridge([(u0 * .9, y0), (u1 * .9, y1)], .02, .01, -.02, "back")
    cloth.press((-.45, .85, -.25), (.55, 1.6, .25), lambda u, y, v: .003 * rough(u, y, v) + .001 * fine(u, y, v))
    # the edge where it is buttoned, and the pockets
    cloth.ridge([(-.075, 1.33), (-.08, 1.1), (-.085, .9)], .006, .007, .02)
    cloth.ridge([(-.085, 1.33), (-.09, 1.1), (-.095, .9)], .005, -.006, .02)
    for e in (-1, 1):
        cloth.ridge([(e * .105 + .01, 1.05), (e * .19 + .01, 1.06)], .007, .006, .02, steps=1)
        cloth.ridge([(e * .105 + .01, 1.035), (e * .19 + .01, 1.045)], .005, -.005, .02, steps=1)
    # the lapels: his left one lies over the other, and both have a notch
    cloth.panel([(-.05, 1.33), (-.015, 1.42), (-.06, 1.57), (-.1, 1.575), (-.135, 1.51), (-.112, 1.485),
                 (-.15, 1.47)], .011, .02)
    cloth.panel([(-.062, 1.31), (.04, 1.45), (.085, 1.575), (.13, 1.575), (.165, 1.5), (.135, 1.485), (.17, 1.455)],
                .013, .02)
    clay.add(cloth)
    belt = clay.like()
    belt.loft([(1.18, .005, .0, .2, .147), (1.24, .005, .0, .2, .147)], .003, 2.25)
    clay.add(belt, .005)
    # two rows of buttons, and two on the belt
    for u, y, v in ((-.045, 1.36, .152), (.062, 1.37, .152), (-.05, 1.285, .147), (.06, 1.29, .147),
                    (-.055, 1.13, .152),
                    (.055, 1.13, .152), (-.02, 1.21, .149), (.05, 1.21, .149)):
        clay.ball((u, y, v), (.013, .013, .009), .003)
    # the collar stands up around the neck
    collar = clay.like()
    collar.loft([(1.54, .025, -.015, .12, .105), (1.6, .03, -.012, .098, .095), (1.665, .032, -.01, .09, .092)], .004)
    collar.loft([(1.55, .03, -.01, .078, .08), (1.7, .032, -.005, .08, .083)], .004, carve=True)
    collar.ball((.03, 1.64, .11), (.045, .1, .07), .02, carve=True)
    clay.add(collar, .014)


def leif_welding():
    """The man and the slab of bronze that he stands on."""
    clay = Clay((-.58, -.01, -.36), (.6, 1.72, .36), .0045)
    _slab(clay)
    _trousers(clay)
    boot(clay, (-.25, FLOOR, .0), turned(0, -38, 0), .3, .1, .85)
    boot(clay, (.255, FLOOR + RISE, .03), turned(0, 16, 0), .3, .1, .85)
    _jacket(clay)
    for line in ([(-.372, .985, .095, .056), (-.385, .955, .11, .056)],
                 [(.315, 1.09, .08, .054), (.295, 1.075, .092, .054)]):
        clay.tube(line, .003)
    face, h = fine_head((.04, 1.757, .02), .268, turned(-2, 20, 0), lean=.94, triangles=8000)
    officer_cap(h, 3)
    return [(clay, 13500), face, fine_hand((-.392, .945, .12), turned(-40, -20, -32), .2, bend=1., side=1, spread=0),
            fine_hand((.285, 1.075, .1), turned(-50, 10, -65), .2, bend=.7, side=-1, spread=.1)]
