# Data formats

All files are in `pilot/data`. The pipeline writes them, except `facades.json` and `places.json`, which are edited by hand.
Coordinates are local metres (see the README), angles are radians counter-clockwise from east, and heights are metres
above sea level unless something else is said.

## buildings.json

One record per ordinary house:

- `name`: permanent internal name. It decides the colours, so it must not change. The names are Norwegian.
- `box`: `[x, y, angle, length, width, base, eaves, ridge]`; eaves and ridge are measured from `base`
- `shape` (`gable` or `hip`), `wall`, `roof`: see `WALL_COLOURS` and `ROOF_COLOURS` in `houses/house-types.js`
- `photoSide`, `photoGable`: which sides the aerial photo shows, -1 or 1
- `dormers`: list of dormers

## facades.json and house-parts.json

Windows, doors, wings, annexes and the other parts of houses are described in [HOUSE-PARTS.md](HOUSE-PARTS.md).

## borre/, adal/, granly/, horten/, karljohansvern/, langgrunn/, moss/, skoppum/, nykirke/, falkensten/, keisemark/ …

Houses with one file for each, described in the README of each folder. New houses are added here, because people who
work on different houses then never change the same file.

In Horten, `parts.fronts` draws whole street fronts (`src/houses/street-front.js`), with `street` for the wall whose
pavement decides the height of the shop floor. `drawn: "near"` is a house drawn by hand in `src/horten/`, which has a
simple house in its place far away. Streets, Torget and the houses behind are in `pipeline/config/horten-town.json`;
its `lawns` are outlines of mown grass, which also reach into the tile of Lystlunden;
the step `landscape` makes them into the tile `horten1`, and `hortenStreets` and `hortenSquare` in `scene.json`. The step
`horten-town` does the same for this tile only, in some seconds, and changes nothing elsewhere. South of Falsens gate,
Storgata and Borreveien with their pavements are in `pipeline/config/horten-south.json`, and the side streets in
`pipeline/config/north.json`.

A front has shop windows, doors and awnings, and these keys, all counted from the left as seen from the street:

- `signs`: `[text, from, to, low, high, board, letters, font]`. With `null` for the board, the letters hang loose on the
  wall, in the font `script`, `plain` or `serif`
- `roofSigns`: `[text, from, to, metres above the wall, height, colour, font, metres in from the wall]`, on a frame
- `base`: `[height, colour, kind]`, for a ground floor of another material
- `tower`: `[middle, radius, height, colour of the roof]`, a round stair tower half out of the wall
- `panels`: `[from, to, low, high, colour]`, coloured plates between the windows of a modern front
- `shop.openings`: `[kind, from, to, sill, goods]`, where the last two may be left out, and the kind is `W` shop window, `D` door, `G` gateway, `P` a pair of large
  doors or `w` ordinary window
- `canopies`: `[from, to, low, out, colour]`

A hipped house may have a cut corner, as at the crossings in Storgata: `parts.cut` is `[end, side, metres]`, and the front
`c` is the corner itself, counted from its left.

A building with the shape `flat` has a real flat roof with `parts.flat` (`src/houses/flat-roof.js`): `edge`, `high` and
`over` for the edge, and `hats` for rooms on the roof, `[X, Z, length, width, height, colour]`.

## surfaces/

Photographed surfaces from Poly Haven, packed by `python -m pipeline surfaces`. Red is the brightness (0.5 is the mean;
in `flakes.jpg` it is where the paint has come off), and green and blue are the slope to the right and upwards. The order
of the layers is given in `tools/contents.mjs`, and used in `shading/photo-surface.js`.

## sounds/

The whistle and the rolling train come from `python -m pipeline train-sound`, the sea, the gulls and the ropes from
`harbour-sound`, and the rest from `nature-sound`. `train-rolling`, `wind`, `birds`, `waves`, `lapping`, `bus-idle`
and `bus-drive` are loops. `bus-idle`, `bus-start` and `bus-drive` are made by the step `bus-sound`; the door and the
horn of the bus were cut by hand. The `steps-` files hold several steps, one in each half second, and `gulls`,
`ropes-boat` and `ropes-ship` hold four cries or creaks, one in each five seconds. The sources and the credit are in
`SOURCES.md`.

