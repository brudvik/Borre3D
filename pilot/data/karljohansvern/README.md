# Houses of Karljohansvern with files of their own

One file for each house: `001.json` is `KARLJOHANSVERN-001`. The files work like those described in
`../borre/README.md`. A new house gets the next free number, and a number is never used again for another house.

These are the buildings of the naval base and the yard in Horten, north of the canal. A few that were drawn earlier have
numbers in `../horten`. The ground is drawn in `../../pipeline/config/karljohansvern.json`. When a building is added or
moved, run the step again, so that nothing grows inside it: `python -m pipeline karljohansvern`. The sources, and what is
assumed, are in `../../docs/SOURCES-KARLJOHANSVERN.md`.
