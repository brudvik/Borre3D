"""Step ``church-pictures``: the painted and carved things in Borre church, cut from old photographs.

The colours are from slides that Anna-Margrete Olden took in 1964 and 1974 (Nasjonalbiblioteket, CC BY). The ceiling of
the chancel and some figures are from photos in black and white, taken when the church had been restored in
1928 (public domain). They are given the colours of the slides.
"""
import cv2
import numpy as np

from .paths import DATA, RESEARCH

SLIDES = RESEARCH / "02_fritt_med_kreditering_CC-BY/nb_riksantikvaren_olden/borre-kirke-interior"
NEGATIVES = RESEARCH / "01_fritt_public-domain/riksantikvaren_borre-kirke-interior"
OUTPUT = DATA / "church"

#: Colours of the paintings in the ceiling from dark to light, as red, green and blue.
VINE_COLOURS = [(18, 30, 48), (44, 70, 92), (98, 124, 134), (176, 180, 164), (222, 216, 192)]

#: Corners of the paintings in negative 0026, which is printed the wrong way round. Clockwise from the top left, and
#: the part of the painting above them that a beam hides.
CEILING = {
    "vine": ([(905, 333), (1238, 333), (1222, 585), (928, 592)], 0),
    "luke": ([(490, 338), (824, 338), (858, 597), (585, 603)], 0),
    "mark": ([(1325, 322), (1668, 320), (1598, 580), (1290, 588)], 0),
    "lamb": ([(948, 712), (1207, 708), (1190, 856), (965, 860)], 0),
    "cross": ([(612, 718), (880, 714), (894, 860), (672, 867)], 0),
    "rose": ([(1622, 698), (1872, 690), (1802, 848), (1590, 851)], 0),
    "john": ([(690, 962), (912, 957), (916, 1048), (738, 1052)], 0.28),
    "matthew": ([(1254, 950), (1478, 948), (1440, 1040), (1240, 1046)], 0.28),
}

#: Size of one painting in the ceiling, in pixels.
PANEL = (300, 460)


def _read(folder, part):
    """The photo whose name holds this text. The slides have darkened and turned purple."""
    path = next(folder.glob(f"*{part}*"))
    image = cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_COLOR)
    if folder != SLIDES:
        return image
    light = np.percentile(image, 97) / 235
    blue, green, red = np.moveaxis(np.clip(image / 255 / light, 0, 1) ** 0.72, 2, 0)
    # what is dark blue was dark green and blue, as photos from 2021 show
    lost = np.maximum(np.minimum(red, blue) - green, 0)
    cold = np.maximum(blue - np.maximum(red, green), 0)
    green_now = green + 0.32 * lost + 0.2 * cold
    result = np.dstack([blue - 0.55 * lost - 0.3 * cold, green_now, 0.95 * red - 0.4 * lost])
    return (255 * np.clip(result, 0, 1)).astype(np.uint8)


def _save(name, image, quality=86):
    """Write a picture, with transparency when it has four channels."""
    data = cv2.imencode(".webp", image, [cv2.IMWRITE_WEBP_QUALITY, quality])[1]
    data.tofile(OUTPUT / f"{name}.webp")
    print(f"  {name}: {image.shape[1]} x {image.shape[0]}, {len(data) // 1024} KB")


def _flatten(image, corners, size):
    """The part of a photo inside four corners, seen straight from the front."""
    width, height = size
    target = np.float32([(0, 0), (width, 0), (width, height), (0, height)])
    transform = cv2.getPerspectiveTransform(np.float32(corners), target)
    return cv2.warpPerspective(image, transform, size, flags=cv2.INTER_AREA)


def _stretch(grey, low=2, high=98):
    """Grey values from 0 to 1, so that the darkest and the lightest parts use the whole range."""
    dark, light = np.percentile(grey, (low, high))
    return np.clip((grey.astype(np.float32) - dark) / (light - dark), 0, 1)


def _tint(values, colours):
    """Colours from dark to light, for grey values from 0 to 1."""
    steps = np.linspace(0, 1, len(colours))
    channels = [np.interp(values, steps, [colour[i] for colour in colours]) for i in (2, 1, 0)]
    return np.dstack(channels).astype(np.uint8)


