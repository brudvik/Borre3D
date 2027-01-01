/**
 * @file The passage of brick in the battery at Møringa: the front with its loopholes and two doors, the vaulted
 * passage behind it, and the seven vaulted rooms.
 *
 * The front is from a photo on Wikimedia Commons. How the rooms lie behind the passage is assumed.
 */
import { archOutline, flatWall, levelFloor, rectangle, reveal } from '../../church/rooms/church-shapes.js';
import { paint } from '../../core/materials.js';
import { obstacles } from '../../core/meshes.js';
import { addFloor } from '../../core/storeys.js';
import { STONE } from '../../shading/masonry.js';
import { BATTERY_TOP, GALLERY_DEPTHS, GALLERY_HALVES, galleryPoint, ruledSurface } from './battery-plan.js';

/** Where the vaults begin, and how high they are in the middle. */
const GALLERY_VAULTS = { spring: 1.55, passage: 2.5, rooms: 2.55 };

/** The height of the floor in the passage above the ground outside. */
const STONE_FLOOR = 0.06;

/** Half the width of a loophole, its sill and its top. */
const LOOPHOLE = { half: 0.06, low: 1.35, high: 1.85 };

/**
 * The outline of a door, at a place along the wall.
 *
 * @param {number} at - its middle
 * @param {number} [half] - half its width
 */
const doorwayAt = (at, half = 0.47) => archOutline(at, half, 0, 1.72, 2.12, 8);

/** Materials of the passage, for the outside and for the inside. */
const galleryLooks = (house) => ({
  brick: paint('#b98877', { kind: 6, side: 2 }),
  edge: paint('#b0776a', { kind: 6, side: 2 }),
  granite: paint('#8b8580', { kind: STONE.hewn, side: 2 }),
  sheet: paint('#4b4a48', { roughness: 0.9 }),
  iron: paint('#2f3233', { roughness: 0.6 }),
  inBrick: house.paint('#b58474', { kind: 6, side: 2 }),
  inLime: house.paint('#d3c8b4', { kind: 5, side: 2 }),
  inStone: house.paint('#a89f90', { kind: STONE.rubble, side: 2 }),
  inFloor: house.paint('#a09787', { kind: STONE.hewn, side: 2 }),
  wood: house.paint('#9b7d5a', { kind: 1, side: 2 }),
});

/**
 * Stops the visitor in front of something that lies along one half of the passage.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} half - one of GALLERY_HALVES
 * @param {number[]} place - from and to along it, and from and to inwards
 */
function blockGallery(house, half, [s0, s1, d0, d1]) {
  const middle = house.toGround(...galleryPoint(half, (s0 + s1) / 2, (d0 + d1) / 2));
  const size = [(s1 - s0) / 2, (d1 - d0) / 2];
  obstacles.push([...middle, house.angle + half.turn, ...size, house.base - 1, house.base + 2.4]);
}

/**
 * The front: brick on a footing of granite, a loophole for each metre, and a gate of iron bars in the doorway.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} half - one of GALLERY_HALVES
 * @param {function(Object, THREE.BufferGeometry, THREE.Material): void} put - adds a shape of this half to a builder
 * @param {Object} looks - from galleryLooks
 */
