"""The old oaks that are registered in Naturbase, as large as they were in 1964: ``data/old-oaks.json``.

The register gives the girth of each stem today. An old oak in Vestfold is taken to grow a little less than two
millimetres on each side a year, so 60 years ago it was some 67 centimetres less around. The crowns of oaks in the open
were nearly as they are now.
"""
import json

import numpy as np

from .files import read_config
from .paths import DATA

GROWN = 67  # centimetres around the stem since 1964
LEAST_GIRTH, USUAL_GIRTH = 95, 240  # centimetres: a young oak then, and one today where the register says nothing
HEIGHT_THEN = .95  # share of the height today
JUDGED_TOO_HIGH = .8  # heights and crowns judged in the field are larger than those the laser measures


def _shape(oak, seen):
    """Height, width of the crown and thickness of the stem in 1964, in metres."""
    number, _, _, _, girth, height, crown, laser_height, laser_crown = oak
    girth = girth or USUAL_GIRTH
    then = max(LEAST_GIRTH, girth - GROWN)
    if number in seen:
        height, crown = seen[number]
    else:
        height = HEIGHT_THEN * (laser_height or JUDGED_TOO_HIGH * (height or 18))
        widths = [width for width in (laser_crown, crown and JUDGED_TOO_HIGH * crown) if width]
        crown = float(np.mean(widths or [12])) * (then / girth) ** .5
    crown = float(np.clip(crown, .45 * height, 1.45 * height))
    return round(height, 1), round(crown, 1), round(then / 100 / np.pi, 2)


def run():
    """Write the places and the shapes."""
    config = read_config("old-oaks")
    oaks = []
    for oak in config["oaks"] + config["more"]:
        form = [config["forms"][oak[0]]] if oak[0] in config["forms"] else []
        place = config["moved"].get(oak[0], oak[2:4])
        oaks.append([*place, *_shape(oak, config["seen"]), oak[0], *form])
    # the thickest first: where two stand closer than a stem, the thickest is kept
    oaks.sort(key=lambda oak: -oak[4])
    kept = []
    for oak in oaks:
        if all(np.hypot(oak[0] - x, oak[1] - y) > 1.5 for x, y, *_ in kept):
            kept.append(oak)
    note = "east, north, height, width of the crown, thickness of the stem in 1964, number in Naturbase, and form"
    rows = ",\n".join(f"    {json.dumps(oak)}" for oak in kept)
    text = f'{{\n  "_note": {json.dumps(note)},\n  "oaks": [\n{rows}\n  ]\n}}\n'
    (DATA / "old-oaks.json").write_text(text, encoding="utf-8", newline="\n")
    print(f"   {len(kept)} oaks, the thickest {kept[0][4]} m through the stem")
