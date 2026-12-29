"""Every folder the pipeline reads from or writes to, relative to the repository root."""
from pathlib import Path

PILOT = Path(__file__).resolve().parents[1]
REPO = PILOT.parent

# Hand-made measurements and texts, and small calibrated inputs. Both are committed.
CONFIG = PILOT / "pipeline" / "config"
INPUTS = PILOT / "pipeline" / "inputs"

# Intermediate results (not committed) and the finished files the web page is built from.
WORK = PILOT / "work"
DATA = PILOT / "data"

# The house list for people to read. It is in Norwegian, like the web page.
REGISTER_CSV = PILOT / "husregister.csv"

# Collected archive material (not committed, see research/README.md).
RESEARCH = REPO / "research"
OBLIQUE_PHOTOS = RESEARCH / "01_fritt_public-domain/nb_wideroe_skraafoto/kirkebakken"
TERRAIN_MODELS = RESEARCH / "02_fritt_med_kreditering_CC-BY/kartverket_terreng"
OSM_EXTRACT = RESEARCH / "02c_ODbL_openstreetmap/osm_borre_bygninger_veier_jernbane.json"
OSM_AASGAARDSTRAND = RESEARCH / "02c_ODbL_openstreetmap/osm_borre_asgardstrand_sor.json"
AERIAL_SCREENSHOTS = RESEARCH / "02d_fritt_mot_kreditering_norgeibilder"
FACEBOOK_PHOTOS = RESEARCH / "03_facebook_du-vet-du-kommer-fra-borre"
