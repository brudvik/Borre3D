"""Downloads images with a free licence from DigitaltMuseum, sorted by licence.

Reads dimu_treff.txt (id|title|place|licence|owner|photo|image, one hit on each line) and writes
katalog_digitaltmuseum.csv. Images without a free licence are only listed with a link.
"""
import csv
import pathlib
import re
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
# Places with similar names elsewhere in Norway, and things that are not pictures of the area.
UNWANTED = re.compile(r"Brumunddal|Ringsaker|Furnes|Lilleøen|Larvik|Kristiansund|Skien|Stempelkatalog"
                      r"|Navneduk|Svarstad")
ALWAYS_WANTED = re.compile(r"Borre stasjon|Skoppum stasjon")
WANTED = re.compile(r"Borre|Horten|Skoppum|Nykirke", re.I)
COLUMNS = "fil tittel sted eier lisens side bilde".split()


def licence_folder(licence):
    """The folder for a licence, or an empty text when the image must not be downloaded."""
    if "PDM" in licence:
        return "01_fritt_public-domain/digitaltmuseum"
    if "NC" in licence:
        return "04_begrenset_ikke-kommersiell/digitaltmuseum"
    if "BY-SA" in licence:
        return "02b_fritt_med_kreditering_og_samme_lisens_CC-BY-SA/digitaltmuseum"
    return ""


def parse_hit(line):
    """One catalogue row, or None for a hit that is not about the area."""
    fields = line.rstrip("\n").split("|")
    if len(fields) < 7:
        return None
    number, title, place, licence_text, owner, _, image = fields[:7]
    title = re.sub(r"\s*(Fotografi, \d.*|Legg til Fjern.*)$", "", title).strip()
    if UNWANTED.search(line) and not ALWAYS_WANTED.search(line) or not WANTED.search(title + place):
        return None
    match = re.search(r"CC [A-Z-]+(?: [A-Z-]+)?", licence_text)
    if match:
        licence = match.group(0)
    else:
        licence = "Opphavsrett" if "Opphavsrett" in licence_text else "ikke oppgitt i treffet"
    folder = licence_folder(licence)
    name = re.sub(r"[^\wæøåÆØÅ]+", "-", title)[:70].strip("-") + "_" + number + ".jpg"
    return [f"{folder}/{name}" if folder else "", title, place, owner, licence,
            "https://digitaltmuseum.no/" + number, "https://ems.dimu.org/image/" + image]


def download(row):
    """Download one image unless it exists, and correct the file name when it is a WebP image."""
    if not row[0]:
        return "link only"
    path = ROOT / row[0]
    path.parent.mkdir(parents=True, exist_ok=True)
    for candidate in (path, path.with_suffix(".webp")):
        if candidate.exists():
            row[0] = candidate.relative_to(ROOT).as_posix()
            return "ok"
    try:
        request = urllib.request.Request(row[6], headers={"User-Agent": "Borre3D-research/1.0"})
        data = urllib.request.urlopen(request, timeout=40).read()
        if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
            path = path.with_suffix(".webp")
            row[0] = path.relative_to(ROOT).as_posix()
        elif data[:2] != b"\xff\xd8":
            return "FAILED unknown format " + row[5]
        path.write_bytes(data)
        return "ok"
    except Exception as error:
        return f"FAILED {error} {row[5]}"


def main():
    """Download the images and write the catalogue."""
    with open(HERE / "dimu_treff.txt", encoding="utf8") as file:
        rows = [row for row in map(parse_hit, file) if row]
    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(download, rows))
    for row, result in zip(rows, results):
        if result.startswith("FAILED"):
            print(result)
            row[0] = ""
    with open(ROOT / "katalog_digitaltmuseum.csv", "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.writer(file, delimiter=";")
        writer.writerow(COLUMNS)
        writer.writerows(rows)
    print(len(rows), Counter((row[4], bool(row[0])) for row in rows))


if __name__ == "__main__":
    main()