function buildGalleryFront(house, half, put, looks) {
  const { from, to, door, mitre } = half;
  const deep = GALLERY_DEPTHS.passage;
  const slits = [];
  for (let s = Math.ceil(from + 0.7); s < to - 0.4; s++)
    if (Math.abs(s - door) > 0.95)
      slits.push(rectangle(s - LOOPHOLE.half, s + LOOPHOLE.half, LOOPHOLE.low, LOOPHOLE.high));
  const doorway = doorwayAt(door);
  const lowDoorway = doorway.map(([s, y]) => [s, Math.min(y, GALLERY_VAULTS.spring)]);
  const holes = [doorway, ...slits];
  put(house.outer, flatWall('l', 0, rectangle(from, to, -0.9, BATTERY_TOP.wall), holes), looks.brick);
  for (const hole of holes) put(house.outer, reveal('l', 0, hole, deep, hole, 1), looks.edge);
  const inner = [from + (from ? 0 : mitre * deep), to + (to ? 0 : mitre * deep)];
  put(
    house.inner,
    flatWall('l', deep, rectangle(...inner, 0, GALLERY_VAULTS.spring + 0.02), [lowDoorway, ...slits]),
    looks.inBrick,
  );
  // stones along the foot, a ring of bricks around the doorway, and sheets of iron along the top
  for (const [a, b] of [
    [from, door - 0.5],
    [door + 0.5, to],
  ]) {
    const foot = new THREE.BoxGeometry(b - a, 1.1, 0.16).translate((a + b) / 2, -0.33, -0.02);
    put(house.outer, foot, looks.granite);
  }
  const ring = doorwayAt(door, 0.69).map(([s, y]) => [s, y > 1.72 ? y + 0.22 : Math.max(y, 0)]);
  put(house.outer, flatWall('l', -0.03, ring, [doorway]), looks.edge);
  const sheet = new THREE.BoxGeometry(to - from + 0.2, 0.05, 0.9).rotateX(-0.12);
  put(house.outer, sheet.translate((from + to) / 2, BATTERY_TOP.wall + 0.03, 0.2), looks.sheet);
  // the gate stands open against the wall of the passage
  const gate = [];
  for (let i = 0; i < 7; i++)
    gate.push(new THREE.BoxGeometry(0.02, 1.95, 0.02).translate(0.06 + i * 0.14, 1, 0));
  for (const y of [0.1, 1, 1.9]) gate.push(new THREE.BoxGeometry(0.94, 0.05, 0.03).translate(0.47, y, 0));
  for (const bar of gate) put(house.outer, bar.rotateY(-1.35).translate(door - 0.47, 0, deep), looks.iron);
  blockGallery(house, half, [from, door - 0.47, 0, deep]);
  blockGallery(house, half, [door + 0.47, to, 0, deep]);
}

/**
 * The passage with its vault, and the wall with the openings to the rooms.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} half - one of GALLERY_HALVES
 * @param {function(Object, THREE.BufferGeometry, THREE.Material): void} put - adds a shape of this half to a builder
 * @param {Object} looks - from galleryLooks
 */
function buildPassageVault(house, half, put, looks) {
  const { from, to, mitre, rooms, door } = half;
  const { passage, partition, rooms: inside } = GALLERY_DEPTHS;
  const [start, end] = [(d) => (from ? from + 0.3 : mitre * d), (d) => (to ? to - 0.3 : mitre * d)];
  const arch = Array.from({ length: 11 }, (_, i) => {
    const t = (Math.PI * i) / 10;
    const wide = (partition - passage) / 2;
    return [
      passage + wide - wide * Math.cos(t),
      GALLERY_VAULTS.spring + (GALLERY_VAULTS.passage - GALLERY_VAULTS.spring) * Math.sin(t),
    ];
  });
  const line = (place) => arch.map(([d, y]) => [place(d), y, d]);
  put(house.inner, ruledSurface(line(start), line(end)), looks.inLime);
  const isNorth = to > 0;
  const last = isNorth ? end(0) : start(0);
  const across = [[passage, 0], [partition, 0], ...arch.slice().reverse()];
  put(house.inner, flatWall('g', last, across), looks.inBrick);
  const openings = rooms.map(([a, b]) => doorwayAt((a + b) / 2, 0.5));
  // the vault begins lower than the top of the openings, so that they cut into it
  const low = openings.map((hole) => hole.map(([s, y]) => [s, Math.min(y, GALLERY_VAULTS.spring)]));
  const wall = rectangle(start(partition), end(partition), 0, GALLERY_VAULTS.spring + 0.02);
  put(house.inner, flatWall('l', partition, wall, low), looks.inBrick);
  for (const hole of low) put(house.inner, reveal('l', partition, hole, inside, hole, 1), looks.inBrick);
  put(
    house.inner,
    levelFloor([start(passage), end(passage), passage - 0.6, inside], STONE_FLOOR),
    looks.inFloor,
  );
  // what one cannot walk through
  let at = start(partition) - 0.6;
  for (const [a, b] of rooms) {
    const middle = (a + b) / 2;
    blockGallery(house, half, [at, middle - 0.5, partition, inside]);
    at = middle + 0.5;
  }
  blockGallery(house, half, [at, end(partition) + 0.6, partition, inside]);
  blockGallery(house, half, isNorth ? [last, last + 0.5, 0, 6] : [last - 0.5, last, 0, 6]);
  return door;
}

