# Development

How to build, test and change Borre på 60-tallet. Agents read [AGENTS.md](../../AGENTS.md) first. The formats of the data are in [DATA.md](DATA.md), and where everything comes
from is in [SOURCES.md](SOURCES.md).

`npm run build` makes the model in two shapes. Both are generated, and not in git:

- `pilot/index.html` is a small page for a server. Code, data, pictures and sounds are files in `pilot/assets`, with a
  checksum in the name, so that browsers fetch each of them only once. Sounds and the aerial photo wait until needed.
- `pilot/borre-1960.html` is the whole model in one file. It needs no server and no network, and can be given away on a
  memory stick. `index.html` sends people here when it is opened as a file.

`src/page/share.jpg` is the picture that Facebook and messages show when the address is shared. It lies at the top of the
site as `share.jpg`, and its name must not change. The text is in the head of `src/page/index.html`.

The model has no framework. Nearly all of it is WebGL, and the few buttons are plain HTML; Angular is used in the admin,
where there are forms and lists.

## Commands

Node 20 or later is enough for the model. The API needs .NET 10, and the admin needs `npm install --prefix admin`. The
tests of the API and the site need Docker, and Node 22.

| Command                              | What it does                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| `npm run build`                      | builds `pilot/index.html` with `pilot/assets`, and `pilot/borre-1960.html`             |
| `npm start`                          | builds the model, and serves it at http://127.0.0.1:8360                               |
| `npm test`                           | quick tests: code rules, bundler and data                                              |
| `npm run test:browser`               | opens the model in headless Chrome and uses it                                         |
| `npm run test:browser -- hud houses` | only some of the scenarios in `pilot/tests/browser/scenarios`                          |
| `npm run site`                       | makes the finished site in `artifacts/site`: model, API and admin                      |
| `.\create-release.ps1`               | makes a ZIP for IIS in `releases`, tries it, and removes those older than 30 days      |
| `npm run test:backend`               | the API against MySQL 5.7 and 8.4 in Docker                                            |
| `npm run test:admin`                 | unit tests of the admin                                                                |
| `npm run test:site`                  | the finished site in Chrome: setup with a passkey, sending in from a phone, reading it |
| `npm run prepare`                    | turns on the git hook that runs `npm test` before every commit (once per clone)        |

Each browser needs about 4 GB. Set `PARALLEL=2` before the browser tests if the computer runs out of memory.
A long scenario is shared between several browsers. `npm run test:browser -- houses:2` runs one share again.

## Folders

| Folder           | Content                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `pilot/src`      | the model, as ES modules; `main.js` starts it and `world.js` builds the village           |
| `pilot/src/page` | HTML, style sheets and the text of the panel "Hva er ekte?"                               |
| `pilot/data`     | what the model shows: terrain, houses, trees, the house register and ground pictures      |
| `pilot/docs`     | [data formats](DATA.md), [the period](PERIOD.md), and [sources and decisions](SOURCES.md) |
| `pilot/tools`    | the build script, a small bundler and a small web server                                  |
| `pilot/pipeline` | Python scripts that measure the photos and maps, and write `pilot/data`                   |
| `pilot/tests`    | unit tests and browser tests                                                              |
| `backend`        | [the API](../../backend/README.md): .NET 10, MySQL and CQRS                               |
| `admin`          | the admin: Angular                                                                        |
| `docs/images`    | the pictures in the README                                                                |
| `research`       | catalogues of the collected material; the pictures themselves are not in git              |

## Code rules

`npm test` fails if any of these are broken, and the git hook stops the commit:

