/**
 * @file Where the jetties and the boats lay along the shore from Tveitan past Falkensten to Selvika: measured in the
 * aerial photo of 18 May 1964 (norgeibilder.no). What kind of boat each was, and its colours, is assumed.
 */

/** Jetties of planks on piles: the end on land, the end in the sea, metres east and north, and the width. */
export const PLANK_JETTIES = [
  // Selvika: four long ones over the shallows, and those inside the headland
  [[411, 5164], [478.5, 5222], 0.9],
  [[465, 5108], [519, 5181], 1.4],
  [[556, 5054.4], [601, 5123.5], 1.6],
  [[386, 5328], [413, 5314], 0.7],
  [[427, 5341], [439.7, 5332.4], 2],
  [[400, 5354.7], [421.8, 5354], 1.1],
  [[407, 5369.4], [418, 5370.6], 0.9],
  // the pier at Falkensten towards Løvøya, and the small ones on the other side
  [[-526, 6953.5], [-499, 6967], 3.2],
  [[-309, 7074], [-313.5, 7069], 1.2],
  [[-334.6, 7095], [-339.6, 7090], 1.2],
  [[-267, 7039], [-272.7, 7031], 1.6],
  [[-228.5, 7012], [-233, 7004], 1.3],
  [[-157, 6973], [-161.5, 6963], 1.1],
  // the cabins north of Nordre Vegge
  [[-3338, 7011.9], [-3346, 7011.4], 0.9],
  [[-3326, 6977.4], [-3337.6, 6975.4], 1.2],
];

/** Piers of tipped stone, as for `tipStonePier`: at Tveitan, and north of Nordre Vegge. */
export const TIPPED_PIERS = [
  {
    line: [
      [-3938, 6764.8],
      [-3908, 6763],
      [-3891, 6753.6],
      [-3874, 6744.2],
    ],
    wide: [5.4, 4],
    top: 1.25,
  },
  {
    line: [
      [-3322, 6914.4],
      [-3338, 6921],
    ],
    wide: [3.4, 1.6],
    top: 0.7,
  },
];

/** The long pier at Sølvkronen: the fill of stone from the shore, and the deck of concrete outside it. */
export const SILVER_PIER = {
  root: {
    line: [
      [694, 5039],
      [703.3, 5065.5],
    ],
    wide: [9, 9],
    top: 1.7,
  },
  deck: [
    [702.4, 5063.4],
    [719.4, 5101],
  ],
  wide: 5.4,
  top: 1.9,
};

/** Boats on the water, as for `buildBoat`. */
export const SHORE_BOATS = [
  // at Selvika
  [567, 5215.6, 55, 10.5, 2, 'mast'],
  [508, 5173.5, 100, 5, 0],
  [516, 5185, 96, 4.6, 1],
  [519.4, 5185.4, 80, 4.8, 4],
  [478.5, 5135, 100, 3.8, 3],
  [602.6, 5127.6, 50, 5, 0],
  [567.6, 5067, 10, 5.2, 5],
  [716.6, 5084.7, 65, 9.5, 0, 'cabin'],
  [428.9, 5331.6, 85, 4.8, 1],
  [432.6, 5330.6, 70, 4.6, 0],
  [436.2, 5327.8, 80, 5, 6],
  [441.9, 5338.2, 50, 5.6, 0, 'cabin'],
  [445.4, 5334.6, 25, 5.4, 1],
  [422.8, 5360.6, 55, 5, 0],
  [426, 5360.4, 45, 5.4, 3],
  // on the south side of the stone pier at Tveitan
  [-3928.7, 6758, 88, 4.8, 1],
  [-3926, 6758, 86, 4.6, 4],
  [-3921.5, 6758.9, 92, 5.4, 0],
  [-3917, 6757, 84, 5, 1],
  [-3914.6, 6756.4, 80, 4.8, 3],
  [-3907.2, 6754, 64, 5.6, 0],
  [-3903.1, 6752.4, 72, 5, 6],
  [-3897, 6749.6, 75, 4.8, 1],
  [-3894.6, 6748, 62, 5, 0],
  [-3890, 6745.8, 58, 6.6, 0, 'cabin'],
  // off the works at Falkensten, and by Løvøya
  [-1137, 6726, 172, 4.6, 0],
  [-296.4, 7054.6, 110, 5.2, 0],
];

/** Boats drawn up on land, as for `buildBoat`. */
export const BEACHED_BOATS = [
  [384, 5356.4, 175, 5.4, 0],
  [391, 5347.4, 168, 5, 1],
  [398.4, 5347.4, 172, 5.2, 0],
  [382.2, 5337, 130, 4.6, 3],
  [-3952.6, 6778, 205, 5.8, 0],
  [-3949, 6772.4, 218, 5.2, 4],
];

/** The dam of concrete at the lower end of the pond by the works: both ends, metres east and north. */
export const MILL_DAM = [
  [-1162, 6622],
  [-1139.5, 6618],
];