## scene.json

Terrain grids (`nearTerrain`, `farTerrain`, `parkTerrain`, `wideTerrain`, `aasgaardstrandTerrain`) have the
north-west corner `x0`, `y0`, the size `nx`, `ny`, the spacing `d`, and `h`: 16-bit heights in centimetres as base64. Beside them are the lists of trees,
bushes, hedges, fences, stone walls, poles, cars, water and farm houses. `camera` is the camera of the 1960 photo.

`westTiles` are the terrain tiles towards Skoppum, Horten, Fjugstad and Åsgårdstrand, each with a `picture`.
`crossingTerrain` is the fine tile around the level crossing on Raveien, on top of the grids that meet there.
`aasgaardstrandTerrain` takes the place of `wideTerrain` south of its own north edge, where the wide one ends, and
`aasgaardstrandRoads` are Raveien from Fjugstad, Kjærveien, the coast road and the streets of Åsgårdstrand. `northRoad` and
`townRoad` are the main road from the railway to Horten station, and `stationBlock` is the way the bus turns there. `wires` are pairs of
`poles` with wires between them, and `granly` holds the greenhouses and the bushes beside Granly skole. `south` holds
the hedges, the greenhouses and the stacks of planks at the farms in the south, and the narrow track on the bog.

`verges.json` tells where grass, herbs and bushes grow along the road to Steinbrygga: `strips` along a line, `rough`
outlines and single `bushes`. It is made by the step `verges` from `pipeline/config/verges.json`, together with
`road-mask-park.jpg`, where the blue channel is .5 in high grass. The plants are placed when the page starts.

`plots.json` tells people's gardens from the fields around Kirkebakken. It is edited by hand, and read when the page
starts. `lawns` are outlines with mown grass; what is outside them is meadow. `beds` are dug kitchen gardens, `[outline,
angle of the rows]`, and `fields` are sown, `[outline, angle, how far the crop has come 0..1]`. `worn` are outlines where the grass is
trodden away. `yards` are outlines of gravel, and `paths` are `[line, width]`; both are added to the road mask. `slabs`
are paths of cast concrete. `hedges` and `fences` are as in the files of
the houses, and `bushRows` are `[line, metres between the bushes, height]`. `flowerRows` are `[line, plant, metres
between the plants, size]`, with a name from `flower-pictures.js`: the beds along the path to the memorial, and the
triangle in the crossroads. What grew there is assumed. `roadLines` are the marking on Raveien, `[line, kind]`, where the
kind is `edge`, `junction`, `corner` or `centre`, with lengths and colours in `src/outdoors/ground-lines.js`.

The ground at Åsgårdstrand is made from `pipeline/config/aasgaardstrand.json`: besides the roads and the `streets` it
has polygons that were sea in 1960 (`seaIn1960`), polygons where no trees are planted (`treeless`), `rocks` that are
raised from the sea, and `ponds` that are dug. `scrub` has outlines of overgrown slopes, with the metres between the
plants and the lowest and highest of them: the step `scrub` plants them in `scrub.json`, as `trees` and `bushes`. The
extent is from the photos of 1963, for the vertical photo was taken before the leaves came out. The places are assumed,
but with `darker` plants only grow where the vertical photo is that much darker than the ground around. `heaths` are
outlines of open knolls, painted brown with heather. The trees of the town come from `pipeline/aasgaardstrand_town_trees.py`,
which keeps them away from streets and houses. `yards` are outlines of `gravel`, `greyGravel` or `asphalt`, `drives`
are gravel tracks for two wheels, and `lawns` and `mown` are outlines where the grass is short; lawns are also painted
green. They go into the road masks and the ground pictures, and not into scene.json: a mown place is .2 in the blue
channel, and the page paints gravel grey where the ground picture is bluer than it is red. After a change in a house
file that adds, moves or removes a building or uses `replaces`, the step `landscape` must run again, or trees and old
footprints may stand inside the new house.
`retained` are walls that hold back a garden above a street, and `steps` through them: see `pipeline/retained_ground.py`.
`fineTiles` are squares with points for every 25 centimetres, `at` a place and `half` as wide, for the ground at such walls.

