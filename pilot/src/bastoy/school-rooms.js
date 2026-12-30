/**
 * @file The ground floor of the school on Bastøy: the hall inside the main door, the long corridor with its squared
 * border, a classroom, and the stairs in the tower up to the church. The plan and the colours of the floors are from
 * Statsbygg's protection plan, and the furniture is assumed.
 */
import { indoorPicture } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import { flatWall } from '../church/rooms/church-shapes.js';
import { hangLamp, layFloorAndCeiling, placeBench } from '../indoors/furniture.js';
import { furnishSchoolroom } from './bastoy-classroom.js';
import { LINK_WING, LONG_HOUSE } from './school-church-plan.js';
import { SCHOOL_ROOMS } from './school-rooms-plan.js';

/**
 * Tiles in the corridor: red squares with a black border, or plain red.
 *
 * @param {boolean} hasBorder - the border, or the middle
 */
function redTiles(hasBorder) {
  const map = canvasTexture(128, 128, (c) => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const isDark = hasBorder && (i + j) % 2;
        const shade = 0.9 + 0.2 * (((i * 7 + j * 13) % 5) / 5);
        c.fillStyle = `rgb(${(isDark ? [52, 50, 48] : [142, 90, 72]).map((v) => v * shade).join()})`;
        c.fillRect(i * 16, j * 16, 15.4, 15.4);
      }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * One flight of the stairs, with its underside closed.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} area - from and to along X, and from and to along Z
 * @param {number[]} heights - at both ends
 */
function layTowerFlight(house, [a, b, z0, z1], [from, to]) {
  const count = 14;
  const [run, rise] = [(b - a) / count, (to - from) / count];
  const stone = house.paint('#a7a297', { roughness: 0.7 });
  for (let i = 0; i < count; i++) {
    const top = from + rise * (i + (rise > 0 ? 1 : 0));
    house.inner.box(run + 0.03, 0.2, z1 - z0, stone, a + run * (i + 0.5), top - 0.2, (z0 + z1) / 2);
  }
  const under = house.paint('#e2ddd0', { side: 2 });
  house.inner.face(under, [a, from - 0.3, z0], [b, to - 0.3, z0], [b, to - 0.3, z1], [a, from - 0.3, z1]);
  house.floor(a, b, z0, z1, from, to);
}

