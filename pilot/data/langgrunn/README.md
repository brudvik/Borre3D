# Houses of Langgrunn with files of their own

One file for each house: `001.json` is `LANGGRUNN-001`. The files work like those described in `../borre/README.md` and
`../aasgaardstrand/README.md`. A new house gets the next free number, and a number is never used again for another house.

These are the seamen's school at Langgrunn, which the navy had before, and the houses and halls around it. The land is
drawn in `../../pipeline/config/langgrunn.json`. When a building is added or moved, run the step again, so that nothing
grows inside it: `python -m pipeline langgrunn`. The sources, and what is assumed, are in
`../../docs/SOURCES-LANGGRUNN.md`.
