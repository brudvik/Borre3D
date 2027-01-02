/**
 * @file Nothing blocks the roads. The road masks are compared with the list of obstacles.
 */
export default async function ({ pilot, check }) {
  // Known obstacles: parked cars, gate posts and signs, and everything on the paved square at the town hall.
  // Cars on the move are where they should be, and do not count.
  const bus = pilot.bus.model.group.position;
  const isTraffic = (x, y) =>
    Math.hypot(bus.x - x, -bus.z - y) < 8 ||
    pilot.cars.some((car) => car.active && Math.hypot(car.x - x, car.y - y) < 6);
  // Cars parked in drives, in yards and along the streets do not count either.
  const parked = DATA.town.flatMap(({ garden }) => garden?.cars ?? []);
  const isParked = (x, y) => parked.some((car) => Math.hypot(car[0] - x, car[1] - y) < 3.5);
  // The station at Skoppum stands on the gravel of the platform. On the way to Horten, houses from the photo of 1964
  // stand at the edge of farmyards and streets, and so do some large houses in the narrow streets of Åsgårdstrand.
  // The yard of Granly skole is gravel all the way to the walls, with bicycles and a car on it.
  const isSchoolYard = (x, y) => x > 328 && x < 367 && y > 1676 && y < 1745;
  // So are the yards of Bakkeåsen skole, Grand Hotell and the town hall in Åsgårdstrand: west, south, east and north.
  const YARDS = [
    [214, -3886, 232, -3866],
    [388, -3684, 436, -3651],
    [405, -3784, 426, -3750],
    [426, -3784, 437, -3754], // the hedge that stands in the gravel at the town hall
    [-2620, 1120, -2594, 1214], // the platform at Skoppum
    [1378, 3070, 1420, 3098], // the pumps, the roof, the walls and the sign of the Shell station in Storgata
    [-560, -42, -546, -29], // the gravel in front of the barn at Sandeveien 28
    [-1250, -470, -1099, -245], // the building site of Glenne skole, with houses, planks and earth
    [-1320, -2812, -1255, -2768], // the gravel at the breaker's yard and the shop at Ra
    [-1330, -2835, -1300, -2812], // the pumps and the workshop at Ra
    [-334, 74, -326, 84], // the gravel up to the house at Sandeveien 23
    [1696, 3996, 1764, 4060], // the schoolyard of the gymnas in Horten, and the building site in it
    [385, 1570, 432, 1636], // the stone works near Granly, with slabs, firewood and slates on the gravel
    [628, 1440, 668, 1472], // the building site at Eikveien 55, with planks, a shed and earth
    [592, 1366, 618, 1390], // the heaps of earth around the new house at Harald Hårfagres vei 4
    [436, 1154, 470, 1182], // the heaps of stone at Strømsveien 54
    [290, 1258, 312, 1266], // the bridge up to the barn at Borreveien 77
    [-2285, 335, -2165, 447], // the yard of Sande sag, with stacks of boards, logs and sheds on the gravel
    [1524, 2034, 1580, 2082], // the yard of Steinsnes havn, with boats, cranes and sheds on the gravel
  ];
  const isYard = (x, y) => YARDS.some(([w, s, e, n]) => x > w && x < e && y > s && y < n);
  // At the bus factory the gravel goes on under the floors, and chassis stand in rows in the yard: a place,
  // the direction, and how far this reaches along and across it.
  const OPEN_FLOORS = [
    [533.4, 1833.1, 1.1825, -42, 72, -15.5, 30],
    [495.7, 1921.5, -0.38, -31.5, 31.5, -12.5, 12.5],
    [505.6, 1891.1, -0.38, -11.5, 11.5, -14.2, 20.5],
    [487.6, 1868.2, -0.36, -9, 9, -4.5, 4.5],
    [918.1, 3436.1, 0.158, -34, 42, -30, 5], // the hospital, its yard, and the canopy at the door
  ];
  const isOpenFloor = (x, y) =>
    OPEN_FLOORS.some(([east, north, angle, from, to, left, right]) => {
      const [cos, sin, dx, dy] = [Math.cos(angle), Math.sin(angle), x - east, y - north];
      const [along, across] = [dx * cos + dy * sin, dx * sin - dy * cos];
      return along > from && along < to && across > left && across < right;
    });
  // The quays are paved all the way to the sheds and the ferry, and cars wait there.
  const isQuay = (x, y) => (x > 1790 && x < 2010 && y > 3205 && y < 3400) || x > 11400;
  // The mask covers the pavements too, and they reach the walls of the houses. The carriageways are checked below.
  const paved = DATA.scene.hortenStreets.filter(([, , , , pavement]) => Math.max(...[pavement].flat()));
  const isPavement = (x, y) =>
    paved.some(([, line, width, , pavement]) =>
      line.slice(1).some(([bx, by], i) => {
        const [ax, ay] = line[i];
        const [dx, dy] = [bx - ax, by - ay];
        const u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
        const away = Math.hypot(ax + dx * u - x, ay + dy * u - y);
        return away > width * 0.4 && away < width / 2 + Math.max(...[pavement].flat()) + 0.5;
      }),
    );
  const ALLOWED = {
    // the yards of Skoppum reach in under the houses, and stacks stand at the concrete works and the sawmill
    skoppum1: 240,
    skoppum2: 12,
    skoppum3: 2,
    skoppum5: 14,
    skoppum6: 150,
    skoppum7: 6, // the yard of Vestre Sande goes up to the barn and the porch
    skoppumnord7: 1, // the outhouse at the yard of Østre Sande
    north1: 12,
    north2: 40, // at Røre and Granly, yards and drives go up to walls, steps and terraces
    north3: 24, // buses and cars that were parked by the street at the bus factory, and sheds at the edge of yards
    north4: 3, // sheds close to the drives
    north5: 2,
    north6: 25,
    north7: 7,
    north8: 3, // corners of houses close to the street
    north10: 2,
    aasgaardstrand1: 24, // the farmyard at Ra is gravel up to the walls
    aasgaardstrand6: 7, // a bench and a tree by the harbour, and the stone, the benches and the wall of the park
    aasgaardstrand7: 2,
    aasgaardstrand8: 3,
    // on Bastøy, the yards are gravel up to the walls, and washing hangs in one of them
    bastoy2: 3,
    bastoy3: 3,
    bastoy4: 12,
    folkeskolen1: 85, // bicycles, the shed and the open shelter stand in the yards, which reach the walls
    lystlunden1: 45, // the music pavilion stands on a square of gravel, and yards reach the walls
    lystlunden2: 85, // the railing and the benches stand at the edge of the running track
    lystlunden3: 16, // the yard behind Bekkegata 15 is gravel up to the shed
    // along the canal, boats, benches, heaps of coal and houses stand on open gravel
    kanalen1: 560,
    kanalen2: 8,
    kanalen3: 20,
    semb1: 100, // the vase and the trees in the yard, the walls and steps of the park, and hedges close to the road
    semb2: 65, // the same from farther away
    semb5: 8,
    steinsnes3: 14, // the gravel yard of the nursery goes up to its houses
    langgrunn1: 5, // the yard in front of the mess building, and the drive around the dwelling
    // the naval yard is open gravel from wall to wall, with quays, docks, cranes and stacks on it
    karljohansvern1: 5000,
    karljohansvern2: 3000,
    karljohansvern3: 1500,
    karljohansvern4: 1500,
    karljohansvern5: 800,
    karljohansvern6: 300,
    karljohansvern7: 100,
    karljohansvern8: 300,
    // on the islands, houses, boats and stacks stand on open gravel. The middle of every road there is clear
    oyene1: 4,
    oyene5: 65,
    oyene7: 30,
    oyene8: 60,
    oyene12: 155,
    oyene13: 80,
    oyene14: 90,
    // in the Adal valley, yards reach trees, steps and hedges, and heaps of sand lie in the pits
    adal3: 24,
    adal7: 3,
    adal9: 2,
    adal10: 5, // timber beside the goods track at Adal station
    adal12: 8,
    adal13: 9, // the yard of Adal station goes up to the houses, a birch and the name board
    adal14: 18,
    adal15: 1,
    adal17: 12,
    southshore5: 4, // earth and planks by a new house at Mastebakke
    southshore8: 3, // the branches of spruces reach the path
    kjaer5: 1, // at Gullerød, yards go up to the walls and a tree
    kjaer6: 1,
    kjaer9: 60, // the pond at the bottom of the gravel pit by Raveien
    solhoiden1: 35, // the yard of the hotel, and the open gravel around the sheds of the quarry
    bryggeriet1: 55, // the yards of the brewery are open gravel up to the walls, with crates and barrels
    // the wall of the churchyard at Nykirke, and corners of houses and a barn close to the road
    ...{ nykirke9: 2, nykirke11: 2, nykirke12: 1, nykirke17: 1 },
    ...{ kopstad4: 1, kopstad6: 2 }, // the pumps at Kopstadkrysset, and the house by the bridge
    ...{ falkensten9: 4, falkensten17: 2 }, // planks at the burnt farm, and boats on the open shore
    borrevannet3: 105, // the yard of the waterworks goes on below the building
    keisemark21: 25, // stacks of planks and the fences between them in the yard at Tomtegata
    // petrol pumps and a house stand on open gravel, and two corners of houses come out to the edge of the street
    ...{ apenes1: 8, apenes2: 1, keisemark19: 1 },
  };
  // Around Adalstjernet there is bog and wood, and only the end of a drive. At Glenne, at Tonsåsen and on the shore
  // south of the park there are only narrow farm tracks, and so there are beside the railway at Skoppum.
  const FEWEST = {
    ...{ south5: 0, south6: 200, west6: 600 },
    glenne3: 500, // the drives to a few farms
    shore1: 150,
    north9: 500, // a narrow tile beside Storgata in Horten
    skoppum3: 500,
    skoppum6: 500,
    // north of Skoppum, some tiles have only a path or the end of a road
    skoppumnord1: 0,
    skoppumnord2: 100,
    skoppumnord4: 450,
    skoppumnord6: 150,
    skoppumnord11: 700,
    skoppumnord12: 800,
    skoppumnord13: 700,
    // on Bastøy there are few roads outside the school, and none in the woods and on the skerries
    bastoy1: 90,
    ...{ bastoy5: 10, bastoy6: 0 },
    bastoy7: 200,
    bastoy8: 400,
    bastoy9: 0,
    bastoy10: 250,
    bastoy11: 0,
    bastoy12: 0,
    semb3: 190, // one road through the woods
    semb4: 400,
    langgrunn2: 800, // one road between the halls
    birkely1: 140, // one track to the cottages
    steinsnes2: 900, // the shore at Rørestrand, with farm tracks
    steinsnes3: 400, // most of it is sea
    karljohansvern6: 500, // the shore of Møringa and the sea
    karljohansvern7: 90, // the end of the road to Vealøs
    oyene2: 50, // on the islands there are few roads, and none in the woods of Løvøya
    oyene3: 0,
    oyene6: 800,
    oyene7: 550,
    oyene9: 0,
    oyene15: 500, // the road to Vealøs
    adal4: 100, // in the Adal valley, some tiles have only the end of a road, or the edge of the map
    adal7: 200,
    adal10: 700,
    adal18: 600,
    adal19: 800,
    adal20: 0,
    adal21: 400,
    adal22: 0, // only the track into the woods
    ...{ southshore1: 300, southshore2: 450, southshore3: 150, southshore4: 550, southshore5: 500 },
    ...{ kjaer3: 450, kjaer4: 180, kjaer7: 0, kjaer8: 0, kjaer10: 140, kjaer11: 500, kjaer12: 800 }, // woods and fields
    ...{ southshore6: 550, southshore7: 300, southshore8: 400, southshore9: 180 }, // ways through the woods
    kanalen2: 500, // only the towpaths along the canal
    kanalen3: 0, // the bay west of the canal
  };
  // Around Nykirke and Falkensten many tiles are only woods and fields, so the roads are counted for the whole area.
  const WIDE = {
    nykirke: 24000,
    kopstad: 32000,
    falkensten: 26000,
    vikveien: 5000,
    borrevannet: 2300,
    skogland: 1600,
    keisemark: 48000,
    keisemarkskogen: 900,
  };
  const counted = {};
  // In the park, the stones of the pier and the breakwater lie south of y = -390.
  for (const [mask, terrain, allowed, south] of [
    ['road-mask-near', DATA.scene.nearTerrain, 30, -Infinity],
    ['road-mask-park', DATA.scene.parkTerrain, 1, -390],
    ...DATA.scene.westTiles
      .filter((tile) => !tile.fine)
      .map((tile) => [`road-mask-${tile.picture}`, tile, ALLOWED[tile.picture] ?? 0, -Infinity]),
  ]) {
    const image = new Image();
    image.src = DATA.images[mask];
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d', { willReadFrequently: true }); // stays out of the graphics memory
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const width = (terrain.nx - 1) * terrain.d;
    const depth = (terrain.ny - 1) * terrain.d;
    const blocked = [];
    let count = 0;
    for (let row = 0; row < canvas.height; row += 3)
      for (let column = 0; column < canvas.width; column += 3) {
        const i = (row * canvas.width + column) * 4;
        // red is gravel and green is asphalt; .5 is the edge of the road
        if (Math.max(pixels[i], pixels[i + 1]) / 255 < 0.66) continue;
        count++;
        const x = terrain.x0 + ((column + 0.5) / canvas.width) * width;
        const y = terrain.y0 - ((row + 0.5) / canvas.height) * depth;
        if (
          y < south ||
          isTraffic(x, y) ||
          isParked(x, y) ||
          isSchoolYard(x, y) ||
          isQuay(x, y) ||
          isPavement(x, y) ||
          isYard(x, y) ||
          isOpenFloor(x, y)
        )
          continue;
        if (!pilot.isFree(x, y) && !blocked.some(([a, b]) => Math.hypot(a - x, b - y) < 3))
          blocked.push([x, y]);
      }
    const area = terrain.picture?.replace(/\d+$/, '');
    counted[area] = (counted[area] ?? 0) + count;
    const fewest = FEWEST[terrain.picture] ?? (area in WIDE ? 0 : 1000);
    check(`${mask} covers roads`, count >= fewest, count);
    // around Torget the mask covers the pavements to the walls, and the carriageways are checked below
    if (terrain.picture == 'horten1') continue;
    check(
      `${mask} is clear`,
      blocked.length <= allowed,
      blocked.map((p) => p.map(Math.round).join(',')).join(' '),
    );
  }

  for (const [area, fewest] of Object.entries(WIDE))
    check(`the tiles of ${area} cover roads`, counted[area] >= fewest, counted[area]);

  // the grass grows along both sides of every road at Skoppum, so these lines are the middle of the roads
  const inTheWay = [];
  for (const { line } of DATA['skoppum-land'].verges.filter(
    ({ bothSides, plants }) => bothSides && plants != 'rough', // the rough grass is along the brook
  ))
    for (const [x, y] of line)
      if (!isTraffic(x, y) && !pilot.isFree(x, y)) inTheWay.push(`${Math.round(x)},${Math.round(y)}`);
  check('the roads of Skoppum are clear', !inTheWay.length, inTheWay.join(' '));

  const inStreets = [];
  for (const [name, line, width] of DATA.scene.hortenStreets)
    for (const [i, [bx, by]] of line.slice(1).entries()) {
      const [ax, ay] = line[i];
      const long = Math.hypot(bx - ax, by - ay);
      for (let along = 0; along < long; along += 1)
        for (const part of [-0.4, -0.2, 0, 0.2, 0.4]) {
          const [u, out] = [along / long, (part * width) / long];
          const [x, y] = [ax + (bx - ax) * u - (by - ay) * out, ay + (by - ay) * u + (bx - ax) * out];
          if (!isTraffic(x, y) && !isParked(x, y) && !pilot.isFree(x, y))
            inStreets.push(`${name} ${Math.round(x)},${Math.round(y)}`);
        }
    }
  check('the streets of Horten are clear', !inStreets.length, [...new Set(inStreets)].join(' '));
}
