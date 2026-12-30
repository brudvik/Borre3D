# Houses of Skoppum with files of their own

One file for each house: `002.json` is `SKOPPUM-002`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another house.

Skoppum station (`SKOPPUM-001`) is in `register.json`, and is drawn by hand in `src/landmarks/skoppum-station.js`. It was
`BORRE-182` before the village got its own numbers. That number is kept as `formerId`, still leads to it, and is never
used again.

Simple houses from the map, which nobody has studied yet, have no number. The sources are described in
`../../docs/SOURCES-SKOPPUM.md`.
