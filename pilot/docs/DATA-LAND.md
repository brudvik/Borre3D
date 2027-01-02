# The land files

The ground of each area outside the middle of Borre, with its trees, fences and roads: `pilot/data/*-land.json`. The pipeline
writes them. The other files are in [DATA.md](DATA.md).

## skoppum-land.json

The ground at Skoppum, from the step `skoppum` and `pipeline/config/skoppum.json`: `tiles` like `westTiles`, which are
used before them, `bridges`, and `trees` that are added to `westTrees`. The settings have `roads` as `[name, line, width,
surface]`, `wooded` and `treeless` outlines that correct what the step reads from the photo, and `unknown` where the photo
is missing. The step only needs that one photo, and can run without the step `landscape`. It also copies the tracks from
`pipeline/config/west.json` to `scene.json`: `railway`, `mainLine`, `loopLine`, `goodsLine` and `sidingLine`. Run it
again after a change in a house file in `data/skoppum` that adds, moves or removes a building.

It also has what stands along the roads: `ponds` with the level of the water and an outline, whose `islands` in the
settings are left dry, `verges` like the strips of `verges.json`, `fences` and `bushRows` like those of `plots.json`, and
`poleLines` with the `kind` (mast, power or pole) and the `posts`, `[x, y, height, 'transformer' or 'stands']`. In the
settings, the `verges` with a `road` follow it on both sides, `roadside` is what every other road gets, no spruce grows
in `leafy`, and a `levelled` area may slope as a `plane`. `fromMosaic` outlines places where the sharp photo is of a later
year, and the coarser mosaic of 1964 is used. `brooks` are ribbons of water with half their width and a `line` of `[east,
north, height of the water]`. Their settings are in `pipeline/config/brooks.json`, and `pipeline/brooks.py` digs the beds
and plants the banks. The `walls` of a pond are behind a dam of stone, where no bank of earth is raised.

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

## hospital-land.json, folk-school-land.json and brewery-land.json

The hill around Horten sykehus, from the step `hospital` and `pipeline/config/hospital.json`: one tile that lies on top of
`north11` and gets its heights and its picture from there. It has the same parts as `skoppum-land.json`, and `bushes`,
`[kind, x, y, height]`. In the settings, `level` evens out the ground, to a `height` or to a `plane` through three points;
`floors` keeps the grass out of the basement; `heath` and `rock` are colours; and `groves` get trees where the photo is
dark, in the share that `darker` gives. The steps `folk-school` and `brewery` make such tiles for the school by Falsens
gate and for Horten Bryggeri. `keepRoads` outlines where the roads of the tile below are kept.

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

## adal-land.json

The valley west of Ra, from Adal station to Lørge, made by the step `adal` from the aerial photos of 1960 and 1964, the
laser heights of today and `pipeline/config/adal.json`, with the same keys as `glenne-land.json`. In the settings,
`loop` is the passing track at the station, `siding` the goods track there, `crossings` where a road is kept level with
the rails, and `treeless` dark pastures that must not be taken for woods. The step also takes the simple trees out of
`scene.json` where the tiles lie, and writes `mainLine`, `adalLoop` and `adalSiding` there. Run it again after a change
in `data/adal` that adds, moves or removes a building, and after the step `skoppum`.

## skoppum-north-land.json

The land north and east of Skoppum, with Vikveien, Nykirkeveien and the farms at Rygland, Solberg, Sande and Kjær. The
step `skoppum_north` makes it in the same way as `adal-land.json`, from the aerial photo of 1964, the laser heights of
today and `pipeline/config/skoppum-north.json`. There, `northLine` is the main line from Nykirke to where `railway` in
`scene.json` begins, and `unknownRailLevels` where a passage below the railway breaks the embankment. Run it again after
the step `skoppum`, and after a change in `data/skoppum` that adds, moves or removes a building here.

## birkely-land.json, south-shore-land.json and kjaer-land.json

The cottages by Birkelyveien (step `birkely`), the shore from Steinbrygga to Åsgårdstrand (`south_shore`) and the land from
there to Raveien (`kjaer`), from photos of 1964 and 1960, today's laser heights and `pipeline/config`. The keys are those of
`langgrunn-land.json`, and `pits` in the settings are `[outline, depth]` of gravel pits that were filled later. Run the step
again after a change in `data/borre` or `data/aasgaardstrand` that adds, moves or removes a house there.

## langgrunn-land.json

The land around the seamen's school at Langgrunn, made by the step `langgrunn` from the aerial photo of 1964, the laser
heights of today and `pipeline/config/langgrunn.json`, with the same keys as `glenne-land.json`. In the settings, `sea` is
the water of 1964, `changedSince` where a harbour and new houses were built later, `stony` the rocks along the shore, and
`young` where the trees are low. Run it again after a change in `data/langgrunn` that adds, moves or removes a building.

## steinsnes-land.json

The land at Steinsnes and Rørestrand, made by the step `steinsnes` in the same way from `pipeline/config/steinsnes.json`.
Today's harbour at Rørestrand is filled out between two piers of 1964, and `sea` takes it away. `wooded` is the only
place with woods: the gardens are dark in the photo, and get fruit trees where `data/horten` has none of its own.

## karljohansvern-land.json

The land at the naval base in Horten, made by the step `karljohansvern` from the aerial photo of 1964, the laser heights
of today and `pipeline/config/karljohansvern.json`, with the same keys as `glenne-land.json`. The model also reads `quays`
(the `line` of the edge, its `level`, and whether it is of `granite`) and `docks` (the `outline` from the gate and around,
the height of the `floor` and of the edge). In the settings, `land` is the shore of 1964, `hills` the rocks that were
blown away later, between their `foot` and their `top`, `moats` the dry moats around the forts, `levelled` the ground that
was dug out later, and `built` the houses whose roofs must not be painted on the ground. Run it again after a change in
`data/karljohansvern` that adds, moves or removes a building.

## islands-land.json

The land on Løvøya, Mellomøya, Østøya and Vealøs, made by the step `islands` from the aerial photo of 1964, the laser
heights of today and `pipeline/config/islands.json`, with the same keys as `karljohansvern-land.json`. `coast` is the
coarse grid along the fjord from Nykirke, which is used north of the wide landscape in `scene.json`. In the settings,
`landThen` was land in 1964 and is not today, and `filledLater` the other way around.

## nykirke-land.json, kopstad-land.json, falkensten-land.json, keisemark-land.json and the others of the step nykirke

The land from Borrevannet to Breiangen, from Kopstad to Selvika, and the town from Keisemark to Apenes, with
`vikveien-land.json`, `borrevannet-land.json`, `skogland-land.json` and `keisemarkskogen-land.json`. One step, `nykirke`,
makes them all in the same way as `adal-land.json`, from the aerial photo of 1964, today's laser heights and the settings of the same names in
`pipeline/config`. `skogland` is the woods and fields between the others, with points five metres apart. In the settings,
`seas` is the water of 1964: where the shore was filled up later, the land slopes down to it. `lake` gives Borrevannet a
floor, `bridges` are roads over the railway, `changedSince` is ground that is made even, and `sideTracks` lie at the
station. `simpleHouses` are the houses of the town without a file of their own, `[x, y, angle, length, width, tone,
height, wall, roof]`; they become `houses` in the land file, and a house file in the same place hides them.
`west-country.json` is the coarse land farther west, from the photo of 1954, where nobody can walk. Run the step
again after a change in `data/nykirke`, `data/falkensten` or `data/keisemark` that adds, moves or removes a building.
