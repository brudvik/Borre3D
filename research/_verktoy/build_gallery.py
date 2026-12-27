"""Makes thumbnails, katalog_samlet.csv and the gallery index.html from all images in the licence folders.

Can be run again; thumbnails that exist are kept. The page itself is in gallery_template.html.
"""
import csv
import hashlib
import json
import pathlib
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = pathlib.Path(__file__).resolve().parent.parent
THUMBNAILS = ROOT / "_miniatyrer"
TEMPLATE = pathlib.Path(__file__).with_name("gallery_template.html")
COLUMNS = "fil tittel dato fotograf lisens side kilde".split()
IMAGE_SUFFIXES = (".jpg", ".jpeg", ".png", ".webp")
UNKNOWN = "UKJENT"


def make_thumbnail(file):
    """Return the file, the name of its thumbnail and an error message (empty when it went well)."""
    thumbnail = THUMBNAILS / (hashlib.md5(file.encode()).hexdigest()[:16] + ".jpg")
    if not thumbnail.exists():
        try:
            image = Image.open(ROOT / file)
            image.draft("RGB", (400, 400))
            image = image.convert("RGB")
            image.thumbnail((360, 360))
            image.save(thumbnail, quality=78)
        except Exception as error:
            return file, "", str(error)
    return file, thumbnail.name, ""


def read_catalogue(name):
    """The rows of one of the catalogues as dictionaries."""
    with open(ROOT / name, encoding="utf-8-sig") as file:
        return list(csv.DictReader(file, delimiter=";"))


def collect_metadata():
    """Title, date, photographer, licence, web page and source for every file in the catalogues."""
    metadata = {}
    for row in read_catalogue("katalog_nasjonalbiblioteket.csv"):
        if row["fil"]:
            licence = row["lisens_hos_NB"]
            licence = "Falt i det fri (NB)" if "publicdomain" in licence.lower() else licence
            metadata[row["fil"].replace("\\", "/")] = (row["tittel"], row["dato"], row["fotograf"], licence,
                                                       row["side"], "Nasjonalbiblioteket")
    for row in read_catalogue("katalog_commons.csv"):
        metadata[row["fil"]] = (row["tittel"], row["dato"], row["fotograf"], row["lisens"], row["side"],
                                "Wikimedia Commons")
    for row in read_catalogue("katalog_digitaltmuseum.csv"):
        if row["fil"]:
            metadata[row["fil"]] = (row["tittel"], "", "", row["lisens"], row["side"],
                                    "DigitaltMuseum / " + row["eier"])
    return metadata


def guess_metadata(file):
    """Metadata for files that are in no catalogue; most of them are maps from Kartverket."""
    if "norgeibilder" in file:
        licence = "©norgeibilder.no (kreditering)"
    elif "terreng" in file:
        licence = "CC BY 4.0 ©Kartverket"
    elif "historiske_kart" in file:
        licence = "Falt i det fri"
    else:
        licence = UNKNOWN
    return pathlib.Path(file).stem, "", "Kartverket", licence, "", "Kartverket"


def main():
    """Write the thumbnails, the joint catalogue and the gallery."""
    THUMBNAILS.mkdir(exist_ok=True)
    metadata = collect_metadata()
    files = [path.relative_to(ROOT).as_posix() for folder in sorted(ROOT.glob("0*"))
             for path in sorted(folder.rglob("*")) if path.suffix.lower() in IMAGE_SUFFIXES]
    with ProcessPoolExecutor(6) as pool:
        thumbnails = list(pool.map(make_thumbnail, files, chunksize=8))
    rows = [[file, *(metadata.get(file) or guess_metadata(file)), name] for file, name, _ in thumbnails]
    with open(ROOT / "katalog_samlet.csv", "w", newline="", encoding="utf-8-sig") as output:
        writer = csv.writer(output, delimiter=";")
        writer.writerow(COLUMNS)
        writer.writerows(row[:7] for row in rows)
    # "</" would end the script element that holds the list.
    images = json.dumps(rows, ensure_ascii=False).replace("</", "<\\/")
    page = TEMPLATE.read_text(encoding="utf8").replace("/*IMAGES*/", images)
    (ROOT / "index.html").write_text(page, encoding="utf8")
    print(len(rows), "images; without metadata:", [row[0] for row in rows if row[4] == UNKNOWN],
          "errors:", [(file, error) for file, _, error in thumbnails if error])


if __name__ == "__main__":
    main()
