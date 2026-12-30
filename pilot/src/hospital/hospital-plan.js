/**
 * @file Measures and rooms of Horten sykehus, HORTEN-377, which opened on 23 April 1954.
 *
 * X runs east along the front from the place where the low west wing meets the high main house, and Z runs
 * south, out of the front. Heights are above the floor of the basement. Outlines and roofs are measured in the
 * laser scan and in the aerial photo of 18 May 1964, and the windows in Widerøe's photos of 1960, 1962 and 1964
 * (National Library of Norway).
 *
 * Which rooms each storey had is told in Gjengangeren of 23 April 1954 and in «Vestfold forente sykehus
 * 1948–1958». Where the walls between them stood is not known, and is worked out from the windows and the
 * numbers of beds.
 */

/** Metres east and north, height of the basement floor, and direction of the front. */
export const HOSPITAL_PLACE = [918.1, 3436.1, 61.45, 0.158];

/** Heights of the five floors. */
export const HOSPITAL_FLOORS = [0, 3.1, 6.3, 9.5, 12.7];

/** From a floor to the ceiling. */
export const ROOM_HEIGHT = 2.85;

/** The high main house. */
export const MAIN_BLOCK = { x0: 0, x1: 30.3, z0: -14.8, z1: 0, top: 15.95 };

/** The west wing, which is one storey lower. */
export const WEST_WING = { x0: -33.2, x1: 0, z0: -13.4, z1: 0, top: 12.7 };

/** The north wing, with a terrace on its roof. The floor for the maternity ward was added while they built. */
export const NORTH_WING = { x0: -2.8, x1: 10.5, z0: -23.8, z1: -14.8, top: 12.7 };

/** The corridor from end to end: its south and north wall. */
export const WARD_CORRIDOR = { z1: -6, z0: -8.3 };

/** The corridor into the north wing. */
export const NORTH_PASSAGE = { x0: 5.1, x1: 7.3 };

/** The open terraces at the south-west corner, on the second and the third floor. */
export const SICK_TERRACE = { x1: -28.3, z0: -6, columns: 3 };

/** The terrace of the staff, sunk into the roof of the west wing. */
export const STAFF_TERRACE = { x0: -5.3, z0: -7, z1: -0.75 };

/** The stairs: outer sides of the two flights, the space between them, and where they start and turn. */
export const STAIRWELL = { x0: 0.14, x1: 3.1, middle: 1.62, z1: -8.75, turn: -11.75, z0: -13.2 };

/** Middles of the windows in the fronts. */
export const WINDOW_COLUMNS = {
  west: Array.from({ length: 9 }, (_, i) => -26.6 + 3.1375 * i),
  main: Array.from({ length: 9 }, (_, i) => 1.65 + 3.3 * i),
  gable: [-10.5, -7.5, -4.5, -1.5],
  westBasement: Array.from({ length: 20 }, (_, i) => -31.1 + 1.563 * i),
  mainBasement: Array.from({ length: 13 }, (_, i) => 1.65 + 1.65 * i),
};

/**
 * The rooms on both sides of the corridor, by floor: from, to, and what it is. `door` is where its door is, `isShut`
 * says that the door never opens, and `isGlazed` that the wall to the corridor is of glass.
 */
