"""Builds the text of every entry in the house register from ``config/register-texts.json``.

The texts are shown on the web page and are therefore in Norwegian. An entry has a title, facts, sources,
what is still missing, a basis (how sure we are) and boxes that show where it is. A register box is
[x, y, heading, length, width, ground, height].
"""
import numpy as np

from .files import read_json
from .paths import INPUTS
from .terrain import wide_height


def _ground(x, y):
    """The ground height, to the nearest 10 cm."""
    return round(wide_height(x, y), 1)


def _default_missing(texts, is_outbuilding, basis):
    """What is usually unknown about a house nobody has written about yet."""
    if is_outbuilding:
        return texts["outbuildingMissing"]
    last = texts["mapMissing"] if basis == "map" else texts["photoMissing"]
    return [*texts["houseMissing"], last]


def _undescribed(house, texts, is_outbuilding):
    """Title, facts and sources for a house without its own text."""
    length, width = house["box"][3:5]
    photo = house.get("photo")
    kind = "outbuilding" if is_outbuilding else "house" if length * width > 50 else "small"
    return dict(title=texts["titles"][kind],
                facts=[texts["photoFact"] if photo else texts["mapFact"]],
                sources=[texts["photoSources"][str(photo)]] if photo else texts["mapSources"],
                basis="photo" if photo else "map")


def house_entry(house, config):
    """The entry of one house."""
    texts, name = config["generic"], house["name"]
    is_outbuilding = any(word in name for word in texts["outbuildingWords"])
    described = config["houses"].get(name)
    is_plot = house["shape"] == "plot"  # a house on the map that was not built yet
    text = described or (texts["plot"] if is_plot else _undescribed(house, texts, is_outbuilding))
    basis = text.get("basis", "drawn")
    box = [round(float(value), 2) for value in house["box"][:6]] + [round(float(house["box"][7]), 1)]
    entry = dict(name=name, outbuilding=is_outbuilding, title=text["title"], facts=text["facts"],
                 sources=text["sources"],
                 missing=text.get("missing") or _default_missing(texts, is_outbuilding, basis),
                 basis=basis, boxes=[box])
    if name not in texts["withoutColours"] and not is_plot:
        names = texts["colourNames"]
        entry["colours"] = texts["colourSentence"].format(wall=names[house["wall"]].capitalize(),
                                                          roof=names[house["roof"]])
    return entry


def _segment_boxes(segments):
    """One box for each straight part of the pier and the breakwater."""
    boxes = []
    for line in segments["lines"]:
        for (x1, y1), (x2, y2) in zip(line, line[1:]):
            boxes.append([(x1 + x2) / 2, (y1 + y2) / 2, float(np.arctan2(y2 - y1, x2 - x1)),
                          float(np.hypot(x2 - x1, y2 - y1)), segments["width"], segments["ground"],
                          segments["height"]])
    return boxes


def _landmark_boxes(landmark):
    """The boxes of a landmark; heights that are not given come from the terrain."""
    if "boxesFrom" in landmark:
        return read_json(INPUTS / landmark["boxesFrom"])
    if "segments" in landmark:
        return _segment_boxes(landmark["segments"])
    boxes = []
    for item in landmark["boxes"]:
        box = list(item["box"])
        if box[5] is None:
            box[5] = _ground(*item.get("groundAt", box[:2]))
        boxes.append(box)
    return boxes


def landmark_entry(landmark):
    """The entry of something that is not an ordinary house, such as the church or a memorial."""
    return dict(name=landmark["name"], outbuilding=True, title=landmark["title"], facts=landmark["facts"],
                sources=landmark["sources"], missing=landmark["missing"], basis=landmark["basis"],
                boxes=_landmark_boxes(landmark),
                **{key: landmark[key] for key in ("formerId",) if key in landmark})


def mound_entry(number, mound, texts):
    """The entry of one burial mound in the park."""
    x, y, radius = mound
    sources = texts["sources"]
    if radius >= 20:
        title, facts = texts["large"], [texts["largeFact"]]
    elif x < 500:
        title, facts, sources = texts["named"], texts["namedFacts"], texts["namedSources"]
    else:
        title, facts = texts["small"], [texts["smallFact"]]
    foot = _ground(x + radius, y)
    height = max(1.5, round(_ground(x, y) - foot + .4, 1))
    return dict(name=f"haug_{number}", outbuilding=True, title=title, facts=[texts["common"] + facts[0], *facts[1:]],
                sources=sources, missing=texts["missing"], basis="lidar",
                boxes=[[x, y, 0, 1.5 * radius, 1.5 * radius, foot - .5, height]])


def build_entries(houses, mounds, config):
    """All entries, in the order that new register numbers are handed out."""
    entries = [house_entry(house, config) for house in houses]
    entries += [landmark_entry(landmark) for landmark in config["landmarksBeforeMounds"]]
    entries += [mound_entry(i, mound, config["mounds"]) for i, mound in enumerate(mounds, 1)]
    return entries + [landmark_entry(landmark) for landmark in config["landmarksAfterMounds"]]
