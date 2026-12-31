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

## facades.json

Windows and doors read from photos, by house name. `l` is the long wall and `g` is the gable. Sides that are not listed
get assumed windows. `trim` is the colour of the trim. Each feature is a list:

`[code, position along the wall 0..1, height, width, height of the feature, colour]`

The last three may be left out.

| Code          | Feature                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------- |
| `T`, `t`      | window with a mullion and a transom, large and small. All windows but `Y` take a colour for the frame |
| `S`           | window with small panes at the top                                                                    |
| `F`           | plain window with two panes                                                                           |
| `G`           | wide window with three panes                                                                          |
| `Y`           | window with shutters, in the colour given                                                             |
| `N`           | tall window with a pointed arch                                                                       |
| `K`, `k`      | cellar window, small window                                                                           |
| `D`           | door, with steps and a canopy if it is low on the wall                                                |
| `B`, `P`, `V` | closed porch, open porch, glazed porch                                                                |
| `L`           | light double doors, as on a barn or a garage                                                          |
| `G2`          | double doors in the door colour                                                                       |
| `X`           | hatch or panel in the given colour                                                                    |
| `O`           | dark opening                                                                                          |
| `A`, `R`      | balcony with railing, balcony with a boarded front                                                    |
| `W`           | terrace with steps and a parasol                                                                      |

## house-parts.json

What stands out from the plain box of a house, by house name, read from photos. Lengths are metres. `from` and `to` are
measured from the middle of the wall, from left to right as seen from outside, on the side in the photo (`back` is the
opposite side).

- `wings`: parts with a gable of their own, with `eave` and `ridge`, how far `out` they stand, and their own `features` as
  in `facades.json`, with positions along the wing. `shape` is `gable`, `gambrel` or `hip`. A house without `wings` gets
  its `dormers` from `buildings.json`.
- `raised`: parts of the wall that go higher, up to `eave`, with a flatter roof
- `annexes`: lower parts on the long wall (`face` is `l`) or the gable (`g`): `out`, `high` at the house, `low` in front, and
  `roof`: `lean`, `gable`, `flat` or `deck` (a terrace with a parapet, and `steps` in
  front, or `sideSteps` to both sides: half the length of the landing between them)
- `halfHip`: the share of the gable, from the ridge downwards, that a half-hipped roof cuts off, on a house or a wing
- `lower`: the lower part of the walls when it is not like the upper: `to` which height, `colour` and `kind` of surface
- `knee`: a broken roof, `[metres in from the wall, height]` of the line where the steep part ends, for `gable` and `hip`
- `dormers`: small houses on the roof; `face` is `g` for the end of a hipped roof
- `chimneys`: `[to the right, towards the viewer, kind]`, where the kind is `brick`, `white`, `dark` or `zinc`. Without
  a list the chimneys are assumed.
- `finials`: the height of the spires on the gables of the house and its wings
- `wallColour`, `gableColour`, `plinth` and `plinthColour` replace the ordinary colours and height
- `wallKind` and `roofKind`: the surface, as `kind` in `src/core/materials.js`: a roof of corrugated sheets is 1

A building with `isBare` has no curtains or flowers in its windows, and is used for factories and halls. A hall with
`walkIn` can be entered from the yard: the gravel goes on under it, so that no grass grows through the floor.

## borre/, granly/, horten/, langgrunn/, moss/, skoppum/, bastoy/, semb/ and aasgaardstrand/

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

## skoppum-land.json

The ground at Skoppum, from the step `skoppum` and `pipeline/config/skoppum.json`: `tiles` like `westTiles`, which are
used before them, `bridges`, and `trees` that are added to `westTrees`. The settings have `roads` as `[name, line, width,
surface]`, `wooded` and `treeless` outlines that correct what the step reads from the photo, and `unknown` where the photo
is missing. The step only needs that one photo, and can run without the step `landscape`. It also copies the tracks from
`pipeline/config/west.json` to `scene.json`: `railway`, `mainLine`, `loopLine`, `goodsLine` and `sidingLine`. Run it
again after a change in a house file in `data/skoppum` that adds, moves or removes a building.

It also has what stands along the roads: `ponds` with the level of the water and an outline, whose `islands` in the
settings are left dry, `verges` like the strips of `verges.json`, `fences` and `bushRows` like those of `plots.json`, and
`poleLines` with the `kind`, mast or pole, and the `posts`, `[x, y, height]`, that carry the wires. In the settings, the
`verges` with a `road` follow it on both sides, and `roadside` is what every other road gets. `fromMosaic` outlines places
where the sharp photo shows a later year, and where the coarser mosaic of 1964 is used.

## bastoy-land.json

