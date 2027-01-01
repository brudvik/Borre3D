"""The day the model shows, and which of the houses with files of their own stood then.

The files say it with ``from`` and ``to``, on the house or on one of its buildings. The rules are in
docs/PERIOD.md, and src/core/period.js does the same in the model.
"""
from .files import read_json
from .paths import DATA

HOUSE_FILES = DATA / "borre"  # houses with a file of their own, numbered by the name of the file
# the same, with numbers of their own
TOWN_FILES = [DATA / name for name in ("horten", "moss", "skoppum", "bastoy", "semb", "langgrunn", "granly",
                                    "karljohansvern", "islands")]


def shown_day():
    """The day the model shows, as text: year, month and day."""
    return read_json(DATA / "period.json")["shown"]


def stood_on(thing, day):
    """Whether a house or a building stood on a day. A year alone counts as its first day."""
    return thing.get("from", "") <= day and (not thing.get("to") or day < thing["to"])


def standing_houses(folder, day=None):
    """The houses in a folder that stood on the day, with those of their buildings that stood then."""
    day = day or shown_day()
    houses = [read_json(file) for file in sorted(folder.glob("*.json"))]
    for house in houses:
        house["buildings"] = [building for building in house["buildings"] if stood_on(building, day)]
    return [house for house in houses if house["buildings"] and stood_on(house, day)]


def names_gone():
    """The names of the houses from the pipeline that were gone by the day the model shows."""
    day = shown_day()
    gone = set()
    for file in HOUSE_FILES.glob("*.json"):
        house = read_json(file)
        if all((thing.get("to") or "9") <= day for thing in ([house] if "to" in house else house["buildings"])):
            gone.add(house["id"])
    return [name for name, number in read_json(DATA / "register-ids.json").items() if number in gone]
