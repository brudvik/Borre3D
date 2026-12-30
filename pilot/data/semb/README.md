# Houses of Semb with files of their own

One file for each house: `001.json` is `SEMB-001`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another house.

These are Semb hovedgård by Borrevannet, with its farm buildings, and the farms Midtre and Søndre Semb. The main house
(`SEMB-001`), the great barn (`SEMB-002`), the storehouse (`SEMB-003`) and the park are drawn by hand in `src/semb`. The other houses there without a number are simple ones from the map.

The land around them is drawn in `../../pipeline/config/semb.json`. When a house file is added or moved, run the step
again, so that nothing grows inside the house: `python -m pipeline semb`. The sources, and what is assumed, are in
`../../docs/SOURCES-SEMB.md`.