The ground of Bastøy, Rødskjær and Østenskjær, from the step `bastoy` and `pipeline/config/bastoy.json`. It has the same
parts as `skoppum-land.json`, and `area`: the part of the fjord that is sea in the coarse grids, because these tiles cover
the land in it. In the settings, `seaIn1964` and `levelled` correct the shore, `changedSince` outlines what was dug or
filled later, `planted` is trees that are listed one by one, and `rocky` is where bright ground is bare rock.

## lystlunden-land.json

The ground of the park Lystlunden, the churchyard and the canal in Horten, from the step `lystlunden` and
`pipeline/config/lystlunden.json`. It has the same parts as `skoppum-land.json`, and `stadium`: the middle of the field,
its direction, the measures of the track and the banks in metres, and the lines `rail` and `edge` around the track. The
tiles lie on top of the northern part of the tile `horten1`. In the settings, `park` outlines what is new inside that
tile, `groves` and `treeRows` are where trees are planted, and `changedSince` and `seaIn1964` are as for Bastøy. `graves`
are the places of the gravestones, which `pipeline/gravestones.py` finds in the photo; `graveless` outlines where it does
not look. `yards` are areas of gravel, clay or `coal`, `raised` lifts the ground to a level, `pits` digs round holes in it,
and `bridgeEnds` keeps a road at a bridge from dipping.

## hospital-land.json and folk-school-land.json

The hill around Horten sykehus, from the step `hospital` and `pipeline/config/hospital.json`: one tile that lies on top of
`north11` and gets its heights and its picture from there. It has the same parts as `skoppum-land.json`, and `bushes`,
`[kind, x, y, height]`. In the settings, `level` evens out the ground, to a `height` or to a `plane` through three points;
`floors` keeps the grass out of the basement; `heath` and `rock` are colours; and `groves` get trees where the photo is
dark, in the share that `darker` gives. The step `folk-school` makes such a tile for the school by Falsens gate.

## semb-land.json

The land around Semb hovedgård, by the east shore of Borrevannet, made by the step `semb` from the aerial photo of 1964,
the laser heights of today and `pipeline/config/semb.json`, with the same keys as `bastoy-land.json`. `semb1` is the park,
with a metre between the points, and lies on the four others. The step also moves the shore of the lake in `scene.json`
here, and lowers `wideTerrain` under the tiles. Run it again after a change in a house file in `data/semb` that adds,
moves or removes a building.

## glenne-land.json

The land from Glenne to the new roads at Gannestad, made by the step `glenne` from the aerial photo of 1964, the laser
heights of today and `pipeline/config/glenne.json`, with the same keys as `semb-land.json`. In the settings, `soil`, `sown`
and `meadow` are the outlines of the fields, `rowsAt` the direction of the rows near a point, `trodden` the earth around new houses, `light` the
pale edges and drains, `ditches` the ditches, and `saplings` planted spruces. The step also takes the simple trees out of `scene.json`
where the tiles lie. Run it again after a change in a house file here that adds, moves or removes a building. East of
x = -480 the roads are in `plots.json`.

## solhoiden-land.json

The hill between Skoppum and Nykirke with Solhøiden Turisthytte, made by the step `solhoiden` from the aerial photo of
1964, the laser heights of today and `pipeline/config/solhoiden.json`. `tiles`, `trees`, `fences` and the rest are as in
`glenne-land.json`. `around` is a coarse grid with 30 metres between the points, north of `wideTerrain` and joined to it,
for what is seen from there: `HILL_COUNTRY` in `src/core/terrain.js`. Nobody can walk on it. Run the step again after a
change in `data/nykirke` that adds, moves or removes a building.

## apenes-land.json

The land around the petrol station and Lykkebrønnen at Apenes, made by the step `apenes` from the aerial photo of 1964,
the laser heights of today and `pipeline/config/apenes.json`. `houses` are simple houses, as `farHouses` in `scene.json`,
and the rest is as in `glenne-land.json`. In the config, `trodden` is where people have worn the grass away, `orchards`
where fruit trees are put in the dark spots of the photo, and `smoothYards` hides the ends of the roads in the yards. The
step also changes `wideTerrain` in `scene.json`: it takes away the wood that lay as higher ground over the gardens. Run it
again after the step `landscape`.

## langgrunn-land.json

The land around the seamen's school at Langgrunn, made by the step `langgrunn` from the aerial photo of 1964, the laser
heights of today and `pipeline/config/langgrunn.json`, with the same keys as `glenne-land.json`. In the settings, `sea` is
the water of 1964, `changedSince` where a harbour and new houses were built later, `stony` the rocks along the shore, and
`young` where the trees are low. Run it again after a change in `data/langgrunn` that adds, moves or removes a building.

## churchyard.json

The graves around Borre church, from the step `churchyard` and `pipeline/config/churchyard.json`. `stones` are `[x, y]`,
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
shown on the cards. `boxes` is what the visitor can click: `[x, y, angle, length, width, base, height]`.

`basis` says what the shape rests on: `drawn`, `photo`, `map`, `lidar` or `assumed`.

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
