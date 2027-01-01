"""Step ``register``: the house register, with one permanent number for every building.

A number that has been given out never changes and is never used again, because people refer to it. New
houses get the next free number at the end of data/register-ids.json. Never edit or sort that file by hand.
"""
import csv
import json

import numpy as np

from .area import ORIGIN_EAST, ORIGIN_NORTH
from .files import read_config, read_json, write_json
from .houses import load_houses
from .paths import DATA, INPUTS, REGISTER_CSV
from .period import HOUSE_FILES, TOWN_FILES, standing_houses
from .register_entries import build_entries

IDS_FILE = DATA / "register-ids.json"
PREFIX = "BORRE-"
MAX_ADDRESS_DISTANCE = 4  # metres from the address point to the wall
KEY_ORDER = ("name", "title", "facts", "sources", "missing", "boxes", "colours", "address", "property", "id",
             "formerId", "basis")
CSV_COLUMNS = ("id", "navn", "adresse i dag", "gnr/bnr", "øst (UTM33)", "nord (UTM33)", "grunnlag",
               "det vi vet", "kilder", "det vi mangler")
BASIS_IN_NORWEGIAN = dict(drawn="tegnet", lidar="laser", map="kart", assumed="antatt", photo="foto")


def assign_ids(entries):
    """Give every entry its number, and save the list only when there are new entries."""
    # Without the list, all buildings would silently get new numbers, so a missing file is an error.
    ids = read_json(IDS_FILE)
    new_names = [entry["name"] for entry in entries if entry["name"] not in ids]
    numbers = [int(number.removeprefix(PREFIX)) for number in ids.values() if number.startswith(PREFIX)]
    next_number = max(numbers + [int(file.stem) for file in HOUSE_FILES.glob("*.json")]) + 1
    for number, name in enumerate(new_names, next_number):
        ids[name] = f"{PREFIX}{number:03d}"
    if len(set(ids.values())) != len(ids):
        raise ValueError("Two buildings have the same register number")
    if new_names:
        IDS_FILE.write_text(json.dumps(ids, ensure_ascii=False, indent=1), encoding="utf8", newline="\n")
        print("new in the register:", ", ".join(new_names))
    for entry in entries:
        entry["id"] = ids[entry["name"]]


def _distance_to_box(box, x, y):
    """Metres from a point to the walls of a house; 0 inside it."""
    dx, dy = x - box[0], y - box[1]
    cos, sin = np.cos(box[2]), np.sin(box[2])
    return np.hypot(max(0, abs(dx * cos + dy * sin) - box[3] / 2),
                    max(0, abs(-dx * sin + dy * cos) - box[4] / 2))


def add_addresses(entries):
    """Give houses today's address when the official address point is in or close to the house."""
    dwellings = [entry for entry in entries if not entry["outbuilding"]]
    closest = {}
    for address, x, y, property_number, _ in read_json(INPUTS / "addresses.json"):
        house = min(dwellings, key=lambda entry: _distance_to_box(entry["boxes"][0], x, y))
        distance = _distance_to_box(house["boxes"][0], x, y)
        if distance < MAX_ADDRESS_DISTANCE and distance < closest.get(house["name"], 9):
            closest[house["name"]] = distance
            house["address"], house["property"] = address, property_number


def _with_own_files(entries):
    """The register together with the houses that have files of their own, which take the place of older entries."""
    houses = [house for folder in [HOUSE_FILES, *TOWN_FILES] for house in standing_houses(folder)]
    numbers = {house["id"] for house in houses}
    for house in houses:
        house["boxes"] = [house["buildings"][0]["box"]]
    return sorted([entry for entry in entries if entry["id"] not in numbers] + houses, key=lambda entry: entry["id"])


def _write_csv(entries):
    """Write the list for people to read, in Norwegian and in the form Excel expects."""
    with open(REGISTER_CSV, "w", encoding="utf-8-sig", newline="") as file:
        writer = csv.writer(file, delimiter=";")
        writer.writerow(CSV_COLUMNS)
        for entry in entries:
            x, y = entry["boxes"][0][:2]
            writer.writerow([entry["id"], entry["title"], entry.get("address", ""), entry.get("property", ""),
                             round(x + ORIGIN_EAST), round(y + ORIGIN_NORTH),
                             BASIS_IN_NORWEGIAN[entry["basis"]], " ".join(entry["facts"]),
                             ", ".join(entry["sources"]), "; ".join(entry["missing"])])


def run():
    """Write data/register.json and husregister.csv, and add new houses to data/register-ids.json."""
    mounds = read_json(DATA / "scene.json")["mounds"]
    # a list of houses from before a double was found may still have both
    doubles = read_config("buildings")["duplicates"]
    houses = [house for house in load_houses() if house.get("name") not in doubles]
    entries = build_entries(houses, mounds, read_config("register-texts"))
    assign_ids(entries)
    add_addresses(entries)
    entries.sort(key=lambda entry: entry["id"])
    write_json(DATA / "register.json", [{key: entry[key] for key in KEY_ORDER if key in entry}
                                        for entry in entries])
    _write_csv(_with_own_files(entries))
    print(f"{len(entries)} in the register, {sum('address' in entry for entry in entries)} with an address")
