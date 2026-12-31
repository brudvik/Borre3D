/**
 * @file Measures of Horten folkeskole, HORTEN-481: the walls with their windows, and the roofs.
 *
 * The outline is today's (OpenStreetMap), and it agrees with the aerial photo of 18 May 1964. Heights, windows and the
 * shape of the roof were measured in Widerøe's colour photo of 1960, after working out where the camera had been. That
 * photo shows the sides to the east and the south. The windows to the west follow the shadows in the aerial photo, and
 * those to the north are assumed.
 *
 * Heights are metres above `SCHOOL_LEVEL`, and places are metres east and north.
 */

/** What the heights are measured from, in metres above the sea. */
export const SCHOOL_LEVEL = 26;

/** The place that the parts of the school are measured from. */
export const SCHOOL_MIDDLE = [1421, 3430];

/** Where the walls end below the roof. */
export const SCHOOL_EAVES = 17;

/** The same windows on every floor of the sides that the photo of 1960 does not show: sill, height and rows. */
const PLAIN_FLOORS = [
  [3.9, 2.2, 3],
  [7.35, 2.45, 4],
  [11.05, 2.45, 4],
  [14.6, 2, 2],
];

/**
 * Rows of windows of one width on all four floors.
 *
 * @param {number} wide - metres
 * @param {number[]} places - metres from the left end of the wall
 */
const onAllFloors = (wide, places) =>
  PLAIN_FLOORS.map(([sill, high, rows]) => [sill, high, rows, places.map((at) => [at, wide])]);

/** The places of windows that are equally wide. */
const alike = (wide, places) => places.map((at) => [at, wide]);

/**
 * The walls, each from its left end to its right end as seen from outside. `stone` is how high the rough stone goes,
 * and `grey` how high the ground floor of grey plaster goes. `rows` are windows as
 * `[sill, height, rows of panes, places]`, with a middle and a width for each place. `room` is what is behind the
 * glass, when it is classrooms.
 */
