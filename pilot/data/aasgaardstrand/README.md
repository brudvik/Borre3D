# The houses of Åsgårdstrand

One file for each house: `001.json` is `AASGAARDSTRAND-001`. A house can then be changed, committed and merged without
touching any other house. The build script gathers the files, and the model adds them to the register of houses. A number
is never used again for another house.

| Field | Meaning |
| --- | --- |
| `id`, `title`, `facts`, `sources`, `missing`, `basis`, `colours`, `address`, `property` | As in `house-register.json` |
| `buildings` | The buildings, the main house first |
| `buildings[].box` | `[x, y, angle, length, width, eaves, ridge]`: the middle in metres from the origin, the angle counter-clockwise from east, and heights above the ground floor |
| `buildings[].shape` | `gable`, `hip` or `flat` |
| `buildings[].wall`, `roof` | A name from `house-types.js`, or a colour such as `#33363c` |
| `buildings[].isOutbuilding`, `isOld` | Sheds and garages, and houses with small-paned windows |
| `buildings[].drawn` | True when the building is drawn by hand in `src/landmarks/` |
| `buildings[].base` | Height of the ground floor above the sea. Without it, the house stands on the highest corner of the ground |
| `buildings[].parts` | As in `house-parts.json`. `dormers` stand on the roof: `at`, `width`, `sill`, `eave`, `ridge`, `shape` (`gable` or `lean`), `back`, `features`. `belfry` is a turret with a bell, in metres along the ridge from the middle. `hood` is a carved gable top: `side` (1 or -1), `half` and `out` |
| `buildings[].walls` | Windows and doors on `l1`, `l-1`, `g1` and `g-1`, as in `facades.json` |
| `garden.fences` | `[line, kind, height]`, where the kind is `boards`, `pickets`, `rail`, `grey`, `masonry`, `stone` or `capped`: pickets on a wall that holds back the garden, with the top of the wall above the sea as a fourth value |
| `garden.hedges` | `[line, height, width]` |
| `garden.flagpoles` | `[x, y, height]` |
| `garden.goals` | Football goals: `[x, y, angle of the goal line]`. The pitch is on the right of it |
| `garden.pumps` | Petrol pumps: `[x, y, angle]`. The dial is on the right |
| `garden.bellFrames` | Bells in a frame on the ground: `[x, y, angle of the ridge]` |
| `garden.bushes` | `[kind, x, y, height]`, with the kinds of `src/vegetation/shrubs.js`. Young fruit trees are `broadleaf` |
| `garden.beds` | `[line, width]`: shrubs in soil inside an edge of stones |
| `garden.benches` | `[x, y, angle, length]`, and for a white one with a back `"white"` and the height of its foot above the sea. The back is on the left |
| `garden.gateposts`, `garden.poles` | `[x, y, angle, height]` and `[x, y, height]` |
| `garden.tents`, `garden.washing` | `[x, y, angle, width, height]` and `[x, y, angle]` |
| `garden.chalk` | Lines on a football pitch: `[line, width]` |
| `garden.trees` | `[species, x, y, height]` |
| `garden.level` | `[height, edge]`: ground that was levelled, and its height above the sea. A slope has three places `[x, y, height]` instead of the height |
| `garden.clear` | Edges `[[x, y], …]` where trees from the measurements of our time are left out |
| `replaces` | Places `[x, y]` of simple houses from today's map that were not there in 1960 |

Side `l1` is to the right when you look along the angle, and `g1` is the gable the angle points to.

The garden of Grand Hotell, the belfries at the town hall and the prayer house, the yard of the school and the football
pitch were measured in Widerøe's oblique photos of 1959, 1960 and 1963 and in the vertical photo of 1960; the numbers of
the photos are in the files. Points seen in two photos agree within about 0.2 m. What the photos cannot tell is assumed:
the size of the bells, the kinds of shrubs, and that the even, grey surface in the school yard was fine gravel. It may
have been asphalt.
