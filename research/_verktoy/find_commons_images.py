"""Finds images of Borre on Wikimedia Commons and saves what is known about them in commons_metadata.json."""
import json
import pathlib
import time
import urllib.parse
import urllib.request

HERE = pathlib.Path(__file__).parent
HEADERS = {"User-Agent": "Borre3D-research/1.0"}
API = "https://commons.wikimedia.org/w/api.php?"
PLACES = ((59.3828, 10.4613), (59.405, 10.43), (59.36, 10.46))
SEARCHES = ["Borre kirke", "Borrehaugene", "Borre church Horten", "Borre Horten flyfoto",
            "Borre mound cemetery", "Borre prestegård", "Midgard vikingsenter", "Borrevannet",
            "Widerøe Horten", "Horten aerial", "Borre Vestfold"]
TITLES_PER_REQUEST = 40


def query(**parameters):
    """Ask the Commons API, with a few retries. Returns an empty result if it keeps failing."""
    url = API + urllib.parse.urlencode(dict(parameters, format="json"))
    problem = None
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers=HEADERS)
            answer = json.load(urllib.request.urlopen(request, timeout=40))
            if "query" in answer:
                return answer["query"]
            problem = answer
        except Exception as error:
            problem = error
        time.sleep(2 * (attempt + 1))
    print("empty or failed", str(problem)[:200])
    return {}


def find_titles():
    """Titles of files near Borre, and of files that match the searches."""
    titles = set()
    for latitude, longitude in PLACES:
        found = query(action="query", list="geosearch", gscoord=f"{latitude}|{longitude}", gsradius=3500,
                      gsnamespace=6, gslimit=500)
        titles.update(item["title"] for item in found.get("geosearch", []))
    for text in SEARCHES:
        found = query(action="query", list="search", srsearch=text, srnamespace=6, srlimit=100)
        titles.update(item["title"] for item in found.get("search", []))
    return sorted(titles)


def describe(page):
    """The fields that fetch_commons_images.py needs. The short keys are the format of the saved file."""
    info = page["imageinfo"][0]

    def field(name):
        """One metadata field as text, empty when it is missing."""
        return str(info["extmetadata"].get(name, {}).get("value", ""))

    return dict(t=page["title"], u=info["url"], w=info["width"], h=info["height"], mime=info["mime"],
                lic=field("LicenseShortName"), licurl=field("LicenseUrl"), art=field("Artist"),
                d=field("DateTimeOriginal"), side=info["descriptionurl"], desc=field("ImageDescription"),
                lat=field("GPSLatitude"), lon=field("GPSLongitude"))


def main():
    """Search, look up every file and save the result."""
    titles = find_titles()
    images = []
    for start in range(0, len(titles), TITLES_PER_REQUEST):
        found = query(action="query", titles="|".join(titles[start:start + TITLES_PER_REQUEST]),
                      prop="imageinfo", iiprop="url|size|extmetadata|mime")
        images += [describe(page) for page in found.get("pages", {}).values() if "imageinfo" in page]
    with open(HERE / "commons_metadata.json", "w", encoding="utf8") as file:
        json.dump(images, file, ensure_ascii=False, indent=1)
    print(len(images))
    for image in images:
        print(ascii(image["t"][5:80]), image["lic"], image["w"], ascii(image["d"][:10]), image["lat"][:7],
              image["lon"][:7], sep="|")


if __name__ == "__main__":
    main()
