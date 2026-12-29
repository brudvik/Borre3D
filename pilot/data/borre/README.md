# Houses of Borre with files of their own

One file for each house: `222.json` is `BORRE-222`. The files work like those in `data/aasgaardstrand`, so that a house
can be changed, committed and merged without touching any other house, and without running the pipeline.

The numbers are shared with `register-ids.json`. A new house gets the next number that is free in both places, and a
number is never used again for another house. A file with a number that is also in `register.json` takes its place.

| Field                                                                                   | Meaning                                                                                                                                                       |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `title`, `facts`, `sources`, `missing`, `basis`, `colours`, `address`, `property` | As in `house-register.json`                                                                                                                                   |
| `from`, `to`, `buildings[].from`, `buildings[].to`                                      | When the house or the building came and went, if that is known: see [the period](../../docs/PERIOD.md)                                                        |
| `buildings`                                                                             | The buildings, the main house first                                                                                                                           |
| `buildings[].box`                                                                       | `[x, y, angle, length, width, eaves, ridge]`: the middle in metres from the origin, the angle counter-clockwise from east, and heights above the ground floor |
| `buildings[].shape`                                                                     | `gable`, `hip` or `flat`                                                                                                                                      |
| `buildings[].wall`, `roof`                                                              | A name from `house-types.js`, or a colour such as `#33363c`                                                                                                   |
| `buildings[].isOutbuilding`, `isOld`                                                    | Sheds and garages, and houses with small-paned windows                                                                                                        |
| `buildings[].drawn`                                                                     | True when the building is drawn by hand in `src/landmarks/`                                                                                                   |
| `buildings[].street`                                                                    | True for a shop drawn by hand that stands right by the street or a yard, so that no flowers grow along its walls                                              |
| `buildings[].base`                                                                      | Height of the ground floor above the sea. Without it, the house stands on the highest corner of the ground                                                    |
| `buildings[].parts`                                                                     | As in `house-parts.json`. `dormers` stand on the roof: `at`, `width`, `sill`, `eave`, `ridge`, `shape` (`gable` or `lean`), `back`, `features`                |
| `buildings[].walls`                                                                     | Windows and doors on `l1`, `l-1`, `g1` and `g-1`, as in `facades.json`                                                                                        |
| `garden.fences`                                                                         | `[line, kind, height]`, where the kind is `boards`, `pickets`, `rail`, `grey`, `dark`, `masonry` or `stone`                                                   |
| `garden.hedges`                                                                         | `[line, height, width]`                                                                                                                                       |
| `garden.flagpoles`                                                                      | `[x, y, height]`                                                                                                                                              |
| `garden.hotbeds`                                                                        | `[x, y, angle, length, rows]`: rows of frames under glass, where `rows` are the distances of the rows from the middle, to the left                            |
| `garden.glasshouses`                                                                    | `[[x, y], [x, y], width, whitewashed]`: a greenhouse from end to end, and the share of its roof that is whitewashed                                           |
| `garden.trees`                                                                          | `[species, x, y, height]`                                                                                                                                     |
| `garden.bushes`                                                                         | `[species, x, y, height]`: `bush`, `whiteBush`, `fruit` or `blossom`, planted with the bushes around Kirkebakken                                              |
| `garden.flowers`                                                                        | `[name, x, y, size]`: flowers known from a source, with a name from `flower-pictures.js`                                                                      |
| `garden.level`                                                                          | `[height, edge]`: ground that was levelled, and its height above the sea                                                                                      |
| `garden.clear`                                                                          | Edges `[[x, y], …]` where trees from the measurements of our time are left out                                                                                |
| `replaces`                                                                              | Places `[x, y]` of simple houses from today's map that were not there by 1964                                                                                 |

Side `l1` is to the right when you look along the angle, and `g1` is the gable the angle points to.
