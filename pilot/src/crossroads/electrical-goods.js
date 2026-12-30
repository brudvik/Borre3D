/**
 * @file What an electrical shop sold in the early 1960s: refrigerators, freezers, washing machines, cookers, vacuum
 * cleaners, kitchen machines, ovens and lamps.
 *
 * Borre Elektriske advertised all of these in Gjengangeren from 1957 to 1964. How each of them looks is drawn after
 * what was usual then. Every function takes a thing from standHere, with its front towards +Z.
 */

/** Shiny white enamel, chrome, and black. */
const goodsPaint = (house) => ({
  enamel: house.paint('#f3f2ec', { roughness: 0.25 }),
  chrome: house.paint('#b9bdbd', { roughness: 0.25, metalness: 0.7 }),
  black: house.paint('#25262a', { roughness: 0.5 }),
  shade: house.paint('#d2cfc4'),
});

/**
 * A refrigerator with a rounded top edge, a door handle and a badge.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 * @param {number[]} size - width, height and depth
 */
export function standFridge(house, thing, [wide, high, deep]) {
  const { enamel, chrome, shade } = goodsPaint(house);
  const seam = high > 1.1 ? high * 0.27 : 0;
  thing.box(wide, high - 0.05, deep - 0.06, enamel, 0, 0.03, -0.03);
  thing.box(wide - 0.05, 0.03, deep - 0.09, enamel, 0, high - 0.02, -0.03);
  thing.box(wide - 0.06, 0.04, deep - 0.12, shade, 0, 0, -0.04);
  thing.box(wide - 0.015, high - seam - 0.13, 0.06, enamel, 0, seam + 0.08, deep / 2 - 0.02);
  if (seam) thing.box(wide - 0.015, seam - 0.03, 0.05, enamel, 0, 0.08, deep / 2 - 0.025);
  thing.box(0.03, 0.2, 0.035, chrome, wide / 2 - 0.07, high * 0.62, deep / 2 + 0.025);
  thing.box(0.13, 0.022, 0.012, chrome, -wide / 2 + 0.13, high - 0.17, deep / 2 + 0.012);
}

/**
 * A chest freezer.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 */
export function standFreezer(house, thing) {
  const { enamel, chrome, shade } = goodsPaint(house);
  thing.box(1.1, 0.78, 0.6, enamel, 0, 0.04, 0);
  thing.box(1.04, 0.05, 0.54, shade, 0, 0, 0);
  thing.box(1.12, 0.09, 0.62, enamel, 0, 0.83, 0);
  thing.box(0.16, 0.03, 0.03, chrome, 0, 0.8, 0.32);
}

/**
 * A washing machine with a wringer above it, or with two lids: one for the wash and one for the spin dryer.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 * @param {boolean} hasTwoTubs - whether it has a spin dryer
 */
export function standWasher(house, thing, hasTwoTubs) {
  const { enamel, chrome, black, shade } = goodsPaint(house);
  const wide = hasTwoTubs ? 0.75 : 0.5;
  thing.box(wide, 0.72, 0.42, enamel, 0, 0.06, 0);
  thing.box(wide - 0.02, 0.025, 0.4, shade, 0, 0.78, 0);
  thing.box(wide, 0.14, 0.05, enamel, 0, 0.8, -0.185);
  for (const u of hasTwoTubs ? [-0.24, -0.12, 0.24] : [0.12])
    thing.add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 14).rotateX(Math.PI / 2), black, u, 0.87, -0.15);
  if (hasTwoTubs)
    for (const [u, w] of [
      [-0.15, 0.4],
      [0.225, 0.26],
    ])
      thing.box(w, 0.03, 0.32, enamel, u, 0.805, 0.02);
  else {
    // the wringer: two rolls of rubber in a frame
    for (const y of [0.93, 1])
      thing.add(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 12).rotateZ(Math.PI / 2), shade, 0, y, -0.1);
    for (const u of [-0.2, 0.2]) thing.box(0.03, 0.3, 0.07, chrome, u, 0.8, -0.1);
    thing.box(0.44, 0.03, 0.07, chrome, 0, 1.08, -0.1);
  }
  for (const u of [-wide / 2 + 0.06, wide / 2 - 0.06])
    for (const v of [-0.15, 0.15]) thing.add(new THREE.SphereGeometry(0.03, 8, 6), black, u, 0.03, v);
}

/**
 * A cooker with three plates, an oven and a warming drawer.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 */