- No file is longer than 300 lines, and no line is longer than 120 characters (140 in C#).
- Every file says at the top what it is for. Every top-level name in the model has a comment.
- Names and comments are in English. Text for the visitor is Norwegian.
- No circular imports, no unused modules, and no top-level name used twice.
- House numbers (`BORRE-001`, `HORTEN-001`, `MOSS-001`, `SKOPPUM-001`, `BASTOY-001` …) never change. New houses get the next free number.
- A house that is gone keeps its file, with the date in `to`. The dates are right, and no two houses share a place at
  the same time. See [the period](PERIOD.md).

When a rule is broken, split or document the code. Do not raise the limits.

## How the model works

- **Coordinates** are metres from UTM 33 (242100, 6591430): x is east and y is north. In three.js, y is up and z is
  south, so a point (x, y) at height h becomes (x, h, -y).
- **Random numbers** come from a seeded generator (`core/random.js`). The village is built in a fixed order, so every
  tree looks the same each time. Changing the order in `world.js` changes the trees.
- **State** that several modules change lives in `core/state.js`.
- **Depth** comes from four things: `shading/corner-shade.js` darkens where surfaces meet, `core/far-shadows.js` is a wide
  shadow map beyond the sharp one, `shading/daylight-chunks.js` changes the light and the haze in all materials of
  three.js, and `hud/time-of-day.js` balances sun and sky. Simple graphics leaves out the first, and phones the second.
- **What stands still** and was built with `finish()` is handed to `keepStill` in `core/still-things.js`. It draws only
  what is large enough to be seen from where the visitor is, and three.js never looks at the rest. Things that may
  move go through `core/small-things.js`. Trees, bushes and leaves are divided in squares by `core/squares.js`, and trees
  far away have a simple shape (`vegetation/simple-trees.js`).
- **Houses are built when the visitor comes near.** The houses with files lie in tiles of 260 m. Where no house in a tile
  has a shop front, a room or hand-drawn parts, the tile waits: `houses/nearby-houses.js` builds it a little in every
  frame when its middle is nearer than 800 m, and throws it away beyond 1200 m. Until then its simple houses are shown.
  What a house puts in the way of the visitor is known from the start. So `buildHouse` and `buildTownFence` may only use
  builders with a shared tile, and must not add meshes, lamps or sounds of their own.
- **Plain paints are drawn together.** `core/mixed-paint.js` stores the colour in the corners of the shapes, so that all
  paints that only differ in colour take one call to the graphics card. Do not change the colour of a `paint()` later.
- **The ground** is laid in blocks with fewer points far away (`ground/ground-blocks.js`).
- **Memory**: `core/compact-geometry.js` shortens the shapes that never change, and lets go of the browser's copy when the
  graphics card has them. Do not read or change `position`, `normal` or `uv` of a merged mesh after the first frame.
- **The start** waits for the programs of the graphics card, which `core/prepare-graphics.js` lets the browser make side
  by side.
- **The map** (`hud/map/`) is painted from the ground pictures and the heights when it is first opened, so it shows what the
  model shows. **The search** (`hud/search.js`) finds the houses of the register and the places in the menu.
- **The help window** (`page/help.html` and `hud/help.js`) tells visitors how to use the model. Change it when a key or a
  button changes. `for-keys` and `for-touch` mark what only a computer or a touch screen shows.
- **Materials** go through `shading/patch-material.js`, which adds cloud shadows, surface relief and wind.
- **Ordinary houses** are drawn by `houses/` from `buildings.json` and `facades.json`. Landmarks are drawn by hand in
  `landmarks/`, `church/`, `crossroads/`, `park/` and `railway/`.
- **What moves** is updated once per frame from `render-loop.js`: the visitor's gait (`visitor/gait.js`), the train
  (`railway/timetable.js`) and the one on the main line (`railway/main-line-train.js`), the bus (`bus/`), the cars (`traffic/`), and animals, birds and smoke (`life/`). Moving things stop the visitor
  through `movingObstacles` in `visitor/collision.js`.
- **Sound** comes from recordings in `data/sounds`, and `sound/` decides when and how strong. It starts after the first click or key.
- **Clouds** are drawn tile by tile to a map of the sky in `shading/clouds.js`, and the sky moves it with the wind.
- **Water** gets its waves and its surf from `shading/waves.js`, meets the land in `shading/shore-ground.js`, and mirrors what is in the frame with `shading/mirror.js`. The fountains throw their drops with `outdoors/falling-water.js`, where the graphics card does all the work, and the water in their basins is from `outdoors/basin-water.js`.
- **Weather** is a set of numbers in `weather/conditions.js` that light, sky, fog, clouds and wet ground read.
- **Photographed surfaces** are layers of one texture (`shading/photo-surface.js`), and tint the colours of the houses.
- **Stone and concrete** get stones, joints, moss, lichen and weed from `shading/masonry.js`. Choose a `kind` from `STONE`.
- **Houses with rooms** (the stations and the town hall) are drawn by `indoors/`. `core/storeys.js` knows the floors, and
  `visitor/passenger.js` carries those who ride the train or the bus.
- **Windows** show an imagined room that the shader works out (`shading/glass.js`). It has no geometry.
- **Wear** on paint and roofs is GLSL in `shading/weathering.js`. Asphalt, gravel and paths are in `shading/road-surface.js`.

## Addresses

Add these to the address of the model:

- `#krysset`: a place in the menu (`pilot/data/places.json`)
- `#BORRE-007`: a house, with its card open
- `#@199,186,95,4,20`: x, y, compass direction, pitch, and height above the ground if flying
- `#flyfoto`: the aerial photo on top of the model
- `?kl=21.5#krysset`: time of day
- `?vaer=regn#krysset`: weather (`klart`, `lettskyet`, `overskyet`, `regn`, `taake` or `skiftende`)