/**
 * The rooms, each with a vault from wall to wall, natural stone at the back and old racks of wood in some of them.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} half - one of GALLERY_HALVES
 * @param {function(Object, THREE.BufferGeometry, THREE.Material): void} put - adds a shape of this half to a builder
 * @param {Object} looks - from galleryLooks
 */
function buildGalleryRooms(house, half, put, looks) {
  const { rooms: inside, back } = GALLERY_DEPTHS;
  half.rooms.forEach(([a, b], i) => {
    const middle = (a + b) / 2;
    const outline = [
      [a, 0],
      [b, 0],
    ].concat(
      Array.from({ length: 11 }, (_, k) => {
        const t = (Math.PI * k) / 10;
        return [
          middle + ((b - a) / 2) * Math.cos(t),
          GALLERY_VAULTS.spring + (GALLERY_VAULTS.rooms - GALLERY_VAULTS.spring) * Math.sin(t),
        ];
      }),
    );
    const doorway = doorwayAt(middle, 0.5).map(([s, y]) => [s, Math.min(y, GALLERY_VAULTS.spring)]);
    put(house.inner, flatWall('l', inside, outline, [doorway]), looks.inBrick);
    put(house.inner, flatWall('l', back, outline), looks.inStone);
    const points = [...outline.slice(1), outline[0]];
    put(
      house.inner,
      ruledSurface(
        points.map(([s, y]) => [s, y, inside]),
        points.map(([s, y]) => [s, y, back]),
      ),
      looks.inLime,
    );
    put(house.inner, levelFloor([a, b, inside, back], STONE_FLOOR), looks.inFloor);
    blockGallery(house, half, [b, b + 0.4, inside, back]);
    if (i % 2) return;
    // a rack for what was kept here
    const wide = b - a - 0.5;
    for (const y of [0.35, 0.95]) {
      const shelf = new THREE.BoxGeometry(wide, 0.05, 0.6).translate(middle, y + STONE_FLOOR, back - 0.36);
      put(house.inner, shelf, looks.wood);
    }
    for (const s of [a + 0.3, middle, b - 0.3])
      for (const d of [back - 0.1, back - 0.62])
        put(house.inner, new THREE.BoxGeometry(0.07, 1.25, 0.07).translate(s, 0.62, d), looks.wood);
    blockGallery(house, half, [a, b, back - 0.7, back]);
  });
  blockGallery(house, half, [
    half.rooms[0][0] - 1,
    half.rooms[half.rooms.length - 1][1] + 0.5,
    back,
    back + 0.5,
  ]);
}

/**
 * Builds the whole passage.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildBatteryGallery(house) {
  const looks = galleryLooks(house);
  for (const half of GALLERY_HALVES) {
    const put = (build, geometry, material) => build.add(geometry, material, 0, 0, 0, 0, half.turn);
    buildGalleryFront(house, half, put, looks);
    buildPassageVault(house, half, put, looks);
    buildGalleryRooms(house, half, put, looks);
    const [low, high] = [half.from - 0.4, half.to + 0.4];
    const heights = [house.base + STONE_FLOOR, house.base + STONE_FLOOR];
    const at = house.toGround(...galleryPoint(half, (low + high) / 2, 2.9));
    addFloor({ at, angle: house.angle + half.turn, half: [(high - low) / 2, 3.1], heights, along: 'x' });
    // the lamps and the sounds of a room, in squares along the passage
    for (let s = low + 1; s < high; s += 1.5) {
      const [X, Z] = galleryPoint(half, s, 3.1);
      house.floors.push([X - 0.9, X + 0.9, Z - 2.3, Z + 2.5]);
    }
  }
}
