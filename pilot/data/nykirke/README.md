# Houses at Nykirke with files of their own

One file for each house: `001.json` is `NYKIRKE-001`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another house.

So far these are only Solhøiden Turisthytte (`NYKIRKE-001`) on the hill between Skoppum and Nykirke, and the houses and
cabins around it. The windows, the porch, the terrace and the back of the hotel are drawn by hand in
`src/landmarks/solhoiden.js`.

The land around them is drawn in `../../pipeline/config/solhoiden.json`. When a house file is added or moved, run the
step again, so that nothing grows inside the house: `python -m pipeline solhoiden`. The sources, and what is assumed, are
in `../../docs/SOURCES-HOTELS.md`.
