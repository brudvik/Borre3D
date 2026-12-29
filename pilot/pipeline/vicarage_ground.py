"""The fields, the garden and the pasture around the vicarage, drawn from Widerøe 2608 from 19 July 1960.

They lie where three ground textures meet, so the same function paints them into all three.
"""
import cv2
import numpy as np

from .files import read_config
from .points import resolve_line
from .raster import blur, noise

# Lightness, green-red and blue-yellow (OpenCV's 0-255 Lab scale), and how much of the old details that are kept.
GROUNDS = dict(green=((113, 117.5, 145.5), .75), soil=((139, 129.8, 139.5), .3), bed=((114, 127.5, 141.5), .3))
OLD_DETAILS = 25  # metres; larger spots than this in the old texture are painted over
SEED = 2608


def _cover(lab, weight, ground, details, spots):
    """Lay one kind of ground over the texture where the weight is 1. The texture is changed in place."""
    colour, kept = GROUNDS[ground]
    lightness = colour[0] + details * kept + spots
    for channel, value in enumerate((lightness, colour[1] - spots * .08, colour[2])):
        lab[..., channel] = lab[..., channel] * (1 - weight) + value * weight


def outside_open_fields(plants, first):
    """The plants that do not stand in the open fields of the photo. ``first`` is where x is in each plant."""
    outlines = [np.array(resolve_line(field["line"]), "f4") for field in read_config("vicarage")["fields"]
                if field.get("treeless")]
    return [plant for plant in plants
            if all(cv2.pointPolygonTest(outline, (float(plant[first]), float(plant[first + 1])), False) < 0
                   for outline in outlines)]


def paint_vicarage_fields(lab, canvas, keep=None):
    """Paint the fields into a texture (Lab, float). ``keep`` is 1 where nothing may be changed, such as in woods."""
    config = read_config("vicarage")
    rng = np.random.default_rng(SEED)
    lightness = lab[..., 0].astype("f4")
    details = np.clip(lightness - blur(lightness, OLD_DETAILS * canvas.scale), -16, 16)
    # Large spots have the same size in metres in every texture. They are slight, for the textures do not share them.
    spots = noise(rng, canvas.shape, 5 * canvas.scale, 1)
    spots *= 1.8 / max(spots.std(), 1e-6)
    free = 1 if keep is None else 1 - keep

    def lay(mask, ground, soft):
        """Paint one mask with a soft edge."""
        _cover(lab, blur(mask, max(soft * canvas.scale, .5)) * free, ground, details, spots)

    for field in config["fields"]:
        outline = resolve_line(field["line"])
        mask = canvas.draw_polygons([outline]).astype("f4") / 255
        if mask.any():
            lay(mask, field["ground"], field["soft"])
    for balk in config["balks"]:
        lay(canvas.stroke(resolve_line(balk["line"]), balk["width"]).astype("f4"), "green", .5)
    return lab
