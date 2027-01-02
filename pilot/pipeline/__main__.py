"""Runs the pipeline: ``python -m pipeline all`` or ``python -m pipeline <step> [<step> ...]``.

Run it from the ``pilot`` folder. The steps are always run in the order below, since most of them read what
earlier steps wrote to ``work``. ``all`` takes about a minute.
"""
import argparse
import importlib
import time

from .paths import DATA, WORK

# Step name, module, and what the step makes.
STEPS = [
    ("buildings", "buildings", "all houses, and data/buildings.json"),
    ("roads", "road_mask", "data/road-mask-near.jpg"),
    ("road-lines", "road_lines", "data/roads.json, where the cars drive"),
    ("vegetation", "vegetation_1964", "trees and bushes outside the 1960 photos"),
    ("ground-near", "ground_near", "the ground texture around Kirkebakken"),
    ("north-fields", "north_fields", "the fields north of the railway in the 1960 photos"),
    ("pictures", "pictures", "the memorial, the church windows and the 1960 photo"),
    ("church-pictures", "church_pictures", "data/church, the altarpiece and other things in the church"),
    ("surfaces", "surfaces", "data/surfaces, photographed wood, tiles, stone and bark"),
    ("train-sound", "train_sound", "data/sounds, the whistle and the rolling train"),
    ("nature-sound", "nature_sound", "data/sounds, the bell, wind, birds and footsteps"),
    ("harbour-sound", "harbour_sound", "data/sounds, the sea, the gulls and the ropes"),
    ("bus-sound", "bus_sound", "data/sounds, the engine of the bus"),
    ("scene", "scene", "terrain, plants and objects of the near area"),
    ("park", "park", "Borreparken, Steinbrygga, the lake and data/road-mask-park.jpg"),
    ("landscape", "landscape", "data/scene.json and the finished ground textures"),
    ("horten-town", "horten_town", "the town between Torget in Horten and the ferry, in the scene that is there"),
    ("main-road", "main_road", "the ground by the railway before today's main road, in the scene that is there"),
    ("town-looks", "town_looks", "colours and roofs of houses in Horten after a photo, in the scene that is there"),
    ("moss", "moss", "data/east.json, the other side of the fjord, where the ferry goes"),
    ("scrub", "aasgaardstrand_scrub", "data/scrub.json, the overgrown slopes in Åsgårdstrand"),
    ("verges", "verges", "data/road-mask-park.jpg and data/verges.json, what grows along the road to Steinbrygga"),
    ("skoppum", "skoppum", "data/skoppum-land.json and the ground textures of Skoppum"),
    ("bastoy", "bastoy", "data/bastoy-land.json and the ground textures of Bastøy and the skerries"),
    ("lystlunden", "lystlunden", "data/lystlunden-land.json and the ground textures of Lystlunden and the canal"),
    ("fyllinga", "fyllinga", "the two sunken gun places at Fyllinga, in data/lystlunden-land.json"),
    ("hospital", "hospital", "data/hospital-land.json and the ground textures around Horten sykehus"),
    ("folk-school", "folk_school", "data/folk-school-land.json and the ground textures around Horten folkeskole"),
    ("brewery", "brewery", "data/brewery-land.json and the ground textures around Horten Bryggeri"),
    ("semb", "semb", "data/semb-land.json and the ground textures around Semb hovedgård"),
    ("glenne", "glenne", "data/glenne-land.json and the ground textures from Glenne to Gannestad"),
    ("solhoiden", "solhoiden", "data/solhoiden-land.json and the ground textures around Solhøiden"),
    ("apenes", "apenes", "data/apenes-land.json and the ground texture around the petrol station at Apenes"),
    ("langgrunn", "langgrunn", "data/langgrunn-land.json and the ground textures around the seamen's school"),
    ("birkely", "birkely", "data/birkely-land.json and the ground texture around the cottages by Birkelyveien"),
    ("steinsnes", "steinsnes", "data/steinsnes-land.json and the ground textures at Steinsnes and Rørestrand"),
    ("karljohansvern", "karljohansvern", "data/karljohansvern-land.json and the ground textures at the naval base"),
    ("islands", "islands", "data/islands-land.json and the ground textures of Løvøya and the other islands"),
    ("adal", "adal", "data/adal-land.json and the ground textures of the valley from Skoppum to Dal"),
    ("skoppum_north", "skoppum_north", "data/skoppum-north-land.json and the ground textures north of Skoppum"),
    ("south_shore", "south_shore", "data/south-shore-land.json and the ground textures south of Steinbrygga"),
    ("kjaer", "kjaer", "data/kjaer-land.json and the ground textures between Raveien and Åsgårdstrand"),
    ("nykirke", "nykirke", "the ground from Nykirke and Kopstad to Falkensten and Vikveien, in four files"),
    ("pump-bay", "pump_bay", "the bay of Borrevannet by the waterworks, in data/borrevannet-land.json and the scene"),
    ("churchyard", "churchyard", "data/churchyard.json, the graves around Borre church"),
    ("old-oaks", "old_oaks", "data/old-oaks.json, the oldest oaks as they were in 1964"),
    ("register", "register", "data/register.json and husregister.csv"),
]


def main():
    """Read the command line and run the chosen steps in order."""
    overview = "\n".join(f"  {name:15} {purpose}" for name, _, purpose in STEPS)
    parser = argparse.ArgumentParser(prog="python -m pipeline", epilog=f"steps, in order:\n{overview}",
                                     description="Makes the files in pilot/data.",
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("steps", nargs="+", metavar="step", choices=["all", *(step[0] for step in STEPS)],
                        help='one or more step names, or "all"')
    chosen = parser.parse_args().steps
    WORK.mkdir(parents=True, exist_ok=True)
    DATA.mkdir(parents=True, exist_ok=True)
    for name, module, _ in STEPS:
        if "all" in chosen or name in chosen:
            print(f"== {name}", flush=True)
            start = time.perf_counter()
            importlib.import_module(f".{module}", __package__).run()
            print(f"   done in {time.perf_counter() - start:.0f} s", flush=True)


if __name__ == "__main__":
    main()
