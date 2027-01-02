# The parts of a house

What can be drawn on an ordinary house. The same keys are used in `facades.json` and `house-parts.json`, and as `walls` and
`parts` in the files of single houses.

## facades.json

Windows and doors read from photos, by house name. `l` is the long wall and `g` is the gable. Sides that are not listed
get assumed windows. `trim` is the colour of the trim. Each feature is a list:

`[code, position along the wall 0..1, height, width, height of the feature, colour]`

The last three may be left out.

| Code          | Feature                                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `T`, `t`      | window with a mullion and a transom, large and small. All windows but `Y` take a colour for the frame                   |
| `S`           | window with small panes at the top                                                                                      |
| `F`           | plain window with two panes                                                                                             |
| `G`           | wide window with three panes                                                                                            |
| `Y`           | window with shutters, in the colour given                                                                               |
| `N`           | tall window with a pointed arch                                                                                         |
| `K`, `k`      | cellar window, small window                                                                                             |
| `D`           | door, with steps and a canopy if it is low on the wall                                                                  |
| `B`, `P`, `V` | closed porch, open porch, glazed porch                                                                                  |
| `L`           | light double doors, as on a barn or a garage                                                                            |
| `G2`          | double doors in the door colour                                                                                         |
| `X`           | hatch or panel in the given colour                                                                                      |
| `O`           | dark opening                                                                                                            |
| `A`, `R`      | balcony with railing (`iron`: dark, no posts; `hung`: white, no posts), balcony with a boarded front (`#…`: its colour) |
| `W`           | terrace with steps and a parasol                                                                                        |

## house-parts.json

What stands out from the plain box of a house, by house name, read from photos. Lengths are metres. `from` and `to` are
measured from the middle of the wall, from left to right as seen from outside, on the side in the photo (`back` is the
opposite side).

- `wings`: parts with a gable of their own, with `eave` and `ridge`, how far `out` they stand, and their own `features` as
  in `facades.json`, with positions along the wing. `shape` is `gable`, `gambrel`, `arch` (a round
  gable) or `hip`. A house without `wings` gets
  its `dormers` from `buildings.json`.
- `raised`: parts of the wall that go higher, up to `eave`, with a flatter roof
- `annexes`: lower parts on the long wall (`face` is `l`) or the gable (`g`): `out`, `high` at the house, `low` in front, and
  `roof`: `lean`, `hip` (a lean roof that falls to the sides too), `gable`, `flat` or `deck` (a terrace with a parapet, unless `parapet` is `none`, and `steps` in
  front, or `sideSteps` to both sides: half the length of the landing between them). An open porch has `open`, a `floor`,
  a `rail` and `stairs` (-1 to the left, 1 to the right, 0 straight out), `skirt` for the boards below it, `bays` for how many openings the posts make, and `boarded` for a rail of boards
- `halfHip`: the share of the gable, from the ridge downwards, that a half-hipped roof cuts off, on a house or a wing
- `openEnd`: the end of a hipped house, 1 for `g1` and -1 for `g-1`, that has a gable instead of a hip
- `lower`: the lower part of the walls when it is not like the upper: `to` which height, `colour` and `kind` of surface.
  With `ends`, metres from the middle with `g1` as positive, it covers only a part of the house, and there may be a list
- `knee`: a broken roof, `[metres in from the wall, height]` of the line where the steep part ends, for `gable` and `hip`
- `dormers`: small houses on the roof, with `shape` `gable`, `clipped` (a gable without its point), `arch` or `lean`; `face` is `g` for the end of a hipped roof
- `chimneys`: `[to the right, towards the viewer, kind]`, where the kind is `brick`, `white`, `dark` or `zinc`. Without
  a list the chimneys are assumed.
- `uneven`: a ridge that is not above the middle: metres it is moved towards `l1`, and the height of the eaves on `l-1`
- `stonePlinth`: a foundation of hewn stone under an outbuilding
- `plainGables`: an old house without decorated gables
- `belfry`: a bell turret on the ridge: metres from the middle, or `{at, spire}` with the height of a pointed spire
- `finials`: the height of the spires on the gables of the house and its wings
- `wallColour`, `gableColour`, `endColour` (both gables), `plinth` and `plinthColour` replace the ordinary colours and height
- `wallKind` and `roofKind`: the surface, as `kind` in `src/core/materials.js`: a roof of corrugated sheets is 1

- `holes`: holes in the walls of a house with a cut corner, for a room that one can enter: for each wall, and for the
  corner `c`, a list of `[from, to, low, high]`, counted from the left as seen from outside. A file of its own then tells
  what stops the visitor

A building with `isBare` has no curtains or flowers in its windows, and is used for factories and halls. A hall with
`walkIn` can be entered from the yard: the gravel goes on under it, so that no grass grows through the floor.
