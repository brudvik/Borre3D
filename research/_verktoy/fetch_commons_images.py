"""Downloads the relevant images from Wikimedia Commons into one folder for each kind of licence.

Reads commons_metadata.json from find_commons_images.py and writes katalog_commons.csv. Files that exist are
skipped, so it can be run again.
"""
import csv
import html
import json
import pathlib
import re
import time
import urllib.request

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
HEADERS = {"User-Agent": "Borre3D-research/1.0"}
WANTED = re.compile(
    r"borre|kirkebakken|Midtgard Historic|Meadow in Borre|FV325|Steinbrygga|Stenbrygga|Field in Fjugstad"
    r"|Skoppum|Granly|Towards Bastøy|Eiketrær|Cloady|At the sea|double sun|rocks \(118|forrest|skisse"
    r"|Horten station and downtown|Kjøsterudgården|Eyde 1866-1940 Mausoleum|T0?78|EYDE", re.I)
UNWANTED = re.compile(
    r"Møn|moen|Interior|Borrekors|Borre Cross|Quisling|markering for|Rikshird|NS pinse|dåpsengel"
    r"|Harald Borre|Bilskilt|Varebil|Historisk Museum|brikkev|Golf|John William|\(Interior|Kumlokk"
    r"|Eckersberg|Jens Bjelke|Midgardsblot|skilt", re.I)
ASCII_LETTERS = str.maketrans({"æ": "ae", "ø": "o", "å": "a", "Æ": "Ae", "Ø": "O", "Å": "A"})
IMAGE_SUFFIXES = (".jpg", ".jpeg", ".png", ".gif", ".webp")
MAX_WIDTH = 1920


def is_relevant(image):
    """Whether the title is about Borre. Latitude 54.9 is Borre on the Danish island Møn."""
    title = image["t"][5:]
    return (image["mime"].startswith("image/") and WANTED.search(title) and not UNWANTED.search(title)
            and not image["lat"].startswith("54.9"))


def licence_folder(licence):
    """The folder for a licence."""
    if licence == "No restrictions":
        return "03_uavklart_sjekk_foer_bruk/commons_flickr_ingen-kjente-begrensninger"
    if licence in ("Public domain", "CC0"):
        return "01_fritt_public-domain/commons"
    if "SA" in licence:
        return "02b_fritt_med_kreditering_og_samme_lisens_CC-BY-SA/commons"
    if licence.startswith("CC BY"):
        return "02_fritt_med_kreditering_CC-BY/commons"
    return "03_uavklart_sjekk_foer_bruk/commons"


def catalogue_row(image):
    """One row of the catalogue. The Norwegian column names are used by build_gallery.py."""
    title = image["t"][5:]
    name = pathlib.Path(re.sub(r"[^A-Za-z0-9.()-]+", "_", title.translate(ASCII_LETTERS)))
    file = f"{licence_folder(image['lic'])}/{name.stem[:90]}_0{name.suffix.lower()}".replace("_0.", ".")
    author = html.unescape(re.sub("<[^>]*>", "", image["art"])).strip()[:120]
    return dict(fil=file, tittel=title, dato=re.sub("<[^>]*>", "", image["d"]), fotograf=author,
                lisens=image["lic"], lisens_url=image["licurl"], bredde=image["w"], hoyde=image["h"],
                lat=image["lat"], lon=image["lon"], side=image["side"], url=image["u"])


def make_names_unique(rows):
    """Number the files that would otherwise get the same name."""
    seen = {}
    for row in rows:
        key = row["fil"].lower()
        seen[key] = seen.get(key, 0) + 1
        if seen[key] > 1:
            path = pathlib.PurePosixPath(row["fil"])
            row["fil"] = f"{path.parent}/{path.stem}_{seen[key]}{path.suffix}"


def download_url(row):
    """Wikimedia asks for standard widths instead of originals (w.wiki/GHai)."""
    url = row["url"].split("?")[0]
    if int(row["bredde"]) <= MAX_WIDTH:
        return url
    site, path = url.split("/commons/")
    name = path.rsplit("/", 1)[1]
    suffix = "" if name.lower().endswith(IMAGE_SUFFIXES) else ".jpg"
    return f"{site}/commons/thumb/{path}/{MAX_WIDTH}px-{name}{suffix}"


def download(row):
    """Download one file unless it exists. Returns whether the file is there afterwards."""
    path = ROOT / row["fil"]
    if path.exists():
        return True
    path.parent.mkdir(parents=True, exist_ok=True)
    problem = None
    for attempt in range(5):
        try:
            request = urllib.request.Request(download_url(row), headers=HEADERS)
            data = urllib.request.urlopen(request, timeout=90).read()
            # Written under another name first, so a broken download never looks finished.
            partial = path.with_suffix(".del")
            partial.write_bytes(data)
            partial.replace(path)
            time.sleep(2)
            return True
        except Exception as error:
            problem = error
            time.sleep(20 * (attempt + 1))
    print("FAILED", row["tittel"][:60], problem, flush=True)
    time.sleep(2)
    return False


def main():
    """Write the catalogue and download the files."""
    images = json.loads((HERE / "commons_metadata.json").read_text(encoding="utf8"))
    rows = [catalogue_row(image) for image in images if is_relevant(image)]
    make_names_unique(rows)
    for row in rows:
        exists = (ROOT / row["fil"]).exists()
        row["nedlastet_versjon"] = "original finnes paa url" if exists else download_url(row)
    with open(ROOT / "katalog_commons.csv", "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, rows[0].keys(), delimiter=";")
        writer.writeheader()
        writer.writerows(rows)
    print(len(rows), flush=True)
    print("done:", sum(download(row) for row in rows), "of", len(rows))


if __name__ == "__main__":
    main()
