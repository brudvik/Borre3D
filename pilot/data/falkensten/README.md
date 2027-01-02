# Houses at Falkensten with files of their own

One file for each house: `001.json` is `FALKENSTEN-001`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another house.

The folder covers the land from Nordre Vegge and Åsen in the west, along Kotterød and Øvre Mølle, to the estate by the
mill pond, the shop in the bend and the houses along the road to Horten. The farm buildings of the estate burnt on 5
December 1963: they are `FALKENSTEN-001` with `to`, and the ruin that stood there in May 1964 is `FALKENSTEN-002`.

The land around them is drawn in `../../pipeline/config/falkensten.json`. When a house file is added or moved, run the
step again, so that nothing grows inside the house: `python -m pipeline nykirke`. The sources, and what is assumed, are
in `../../docs/SOURCES-FALKENSTEN.md`.