export function standCooker(house, thing) {
  const { enamel, chrome, black, shade } = goodsPaint(house);
  thing.box(0.55, 0.82, 0.56, enamel, 0, 0.03, 0);
  thing.box(0.57, 0.03, 0.58, enamel, 0, 0.85, 0);
  thing.box(0.55, 0.16, 0.04, enamel, 0, 0.88, -0.27);
  thing.box(0.44, 0.36, 0.02, shade, 0, 0.29, 0.285);
  thing.box(0.4, 0.025, 0.035, chrome, 0, 0.62, 0.31);
  thing.box(0.47, 0.14, 0.02, shade, 0, 0.09, 0.285);
  for (const [u, v, r] of [
    [-0.13, 0.12, 0.09],
    [0.14, 0.13, 0.075],
    [0.12, -0.13, 0.09],
  ])
    thing.add(new THREE.CylinderGeometry(r, r, 0.02, 20), black, u, 0.89, v);
  for (const u of [-0.18, -0.06, 0.06, 0.18])
    thing.add(new THREE.CylinderGeometry(0.02, 0.022, 0.03, 12).rotateX(Math.PI / 2), black, u, 0.76, 0.29);
}

/**
 * A vacuum cleaner on runners, with its hose and tube.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 */
export function layVacuumCleaner(house, thing) {
  const { chrome, black } = goodsPaint(house);
  const body = house.paint('#8f9a94', { roughness: 0.4 });
  thing.add(new THREE.CylinderGeometry(0.095, 0.095, 0.42, 18).rotateZ(Math.PI / 2), body, 0, 0.14, 0);
  for (const u of [-0.22, 0.22])
    thing.add(new THREE.CylinderGeometry(0.075, 0.095, 0.05, 18).rotateZ(Math.PI / 2), chrome, u, 0.14, 0);
  for (const v of [-0.07, 0.07]) thing.box(0.46, 0.015, 0.02, chrome, 0, 0.02, v);
  thing.box(0.16, 0.02, 0.03, black, 0, 0.27, 0);
  thing.add(new THREE.TorusGeometry(0.17, 0.02, 8, 20, 4.2), black, 0.38, 0.19, 0.02);
  thing.add(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 10).rotateZ(0.22), chrome, 0.5, 0.5, -0.12);
}

/**
 * A kitchen machine: a heavy foot with its motor, a wide steel bowl, and an arm with a roller above it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 */
export function placeKitchenMachine(house, thing) {
  const { enamel, chrome } = goodsPaint(house);
  thing.box(0.3, 0.11, 0.24, enamel, 0, 0, 0);
  thing.add(new THREE.CylinderGeometry(0.13, 0.1, 0.16, 20, 1, true), chrome, 0.03, 0.2, 0);
  thing.add(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 20), chrome, 0.03, 0.125, 0);
  thing.box(0.035, 0.24, 0.035, enamel, -0.13, 0.1, 0);
  thing.box(0.2, 0.03, 0.035, enamel, -0.05, 0.32, 0);
  thing.add(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 12), enamel, 0.03, 0.24, 0);
}

/**
 * A panel oven that stands on two feet.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 */
export function standPanelOven(house, thing) {
  const cream = house.paint('#ded5bb', { roughness: 0.4 });
  thing.box(0.72, 0.36, 0.06, cream, 0, 0.08, 0);
  for (let u = -0.3; u < 0.31; u += 0.1) thing.box(0.035, 0.28, 0.012, cream, u, 0.12, 0.035);
  for (const u of [-0.28, 0.28]) thing.box(0.04, 0.08, 0.2, goodsPaint(house).black, u, 0, 0);
}

/**
 * A lamp for a table, or a tall one for the floor, with a shade of cloth.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} thing - from standHere
 * @param {string} colour - of the shade
 * @param {number} high - to the top of the shade, in metres
 */
export function standLamp(house, thing, colour, high) {
  const { chrome } = goodsPaint(house);
  const size = high > 1 ? 0.2 : 0.13;
  thing.add(new THREE.CylinderGeometry(size * 0.5, size * 0.6, 0.025, 16), chrome, 0, 0.012, 0);
  thing.add(new THREE.CylinderGeometry(0.01, 0.01, high - size, 8), chrome, 0, (high - size) / 2, 0);
  const shade = new THREE.CylinderGeometry(size * 0.55, size, size * 1.35, 18, 1, true);
  thing.add(shade, house.paint(colour, { side: 2 }), 0, high - size * 0.7, 0);
}

/**
 * A lampshade that hangs from the ceiling.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - along the house, height of its lower edge, and across the house
 * @param {string} colour - of the shade
 * @param {number} ceiling - height of the ceiling
 */
export function hangShade(house, [X, Y, Z], colour, ceiling) {
  const shade = new THREE.CylinderGeometry(0.06, 0.17, 0.17, 18, 1, true);
  house.inner.add(shade, house.paint(colour, { side: 2 }), X, Y + 0.085, Z);
  house.inner.box(0.01, ceiling - Y - 0.16, 0.01, goodsPaint(house).black, X, Y + 0.16, Z);
}
