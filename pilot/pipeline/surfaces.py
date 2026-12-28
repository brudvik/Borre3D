"""Step ``surfaces``: photographed surfaces from Poly Haven (CC0), packed for the shader.

Each picture in ``data/surfaces`` holds the brightness in red, where 0.5 is the mean, and the slope of the surface to
the right and upwards in green and blue. The colours come from the houses, so they are left out.
"""
import cv2
import numpy as np

from .files import read_image
from .paths import DATA, RESEARCH

SOURCE = RESEARCH / "01_fritt_public-domain/polyhaven_cc0"

# Name in the model, name at polyhaven.com, and how much of the large stains to keep.
SURFACES = [
    ("grain", "fine_grained_wood", .3),
    ("flakes", "wood_peeling_paint_weathered", 1),
    ("tiles", "ceramic_roof_01", .45),
    ("brick", "red_brick_03", 1),
    ("concrete", "granular_concrete", .5),
    ("plaster", "white_plaster_rough_01", .35),
    ("asphalt", "worn_asphalt", .5),
    ("gravel", "gravel_floor_02", .6),
    ("bark", "bark_brown_02", .35),
    ("pine", "pine_bark", .5),
    ("turf", "sparse_grass", .3),
]


def _blur(image, size):
    """Blur a picture that repeats, so that the edges still fit together."""
    tiled = cv2.copyMakeBorder(image, *[size * 3] * 4, cv2.BORDER_WRAP)
    return cv2.GaussianBlur(tiled, (0, 0), size)[size * 3:-size * 3, size * 3:-size * 3]


def _brightness(picture, stains):
    """Brightness relative to the mean, with the large stains weakened so that the repetition is not seen."""
    light = (picture.astype("f4") / 255)**2.2 @ np.float32([.0722, .7152, .2126])
    light /= _blur(light, 90)**(1 - stains) * light.mean()**stains
    return np.clip(light / light.mean() / 2, 0, 1)


def _bare_wood(picture):
    """Where the paint has come off: the wood is red, and the paint is blue."""
    blue, _, red = np.moveaxis(picture.astype("f4"), 2, 0)
    return np.clip((_blur(red - blue, 1) + 5) / 60, 0, 1)


def run():
    """Write data/surfaces/<name>.jpg."""
    folder = DATA / "surfaces"
    folder.mkdir(exist_ok=True)
    for name, source, stains in SURFACES:
        picture = read_image(SOURCE / f"{source}_diff.jpg")
        slope = read_image(SOURCE / f"{source}_nor.jpg").astype("f4") / 255
        red = _bare_wood(picture) if name == "flakes" else _brightness(picture, stains)
        packed = np.dstack([slope[..., 1], slope[..., 2], red])
        options = [cv2.IMWRITE_JPEG_QUALITY, 68, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]
        data = cv2.imencode(".jpg", (packed * 255 + .5).astype(np.uint8), options)[1]
        (folder / f"{name}.jpg").write_bytes(data.tobytes())
        print(f"   {name}: {len(data) // 1024} KB, mean {red.mean():.2f}")
