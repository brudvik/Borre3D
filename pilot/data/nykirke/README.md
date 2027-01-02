# Houses at Nykirke with files of their own

One file for each house: `001.json` is `NYKIRKE-001`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another
house.

The folder covers the village with the station, the church and the school, the farms from Borrevannet to Breiangen,
and the land around Kopstadkrysset. `NYKIRKE-001` is Solhøiden Turisthytte on the hill towards Skoppum, and `002` to
`011` are the houses around it. The windows, the porch, the terrace and the back of the hotel are drawn by hand in
`src/landmarks/solhoiden.js`, and the platform and the barriers of the station in `src/railway/nykirke-station.js`.

The land is drawn in `../../pipeline/config`: `nykirke.json`, `kopstad.json`, `vikveien.json`, `borrevannet.json`,
`skogland.json`, and `solhoiden.json` around the hotel. When a house file is added or moved, run the step again, so
that nothing grows inside the house: `python -m pipeline nykirke`, or `solhoiden` by the hotel. The sources, and what
is assumed, are in `../../docs/SOURCES-NYKIRKE.md`, and those of the hotel in `../../docs/SOURCES-HOTELS.md`.