export const HOSPITAL_ROOMS = [
  {
    south: [
      { x0: -33.2, x1: -18.76, use: 'laundry', door: -20.2 },
      { x0: -18.76, x1: -9.35, use: 'linen', door: -11 },
      { x0: -9.35, x1: 0, use: 'stores', door: -1.4 },
      { x0: 0, x1: 8.2, use: 'chapel', door: 6.9 },
      { x0: 8.2, x1: 14.8, use: 'cloakroom', door: 9.4 },
      { x0: 14.8, x1: 21.5, use: 'cloakroom', door: 16 },
      { x0: 21.5, x1: 30.3, use: 'entrance', isOpen: true },
    ],
    north: [
      { x0: -33.2, x1: -22, use: 'closed', door: -24, isShut: true },
      { x0: -22, x1: -9.35, use: 'boilers', door: -11 },
      { x0: -9.35, x1: 0, use: 'closed', door: -6, isShut: true },
      { x0: 7.3, x1: 16.5, use: 'closed', door: 12, isShut: true },
      { x0: 16.5, x1: 30.3, use: 'closed', door: 20, isShut: true },
    ],
  },
  {
    south: [
      { x0: -33.2, x1: -18.76, use: 'bedHall', door: -20.2 },
      { x0: -18.76, x1: -9.35, use: 'xray', door: -10.7 },
      { x0: -9.35, x1: 0, use: 'films', door: -1.4 },
      { x0: 0, x1: 6.6, use: 'laboratory', door: 5.4 },
      { x0: 6.6, x1: 9.9, use: 'dressing', door: 7.5 },
      { x0: 9.9, x1: 13.2, use: 'consulting', door: 10.8 },
      { x0: 13.2, x1: 16.5, use: 'consulting', door: 14.1 },
      { x0: 16.5, x1: 19.8, use: 'dressing', door: 17.4 },
      { x0: 19.8, x1: 30.3, use: 'waiting', isOpen: true },
    ],
    north: [
      { x0: -33.2, x1: -18.76, use: 'closed', door: -22, isShut: true },
      { x0: -18.76, x1: -9.35, use: 'archive', door: -11 },
      { x0: -9.35, x1: 0, use: 'closed', door: -5, isShut: true },
      { x0: 7.3, x1: 14.8, use: 'closed', door: 11, isShut: true },
      { x0: 14.8, x1: 21.5, use: 'closed', door: 18, isShut: true },
      { x0: 21.5, x1: 25.2, use: 'backDoor', isOpen: true },
      { x0: 25.2, x1: 30.3, use: 'closed', door: 27, isShut: true },
    ],
  },
  {
    south: [
      { x0: -28.3, x1: -18.76, use: 'fiveBeds', door: -20.2 },
      { x0: -18.76, x1: -9.35, use: 'fiveBeds', door: -10.8 },
      { x0: -9.35, x1: 0, use: 'fiveBeds', door: -1.4 },
      { x0: 0, x1: 3.3, use: 'office', door: 0.9 },
      { x0: 3.3, x1: 6.6, use: 'office', door: 4.2 },
      { x0: 6.6, x1: 9.9, use: 'office', door: 7.5 },
      { x0: 9.9, x1: 13.2, use: 'office', door: 10.8 },
      { x0: 13.2, x1: 16.5, use: 'threeBeds', door: 14.1 },
      { x0: 16.5, x1: 19.8, use: 'threeBeds', door: 17.4 },
      { x0: 19.8, x1: 23.1, use: 'threeBeds', door: 20.7 },
      { x0: 23.1, x1: 30.3, use: 'headOffice', door: 24.2 },
    ],
    north: [
      { x0: -33.2, x1: -28.3, use: 'dayRoom', isOpen: true },
      { x0: -28.3, x1: -24.7, use: 'twoBeds', door: -25.6 },
      { x0: -24.7, x1: -21.1, use: 'twoBeds', door: -22 },
      { x0: -21.1, x1: -17.5, use: 'twoBeds', door: -18.4 },
      { x0: -17.5, x1: -14.8, use: 'oneBed', door: -15.6 },
      { x0: -14.8, x1: -12.1, use: 'oneBed', door: -12.9 },
      { x0: -12.1, x1: -9.4, use: 'oneBed', door: -10.2 },
      { x0: -9.4, x1: -6.9, use: 'bath', door: -7.7 },
      { x0: -6.9, x1: -4.4, use: 'closed', door: -5.6, isShut: true },
      { x0: -4.4, x1: 0, use: 'glassOffice', door: -0.8, isGlazed: true },
      { x0: 7.3, x1: 11.4, use: 'reception', door: 8.4 },
      { x0: 11.4, x1: 15.2, use: 'consulting', door: 12.4 },
      { x0: 15.2, x1: 19.8, use: 'pharmacy', door: 16.4 },
      { x0: 19.8, x1: 25.2, use: 'closed', door: 22, isShut: true },
      { x0: 25.2, x1: 30.3, use: 'closed', door: 27, isShut: true },
    ],
    wing: [
      { z0: -18.6, z1: -13.6, use: 'parlour', door: -17.4 },
      { z0: -23.6, z1: -18.6, use: 'library', door: -19.8 },
    ],
  },
  {
    south: [
      { x0: -28.3, x1: -18.76, use: 'fiveBeds', door: -20.2 },
      { x0: -18.76, x1: -9.35, use: 'fiveBeds', door: -10.8 },
      { x0: -9.35, x1: 0, use: 'fiveBeds', door: -1.4 },
      { x0: 0, x1: 3.3, use: 'office', door: 0.9 },
      { x0: 3.3, x1: 6.6, use: 'plaster', door: 4.2 },
      { x0: 6.6, x1: 9.9, use: 'changing', door: 7.5 },
      { x0: 9.9, x1: 13.2, use: 'changing', door: 10.8 },
      { x0: 13.2, x1: 16.5, use: 'dressing', door: 14.1 },
      { x0: 16.5, x1: 23.1, use: 'recovery', door: 17.6 },
      { x0: 23.1, x1: 30.3, use: 'closed', door: 25, isShut: true },
    ],
    north: [
      { x0: -33.2, x1: -28.3, use: 'dayRoom', isOpen: true },
      { x0: -28.3, x1: -24.7, use: 'twoBeds', door: -25.6 },
      { x0: -24.7, x1: -21.1, use: 'twoBeds', door: -22 },
      { x0: -21.1, x1: -17.5, use: 'twoBeds', door: -18.4 },
      { x0: -17.5, x1: -14.8, use: 'oneBed', door: -15.6 },
      { x0: -14.8, x1: -12.1, use: 'oneBed', door: -12.9 },
      { x0: -12.1, x1: -9.4, use: 'oneBed', door: -10.2 },
      { x0: -9.4, x1: -6.9, use: 'bath', door: -7.7 },
      { x0: -6.9, x1: -4.4, use: 'closed', door: -5.6, isShut: true },
      { x0: -4.4, x1: 0, use: 'glassOffice', door: -0.8, isGlazed: true },
      { x0: 7.3, x1: 10.5, use: 'preparation', door: 8.4 },
      { x0: 10.5, x1: 17, use: 'largeTheatre', door: 12, isWide: true },
      { x0: 17, x1: 20.2, use: 'sterilising', door: 18.6 },
      { x0: 20.2, x1: 25.2, use: 'smallTheatre', door: 21.6, isWide: true },
      { x0: 25.2, x1: 30.3, use: 'closed', door: 27, isShut: true },
    ],
    wing: [
      { z0: -16.9, z1: -13.6, use: 'delivery', door: -15.8 },
      { z0: -20.3, z1: -16.9, use: 'mothers', door: -19.2 },
      { z0: -23.6, z1: -20.3, use: 'mothers', door: -22.4 },
    ],
  },
  {
    south: [
      { x0: 0, x1: 7.5, use: 'lounge', door: 6.3 },
      { x0: 7.5, x1: 15, use: 'lounge', door: 13.6 },
      { x0: 15, x1: 22.5, use: 'lounge', door: 21 },
      { x0: 22.5, x1: 30.3, use: 'dining', door: 24 },
    ],
    north: [
      { x0: 7.3, x1: 23.6, use: 'kitchen', door: 10, isWide: true },
      { x0: 23.6, x1: 27, use: 'nightRoom', door: 24.8 },
      { x0: 27, x1: 30.3, use: 'nightRoom', door: 28 },
    ],
  },
];

/** The two rooms on the other side of the corridor in the north wing, from north to south. */
export const NORTH_EAST_ROOMS = [
  { z0: -23.6, z1: -19, door: -20.2 },
  { z0: -19, z1: -14.8, door: -16.2 },
];

/** Where the ground is cut away below the hospital: metres east and north, angle, half length and half width. */
export const hospitalCellars = () => {
  const [x, y, , angle] = HOSPITAL_PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [WEST_WING, MAIN_BLOCK, NORTH_WING].map(({ x0, x1, z0, z1 }) => {
    const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
    return [x + cos * X + sin * Z, y + sin * X - cos * Z, angle, (x1 - x0) / 2 - 0.05, (z1 - z0) / 2 - 0.05];
  });
};