export const SCHOOL_WALLS = [
  {
    what: 'the long side to the east',
    ...{ from: [1431.3, 3410.4], to: [1431.3, 3436.6], stone: 2.65, grey: 5.75, room: 'longRooms' },
    rows: [
      [
        ...[3.65, 2.25, 3],
        [
          [1.5, 2.85],
          [5.6, 2.9],
          [10.15, 2.95],
          [14.6, 2.95],
          [19, 2.9],
          [23.45, 2.85],
        ],
      ],
      [7.35, 2.45, 4, alike(1.36, [1.05, 3.35, 5.65, 9.9, 12.2, 14.5, 18.8, 21.1, 23.4])],
      [11.05, 2.45, 4, alike(1.36, [1.05, 3.35, 5.65, 9.9, 12.2, 14.5, 18.8, 21.1, 23.4])],
      [
        ...[15.15, 1.7, 2],
        [
          [1.4, 2.05],
          [5, 2.2],
          [9.8, 2.75],
          [14.3, 2.8],
          [18.7, 2.8],
          [23.15, 2.8],
        ],
      ],
    ],
    arches: [1.6, 6.1, 10.7, 15.2, 19.7, 24.2],
    // the string course below the top floor begins at the third window
    courses: [[8.1, 26.2, 14.1]],
  },
  { from: [1431.3, 3436.6], to: [1432, 3436.6], stone: 1.9, grey: 5.15 },
  {
    what: 'the northern part to the east, with the door',
    ...{ from: [1432, 3436.6], to: [1432, 3457], stone: 1.9, grey: 5.15, room: 'northRooms' },
    rows: [
      [2.5, 2.6, 3, alike(2.95, [3.5, 7.5, 15.25])],
      [6.35, 2.9, 4, alike(2.4, [3.25, 7.2, 11.05, 14.9])],
      [10.15, 2.9, 4, alike(2.4, [3.25, 7.2, 11.05, 14.9])],
      [14.25, 2.2, 2, alike(2.4, [3.25, 7.2, 11.05, 14.9])],
    ],
    lowArches: [3.3, 7.2, 15.6],
    peaks: [3.25, 7.2, 11.05, 14.9],
  },
  {
    what: 'the south side, west of the stairs',
    ...{ from: [1410.3, 3410.4], to: [1417.8, 3410.4], stone: 0, grey: 5.4 },
    rows: [[14.75, 1.65, 2, [[3.8, 2.2]]]],
    courses: [[0, 7.5, 14.15]],
  },
  {
    what: 'the south side, east of the stairs',
    ...{ from: [1423.1, 3410.4], to: [1431.3, 3410.4], stone: 0, grey: 5.6 },
    rows: [[14.75, 1.65, 2, [[3.7, 2.2]]]],
    courses: [[0, 8.2, 14.15]],
  },
  {
    what: 'the tower with the stairs',
    ...{ from: [1417.8, 3407.7], to: [1423.1, 3407.7], stone: 0, grey: 5.4 },
    rows: [
      [2.35, 1.05, 2, [[2.6, 2.1]]],
      [5.7, 1.8, 3, alike(0.8, [1.95, 3.35])],
      [8.6, 2.6, 4, alike(0.8, [1.95, 3.35])],
      [12.3, 1.5, 3, alike(0.8, [1.95, 3.35])],
      [15.9, 0.9, 2, alike(0.8, [1.95, 3.35])],
    ],
    blindArches: [1.95, 3.35],
  },
  { from: [1417.8, 3410.4], to: [1417.8, 3407.7], stone: 0, grey: 5.4 },
  { from: [1423.1, 3407.7], to: [1423.1, 3410.4], stone: 0, grey: 5.4 },
  {
    what: 'the side to the west',
    ...{ from: [1411, 3439.4], to: [1411, 3420.5], stone: 3, grey: 6.2 },
    rows: onAllFloors(1.9, [2, 5, 8, 11, 14, 17]),
  },
  { from: [1411, 3420.5], to: [1410.3, 3420.5], stone: 3, grey: 6.2 },
  {
    what: 'the gable to the west',
    ...{ from: [1410.3, 3420.5], to: [1410.3, 3410.4], stone: 3, grey: 6.2, gable: 21.6 },
    rows: onAllFloors(1.6, [3.2, 6.9]).slice(1),
  },
  {
    what: 'the wing, to the south',
    ...{ from: [1394.1, 3439.4], to: [1411, 3439.4], stone: 3, grey: 6.2 },
    rows: onAllFloors(2.1, [3, 7.2, 11.4, 15.2]),
  },
  {
    what: 'the wing, to the west',
    ...{ from: [1394.1, 3455.2], to: [1394.1, 3439.4], stone: 3, grey: 6.2 },
    rows: onAllFloors(1.6, [3, 7.9, 12.8]),
  },
  {
    what: 'the wing, to the north',
    ...{ from: [1406, 3455.2], to: [1394.1, 3455.2], stone: 3, grey: 6.2 },
    rows: onAllFloors(1.6, [3, 8.9]),
  },
  { from: [1406, 3450.6], to: [1406, 3455.2], stone: 3, grey: 6.2 },
  { from: [1411, 3450.6], to: [1406, 3450.6], stone: 3, grey: 6.2 },
  { from: [1411, 3457], to: [1411, 3450.6], stone: 3, grey: 6.2 },
  {
    what: 'the northern part, to the north',
    ...{ from: [1432, 3457], to: [1411, 3457], stone: 1.9, grey: 5.15 },
    rows: onAllFloors(2.1, [3.4, 8, 12.8, 17.4]),
  },
];

/**
 * The planes of the roofs, with the two ends of the eaves first, each as metres east and north and a height. The roof
 * of the northern part is a pyramid. It is a little higher than the long roof, which runs into it.
 */
