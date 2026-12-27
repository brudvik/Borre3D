"""Downloads images from the National Library of Norway in full resolution.

Reads nb_metadata.json and writes katalog_nasjonalbiblioteket.csv. Files that exist are skipped, so it can be
run again. Usage: python fetch_national_library_images.py [list-only]
"""
import collections
import csv
import json
import pathlib
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
CORE_PLACES = ("Kirkebakken", "Borre", "Vold", "Prestegården", "Semb", "Tveiten")
CATALOGUE_ONLY = ("90", "kun-katalog")
LETTERS = (("æ", "ae"), ("ø", "o"), ("å", "a"), ("Æ", "Ae"), ("Ø", "O"), ("Å", "A"))
IMAGE_URL = "https://www.nb.no/services/image/resolver/{urn}/full/full/0/native.jpg"


def clean_title(title):
    """A title as part of a file name."""
    title = title.replace("Widerøe Flyveselskaps flyfoto fra Horten kommune", "").strip(" :.")
    for letter, replacement in LETTERS:
        title = title.replace(letter, replacement)
    return re.sub(r"[^A-Za-z0-9]+", "-", title).strip("-")[:60] or "uten-tittel"


def short_number(urn):
    """The last part of the identifier, which tells the images apart."""
    parts = urn.split("_")
    return parts[-1] if re.fullmatch(r"\d{5,}", parts[-1]) else "-".join(parts[-2:])


def _place_string(metadata):
    """The place in the form country;county;municipality;place."""
    return (metadata.get("geographic") or {}).get("placeString", "")


def _plan_aerial(title, place):
    """Priority and folder for a Widerøe photo; the nearest places come first."""
    places = [part.strip() for part in place.split(",")]
    folder = "01_fritt_public-domain/nb_wideroe_skraafoto/"
    if "Kirkebakken" in title:
        return "00", folder + "kirkebakken"
    if any(name in CORE_PLACES for name in places) or "Borre" in title:
        return "01", folder + "borre-kjerne"
    if "Horten" in places or not place:
        return CATALOGUE_ONLY
    return "05", folder + "omegn"


def plan(item):
    """Priority and folder for an image, or None when it is not from the area."""
    metadata = item["metadata"]
    title, area = metadata.get("title", ""), _place_string(metadata)
    if not ("Vestfold;Horten" in area or "Vestfold;Borre" in area or "Borre" in title):
        return None
    parts = area.split(";")
    place = parts[3] if len(parts) > 3 else ""
    if "Fjellanger" in title:
        return CATALOGUE_ONLY
    if "Widerøe" in str(metadata.get("creators")) or "Widerøe" in title:
        return _plan_aerial(title, place)
    if item["accessInfo"].get("license") == "ccby":
        if re.search("eksteriør|vindu", title):
            return "03", "02_fritt_med_kreditering_CC-BY/nb_riksantikvaren_olden"
        return CATALOGUE_ONLY
    is_local = "Borre" in title or "Borre" in place or "Semb" in title or "Kirkebakken" in title
    if is_local and not re.search("utsmykning|Interiør|interiør|middelalderskulptur", title):
        return "02", "01_fritt_public-domain/nb_bakkefoto_og_postkort"
    return CATALOGUE_ONLY


def catalogue_row(item):
    """One catalogue row, or None. The Norwegian column names are used by build_gallery.py."""
    planned = plan(item)
    if not planned:
        return None
    priority, folder = planned
    metadata, access = item["metadata"], item["accessInfo"]
    title, urn = metadata.get("title", ""), (metadata.get("identifiers") or {}).get("urn", "")
    date = metadata.get("dateCreated") or "ukjent"
    file = ""
    if priority != "90" and urn:
        file = f"{folder}/{date}_{clean_title(title)}_{short_number(urn)}.jpg"
    return dict(prio=priority, fil=file, tittel=title, dato=date,
                fotograf="; ".join(metadata.get("creators") or []), sted=_place_string(metadata),
                lisens_hos_NB=access.get("license"), tilgang=access.get("viewability"), urn=urn,
                side="https://www.nb.no/items/" + item["id"])


def download(row):
    """Download one image unless it exists."""
    path = ROOT / row["fil"]
    if path.exists() and path.stat().st_size > 5000:
        return "exists"
    path.parent.mkdir(parents=True, exist_ok=True)
    problem = None
    for attempt in range(4):
        try:
            request = urllib.request.Request(IMAGE_URL.format(urn=row["urn"]),
                                             headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(request, timeout=90).read()
            if data[:2] != b"\xff\xd8":
                raise ValueError("not a JPEG")
            # Written under another name first, so a broken download never looks finished.
            partial = path.with_suffix(".del")
            partial.write_bytes(data)
            partial.replace(path)
            return "ok"
        except Exception as error:
            problem = error
            time.sleep(3 * (attempt + 1))
    print("FAILED", row["fil"], problem, flush=True)
    return "failed"


def main():
    """Write the catalogue and download the images."""
    items = json.loads((HERE / "nb_metadata.json").read_text(encoding="utf8")).values()
    rows = [row for row in map(catalogue_row, items) if row]
    rows.sort(key=lambda row: (row["prio"], row["fil"], row["dato"]))
    with open(ROOT / "katalog_nasjonalbiblioteket.csv", "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, rows[0].keys(), delimiter=";")
        writer.writeheader()
        writer.writerows(rows)
    jobs = [row for row in rows if row["fil"]]
    if len({row["fil"].lower() for row in jobs}) != len(jobs):
        raise ValueError("Two images would get the same file name")
    print(collections.Counter(row["fil"].rsplit("/", 1)[0] for row in jobs),
          "catalogue only", len(rows) - len(jobs), flush=True)
    if "list-only" in sys.argv:
        return
    results = collections.Counter()
    with ThreadPoolExecutor(4) as pool:
        for number, result in enumerate(pool.map(download, jobs), 1):
            results[result] += 1
            if number % 50 == 0:
                print(number, dict(results), flush=True)
    print("done:", dict(results))


if __name__ == "__main__":
    main()