def _colours_of(image, mask=None, count=9):
    """The mean colours of a slide from dark to light, for a photo of the same thing in black and white."""
    grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    pixels = image[mask > 0] if mask is not None else image.reshape(-1, 3)
    values = grey[mask > 0] if mask is not None else grey.ravel()
    edges = np.percentile(values, np.linspace(0, 100, count + 1))
    groups = [pixels[(values >= a) & (values <= b)].mean(axis=0) for a, b in zip(edges[:-1], edges[1:])]
    return [tuple(group[::-1]) for group in groups]


def _cut_out(image, sure, maybe):
    """Transparency for the thing inside a polygon. ``maybe`` surrounds it, and ``sure`` lies well within it."""
    mask = np.full(image.shape[:2], cv2.GC_BGD, np.uint8)
    cv2.fillPoly(mask, [np.int32(maybe)], cv2.GC_PR_FGD)
    for polygon in sure:
        cv2.fillPoly(mask, [np.int32(polygon)], cv2.GC_FGD)
    cv2.grabCut(image, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # loose specks are not part of it
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(alpha)
    for i in range(1, count):
        if sizes[i, cv2.CC_STAT_AREA] < 0.01 * sizes[1:, cv2.CC_STAT_AREA].max():
            alpha[labels == i] = 0
    return cv2.GaussianBlur(alpha, (3, 3), 0)


def _with_alpha(image, alpha):
    """A picture with transparency. The colours go on outside the edge, so that no light rim shows."""
    spread = cv2.inpaint(image, np.where(alpha < 200, 255, 0).astype(np.uint8) & cv2.dilate(alpha, np.ones((9, 9))),
                         3, cv2.INPAINT_TELEA)
    return np.dstack([spread, alpha])


def _altarpiece():
    """The altarpiece from 1665. The two candles in front of it are painted over with the other side of it."""
    slide = _read(SLIDES, "altertavle_PA_AMO_1_117")
    axis = 756
    for left, right, top, bottom in ((484, 522, 1392, 1700), (1016, 1054, 1402, 1700)):
        source = slide[top:bottom, 2 * axis - right:2 * axis - left][:, ::-1].copy()
        slide[top:bottom, left:right] = source
    outline = [(690, 275), (800, 275), (815, 440), (900, 465), (1015, 510), (1035, 640), (1045, 740), (1090, 735),
               (1215, 790), (1215, 920), (1290, 940), (1360, 985), (1310, 1090), (1350, 1140), (1445, 1240),
               (1445, 1370), (1405, 1400), (1405, 1520), (1365, 1610), (1370, 1650), (1325, 1700), (1320, 1790),
               (1150, 1830), (1115, 1950), (395, 1950), (375, 1830), (185, 1775), (185, 1700), (145, 1630),
               (190, 1600), (110, 1500), (100, 1370), (55, 1330), (60, 1230), (120, 1140), (215, 1120), (150, 975),
               (290, 920), (290, 800), (420, 730), (470, 640), (465, 590), (490, 500), (690, 440)]
    core = [(545, 620), (960, 620), (960, 990), (1290, 1010), (1290, 1680), (1000, 1690), (1060, 1930), (450, 1930),
            (520, 1690), (225, 1680), (225, 1010), (545, 990)]
    alpha = _cut_out(slide, [core], outline)
    crop = np.s_[270:1955, 50:1450]
    picture = _with_alpha(slide, alpha)[crop]
    _save("altarpiece", cv2.resize(picture, (1024, round(1024 * picture.shape[0] / picture.shape[1])),
                                   interpolation=cv2.INTER_AREA))


def _pulpit():
    """The two sides of the pulpit that face the nave, a side of the canopy, and a panel of the stairs."""
    slide = _read(SLIDES, "prekestol")
    _save("pulpit-left", _flatten(slide, [(610, 1222), (888, 1218), (888, 1912), (612, 1906)], (320, 800)))
    _save("pulpit-right", _flatten(slide, [(888, 1218), (1150, 1240), (1152, 1908), (888, 1912)], (320, 800)))
    _save("pulpit-canopy", _flatten(slide, [(740, 292), (1112, 312), (1102, 412), (736, 404)], (512, 136)))
    _save("pulpit-back", _flatten(slide, [(1056, 790), (1272, 690), (1272, 1200), (1056, 1170)], (256, 512)))
    _save("pulpit-stairs", _flatten(slide, [(322, 1476), (480, 1400), (480, 1475), (322, 1555)], (320, 128)))


def _ceiling():
    """Eight paintings side by side: vines, a rose, a cross, the lamb, and the signs of the four evangelists."""
    negative = cv2.cvtColor(_read(NEGATIVES, "A078_0026"), cv2.COLOR_BGR2GRAY)
    width, height = PANEL
    panels = {}
    for name, (corners, hidden) in CEILING.items():
        top = round(hidden * height)
        flat = _stretch(_flatten(negative, corners, (width, height - top)))[:, ::-1]
        # the light fell from one side
        flat = _stretch(flat - 0.8 * cv2.GaussianBlur(flat, (0, 0), 60))
        panels[name] = np.vstack([panels["vine"][:top], flat]) if top else flat
    _save("ceiling", _tint(np.hstack(list(panels.values())), VINE_COLOURS), 80)


def _organ():
    """Moses and Peter on top of the organ, the figure in the niche, and the vault under it."""
    slide = _read(SLIDES, "Moses")
    outline = [(795, 340), (1005, 340), (1005, 480), (1070, 640), (1070, 760), (1030, 960), (1020, 1085), (815, 1085),
               (780, 940), (765, 700), (800, 560)]
    core = [(860, 420), (960, 420), (1000, 620), (1010, 760), (990, 1060), (850, 1060), (820, 850), (820, 640)]
    alpha = _cut_out(slide, [core], outline)
    crop = np.s_[340:1085, 760:1075]
    _save("moses", cv2.resize(_with_alpha(slide, alpha)[crop], (217, 512), interpolation=cv2.INTER_AREA))
    colours = _colours_of(slide[crop], alpha[crop])

    front = _read(NEGATIVES, "A078_0014.")
    outline = [(638, 395), (690, 395), (692, 600), (632, 600), (626, 500)]
    alpha = _cut_out(front, [[(648, 410), (675, 410), (682, 590), (642, 590)]], outline)
    crop = np.s_[395:602, 618:702]
    grey = _stretch(cv2.cvtColor(front[crop], cv2.COLOR_BGR2GRAY))
    peter = _with_alpha(_tint(grey, colours), alpha[crop])
    _save("peter", cv2.resize(peter, (208, 512), interpolation=cv2.INTER_CUBIC))
    crop = np.s_[742:962, 912:994]
    niche = _stretch(cv2.cvtColor(front[crop], cv2.COLOR_BGR2GRAY))
    gold = [(34, 22, 14), (92, 62, 34), (156, 118, 66), (206, 184, 140)]
    _save("organ-niche", cv2.resize(_tint(niche, gold), (190, 512), interpolation=cv2.INTER_CUBIC))

    vault = cv2.cvtColor(_read(NEGATIVES, "A078_0027"), cv2.COLOR_BGR2GRAY)
    height, width = vault.shape
    grey = _stretch(vault[round(0.09 * height):round(0.93 * height), round(0.05 * width):round(0.94 * width)])
    sky = [(20, 28, 44), (46, 62, 86), (112, 126, 142), (196, 196, 190), (232, 224, 200)]
    _save("vault", cv2.resize(_tint(grey, sky), (640, 460), interpolation=cv2.INTER_AREA))


def _hangings():
    """The painting on the north wall of the chancel, the foot of the copy of the Borre cross, and the lace."""
    slide = _read(SLIDES, "bilde_i_koret")
    _save("painting", _flatten(slide, [(340, 494), (1318, 553), (1316, 1964), (304, 1948)], (330, 500)))
    slide = _read(SLIDES, "altertavle_PA_AMO_1_117")
    lace = _flatten(slide, [(238, 1965), (1290, 1965), (1290, 2195), (238, 2195)], (1024, 224))
    light = _stretch(cv2.cvtColor(lace, cv2.COLOR_BGR2GRAY), 5, 90)
    alpha = np.clip(light * 1.5 - 0.1, 0, 1)
    white = np.full((*light.shape, 3), (222, 230, 234), np.uint8)
    _save("altar-lace", np.dstack([white, (255 * alpha).astype(np.uint8)]))


def run():
    """Write the pictures in data/church."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for make in (_altarpiece, _pulpit, _ceiling, _organ, _hangings):
        make()