## *-land.json

The ground with its trees, fences and roads, one file for each area: see [DATA-LAND.md](DATA-LAND.md).

## churchyard.json

The graves around Borre church, and around the one in Nykirke under `nykirke`, from the step `churchyard` and `pipeline/config/churchyard.json`. `stones` are `[x, y]`,
and `plots` are `[x, y, width, height]` with the middle and the size in metres. In the settings, `graves` are outlines
where the step looks for graves in the photo of 1964, and `graveless` where it does not.

## old-oaks.json

The old oaks, from the step `old-oaks` and `pipeline/config/old-oaks.json`: `[x, y, height, crown, stem, number, form]`,
all in metres, the thickest first. `crown` is the width of the crown and `stem` the thickness of the stem in 1964,
`number` the one in Naturbase, and `form` is `candelabra` or missing. An oak takes the place of the other trees that would
stand under it.

## east.json

The other side of the fjord, from the step `moss` and `pipeline/config/moss.json`: the grids `shore` (60 m), `town` (20 m)
and `harbour` (2.5 m, the only one where people walk), and `houses` and `trees` as `[x, y, …]` in metres.

## town-hall.json

The rooms of the town hall, measured on the drawings from 1958: for each of the three storeys the walls (`side`, `at`,
`from`, `to`, `thickness`) with their `openings`. Positions are metres from the middle of the house, as in
`createBuilder`, and heights are above sea level.

## sculptures

One file for each figure of bronze or stone, in `data/sculptures`. The figures are shaped by the scripts in
`pipeline/sculpture` and cast by Blender, which is only needed to make them anew. Run this from `pilot`:

```
blender -b --factory-startup -P pipeline/sculpture/cast.py -- oscar-wisting --look some-folder
```

Without names, all figures in `pipeline/sculpture/figures.json` are cast. `--look` also makes pictures of them, to hold
beside the photographs. `points` are places as `uint16` in base64, three for each point: times `step` and plus `low`, they
are metres with y up and the face along z. `directions` are the normals as `int8`, and `corners` the triangles as
`uint16`. `src/monuments/cast-figures.js` unpacks them.

## register.json and register-ids.json

The house register: what is known about each house, what is missing, and the sources. The text is Norwegian, since it is
shown on the cards. `boxes` is what the visitor can click: `[x, y, angle, length, width, base, height]`. `basis` says
what the shape rests on: `drawn`, `photo`, `map`, `lidar` or `assumed`.

`register-ids.json` gives each name its permanent number. **Never delete or change a line.** `formerId` is a
number a house had before its town got a series of its own, and it still leads to the house. `pilot/husregister.csv` is
the same register for Excel.

## Pictures

- `ground-*.jpg`: colours of the ground for each terrain grid
- `road-mask-near.jpg`, `road-mask-park.jpg`: distance to the edge of the road. Red is gravel and green is asphalt; .5
  is the edge, and the whole scale is 3 m. Blue is wheel tracks, and setts in Horten. `paved` in
  `pipeline/config/roads.json` is the asphalt between Raveien and Sandeveien.
- `church/*.webp`: carved and painted things inside the church, made by the step `church-pictures`
- `church-glass.jpg`, `start-memorial.jpg`, `photo-1960.jpg`: the stained glass, the memorial and the aerial photo
- `film-poster-spartacus.webp`: the poster for «Spartacus» from 1960 by Reynold Brown, in the public domain