/**
 * The stairs in the tower, with a wall between the two flights and a rail on it.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildTowerStairs(house) {
  const { x0, wall, landing, x1, z0, spine, z1, half } = SCHOOL_ROOMS.stairs;
  const { storey } = LONG_HOUSE;
  layTowerFlight(house, [x0, landing, spine, z1], [0, half]);
  layTowerFlight(house, [x0 + 0.25, landing, z0, spine], [storey, half]);
  house.floor(landing, x1, z0, z1, half);
  house.floor(x0 - 0.25, x0 + 0.25, z0, spine, storey);
  layFloorAndCeiling(house, [landing, x1, z0, z1], { map: redTiles(true) }, null, { floor: half });
  layFloorAndCeiling(
    house,
    [wall, x1, z0, z1],
    { colour: '#5b4a3e' },
    { colour: '#e2ddd0' },
    { floor: 0, height: 10.4 },
  );
  const lining = house.paint('#e2ddd0');
  for (const z of [2.2, 3.5]) house.inner.box(0.5, 2.2, 0.08, lining, x0 + 0.33, storey, z);
  house.inner.box(0.5, 0.06, 1.4, lining, x0 + 0.33, storey + 2.15, 2.85);
  house.inner.box(0.6, 0.06, 1.3, house.paint('#7a5b45'), x0 + 0.05, storey - 0.06, 2.85);
  // ochre below and white above, as on the landing in the photo
  const ochre = house.paint('#b98a4e', { side: 2 });
  const white = house.paint('#e2ddd0', { side: 2 });
  const parapet = (z) =>
    flatWall('l', z, [
      [x0, 0],
      [landing, 0],
      [landing, half + 0.95],
      [x0, storey + 0.95],
    ]);
  for (const e of [-1, 1]) house.inner.add(parapet(spine + e * 0.08), e < 0 ? ochre : white, 0, 0, 0);
  const run = Math.hypot(landing - x0, storey - half);
  const turn = -Math.atan2(storey - half, landing - x0);
  const rail = house.paint('#5f3d26', { roughness: 0.5 });
  const middle = (x0 + landing) / 2;
  house.inner.box(run, 0.07, 0.26, rail, middle, (half + storey) / 2 + 0.93, spine, 0, 0, turn);
  house.inner.box(0.16, half + 1, 0.2, ochre, landing + 0.02, 0, spine);
  house.block(middle, spine, (landing - x0) / 2, 0.24, 0, storey + 1);
  hangLamp(house, 20.6, (z0 + z1) / 2, { drop: 2.2, radius: 0.2, ceiling: 10.4 });
}

/**
 * Furnishes the ground floor.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishSchoolRooms(house) {
  const { corridor, hall, link } = SCHOOL_ROOMS;
  const south = LONG_HOUSE.x0;
  const ceiling = { colour: '#e4dfd2' };
  layFloorAndCeiling(house, [south, hall.x0, corridor.z0 + 0.5, corridor.z1], { map: redTiles(false) });
  layFloorAndCeiling(house, [south, hall.x0, corridor.z0, corridor.z0 + 0.5], { map: redTiles(true) });
  // the hall has a wall across its outer corner
  const corner = (y) => [
    [hall.x0, y, corridor.z0],
    [hall.x1, y, corridor.z0],
    [hall.x1, y, hall.z1],
    [link.x0 - 0.2, y, hall.z1],
    [hall.x0, y, 5.2],
  ];
  const tiles = indoorPicture(house.name, redTiles(false));
  tiles.side = THREE.DoubleSide;
  house.inner.face(tiles, ...corner(0.025));
  house.inner.box(hall.x0 - south, 0.05, 2.7, house.paint(ceiling.colour), (south + hall.x0) / 2, 4.35, 3.64);
  house.inner.face(house.paint(ceiling.colour, { side: 2 }), ...corner(3.88));
  layFloorAndCeiling(house, [link.x0, link.x1, link.z0, LINK_WING.z1], { map: redTiles(false) });
  house.inner.box(
    2,
    0.05,
    LINK_WING.z1 - link.z0,
    house.paint(ceiling.colour),
    13.4,
    3.85,
    (link.z0 + LINK_WING.z1) / 2,
  );
  house.floor(south, hall.x1 + 0.2, corridor.z0, corridor.z1 + 0.1);
  house.floor(hall.x0, hall.x1 + 0.2, corridor.z1, hall.z1);
  house.floor(SCHOOL_ROOMS.classroom.x0, hall.x1, SCHOOL_ROOMS.classroom.z0, corridor.z0);
  house.floor(link.x0, link.x1, hall.z1 - 0.1, LINK_WING.z1 + 0.1);
  furnishSchoolroom(house);
  buildTowerStairs(house);
  for (const X of [-7.6, 2]) placeBench(house, X, corridor.z0 + 0.32, 0, 2, {});
  // pegs along the corridor
  const wood = house.paint('#6a4a30');
  const iron = house.paint('#8b8a80', { metalness: 0.5 });
  for (const X of [-9.6, 0]) {
    house.inner.box(2.4, 0.12, 0.03, wood, X, 1.6, corridor.z0 + 0.09);
    for (let i = 0; i < 12; i++)
      house.inner.box(0.03, 0.04, 0.1, iron, X - 1.1 + i * 0.2, 1.6, corridor.z0 + 0.14);
  }
  for (const X of [-12, -6, 0, 6]) hangLamp(house, X, 3.7, { drop: 0.8, radius: 0.16 });
  hangLamp(house, 12.2, 4.6, { drop: 0.7, radius: 0.18, ceiling: 3.88 });
  for (const Z of [10, 15]) hangLamp(house, 13.4, Z, { drop: 0.7, radius: 0.15, ceiling: 3.85 });
}