export const SCHOOL_ROOFS = [
  // the long roof: east, south and west
  [
    [1431.75, 3409.95, 17.05],
    [1431.75, 3446, 17.05],
    [1420.85, 3446, 24.1],
    [1420.85, 3418.4, 24.1],
  ],
  [
    [1409.95, 3409.95, 17.05],
    [1431.75, 3409.95, 17.05],
    [1420.85, 3418.4, 24.1],
  ],
  [
    [1409.95, 3440, 17.05],
    [1409.95, 3420.95, 17.05],
    [1417.37, 3415.5, 21.85],
    [1420.85, 3418.4, 24.1],
    [1420.85, 3446, 24.1],
  ],
  // the gable to the west, whose ridge goes across
  [
    [1409.9, 3409.95, 17.05],
    [1410, 3409.95, 17.05],
    [1417.3, 3415.6, 21.85],
    [1409.9, 3415.5, 21.85],
  ],
  [
    [1410, 3420.95, 17.05],
    [1409.9, 3420.95, 17.05],
    [1409.9, 3415.5, 21.85],
    [1417.4, 3415.5, 21.85],
  ],
  // the pyramid
  [
    [1432.45, 3436.15, 17.05],
    [1432.45, 3457.45, 17.05],
    [1421.5, 3446.8, 25.2],
  ],
  [
    [1432.45, 3457.45, 17.05],
    [1410.55, 3457.45, 17.05],
    [1421.5, 3446.8, 25.2],
  ],
  [
    [1410.55, 3457.45, 17.05],
    [1410.55, 3436.15, 17.05],
    [1421.5, 3446.8, 25.2],
  ],
  // the wing, and the part of it that turns to the north
  [
    [1393.65, 3438.95, 17.05],
    [1411, 3438.95, 17.05],
    [1416, 3445, 20.5],
    [1398.6, 3445, 20.5],
  ],
  [
    [1411, 3451.05, 17.05],
    [1400, 3451.05, 17.05],
    [1400, 3445, 20.5],
    [1416, 3445, 20.5],
  ],
  [
    [1393.65, 3455.65, 17.05],
    [1393.65, 3438.95, 17.05],
    [1398.6, 3445, 20.5],
    [1399.9, 3450.5, 20.5],
  ],
  [
    [1406.45, 3455.65, 17.05],
    [1393.65, 3455.65, 17.05],
    [1399.9, 3450.5, 20.5],
  ],
  [
    [1406.45, 3450, 17.05],
    [1406.45, 3455.65, 17.05],
    [1399.9, 3450.5, 20.5],
    [1399.9, 3445, 20.5],
  ],
];

/** The south side of the pyramid. Little more than a strip of it shows, and there it is covered with metal. */
export const SCHOOL_VALLEY = [
  [1410.55, 3436.15, 17.05],
  [1432.45, 3436.15, 17.05],
  [1421.5, 3446.8, 25.2],
];

/** The roof of the tower with the stairs, all of metal. */
export const TOWER_ROOF = [
  [
    [1417.5, 3407.4, 16.95],
    [1417.5, 3410.3, 16.95],
    [1420.45, 3413.2, 19.5],
    [1420.45, 3407.4, 19.5],
  ],
  [
    [1423.4, 3407.4, 16.95],
    [1423.4, 3410.3, 16.95],
    [1420.45, 3413.2, 19.5],
    [1420.45, 3407.4, 19.5],
  ],
];

/**
 * The classrooms behind the windows to the east, as in classroomGlassOptions. The windows stand in three groups on each
 * floor, but the walls between the rooms are assumed. North is negative.
 */
export const CLASSROOMS_TO_THE_EAST = {
  longRooms: {
    axis: 'z',
    rooms: [
      [-6.6, 2.95],
      [2.95, 11.85],
      [11.85, 19.6],
    ],
    floors: [-1, 2.7, 6.4, 10.1, 14.1],
    ...{ deep: 6.6, high: 3.45 },
  },
  northRooms: {
    axis: 'z',
    rooms: [
      [-27, -15.7],
      [-15.7, -6.6],
    ],
    floors: [-1, 1.7, 5.5, 9.3, 13.3],
    ...{ deep: 6.6, high: 3.8 },
  },
};

/** Downpipes against the walls, as metres east and north. */
export const DOWNPIPES = [
  [1431.42, 3410.52],
  [1431.42, 3436.45],
  [1432.12, 3456.85],
  [1423.25, 3410.28],
  [1417.65, 3410.28],
  [1410.88, 3439.25],
  [1394.2, 3439.28],
];
