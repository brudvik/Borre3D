/**
 * @file What the animals do: they graze and take a step now and then, walk to a new place, look up, and lie down. They
 * keep inside the pasture and clear of trees, of each other and of the visitor.
 */
import { SCENE, TAU } from '../core/helpers.js';
import { state } from '../core/state.js';
import { isFree } from '../visitor/collision.js';

/** Distance between the places that are tested in a pasture, in metres. */
const CELL = 1;

/** How long the moods last in seconds, at least and at most. */
const MOODS = { graze: [18, 60], walk: [8, 20], look: [4, 11], lie: [50, 140] };

/** How long a foot stays on the ground, as a share of a round of steps. The shader uses it too. */
const STANCE = 0.62;

/**
 * Is a point inside a polygon?
 *
 * @param {number[][]} corners - corners of the polygon
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
function isInside(corners, x, y) {
  let inside = false;
  corners.forEach(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % corners.length];
    if (ay > y != by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  });
  return inside;
}

/**
 * Finds where an animal can stand in a pasture.
 *
 * @param {number[][]} corners - corners of the pasture
 * @param {number} margin - metres to keep to the fence
 * @returns {{spots: number[][], isOpen: function(number, number): boolean}}
 */
export function openGround(corners, margin) {
  const [xs, ys] = [0, 1].map((i) => corners.map((corner) => corner[i]));
  const [west, south] = [Math.min(...xs), Math.min(...ys)];
  const [wide, deep] = [Math.max(...xs) - west, Math.max(...ys) - south];
  const plants = [...SCENE.trees, ...SCENE.bushes].filter(
    ([, x, y]) => x > west - 4 && x < west + wide + 4 && y > south - 4 && y < south + deep + 4,
  );
  const cells = new Set();
  const spots = [];
  const across = Math.ceil(wide / CELL) + 1;
  for (let j = 0; j <= deep / CELL; j++)
    for (let i = 0; i <= wide / CELL; i++) {
      const [x, y] = [west + i * CELL, south + j * CELL];
      const fits = [0, 1, 2, 3, 4, 5, 6, 7].every((k) =>
        isInside(corners, x + Math.cos((k * TAU) / 8) * margin, y + Math.sin((k * TAU) / 8) * margin),
      );
      if (!fits || !isFree(x, y) || plants.some(([, px, py]) => Math.hypot(px - x, py - y) < 2.6)) continue;
      cells.add(j * across + i);
      spots.push([x, y]);
    }
  const isOpen = (x, y) => cells.has(Math.round((y - south) / CELL) * across + Math.round((x - west) / CELL));
  return { spots, isOpen };
}

/** The angle between two directions, from -π to π. */
const angleBetween = (from, to) => ((((to - from) % TAU) + TAU * 1.5) % TAU) - TAU / 2;

/** Moves a value towards another at a steady speed. */
const ease = (value, goal, step) => value + Math.max(-step, Math.min(step, goal - value));

/**
 * Finds a place to go to, with open ground all the way.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {number[]} [away] - a point to get away from
 */
function chooseWay(beast, { ground, random }, away) {
  for (let tries = 0; tries < 24; tries++) {
    const [x, y] = ground.spots[Math.floor(random() * ground.spots.length)];
    const [dx, dy] = [x - beast.x, y - beast.y];
    const far = Math.hypot(dx, dy);
    if (far < 4 || far > 22) continue;
    if (away && dx * (beast.x - away[0]) + dy * (beast.y - away[1]) < 0) continue;
    let isClear = true;
    for (let d = 1; d < far && isClear; d++)
      isClear = ground.isOpen(beast.x + (dx * d) / far, beast.y + (dy * d) / far);
    if (isClear) return [x, y];
  }
  return null;
}

/**
 * Gives an animal something new to do.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {string} [wanted] - the mood, or nothing to let it choose
 */
export function changeMood(beast, herd, wanted) {
  const { random, species } = herd;
  const dice = random();
  const free = dice < 0.5 ? 'graze' : dice < 0.76 ? 'walk' : dice < 0.88 || !species.rests ? 'look' : 'lie';
  // an animal that has been lying gets up and looks around first
  beast.mood = wanted ?? (beast.mood == 'lie' ? 'look' : free);
  beast.goal = beast.mood == 'walk' ? chooseWay(beast, herd) : null;
  if (beast.mood == 'walk' && !beast.goal) beast.mood = 'graze';
  const [least, most] = MOODS[beast.mood];
  beast.timer = least + random() * (most - least);
}

/**
 * How fast an animal wants to go, and where.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {number} time - seconds
 */
function wish(beast, { species }, time) {
  if (beast.lie > 0.02 || beast.mood == 'lie') return [0, beast.angle];
  if (beast.goal) {
    const [dx, dy] = [beast.goal[0] - beast.x, beast.goal[1] - beast.y];
    if (Math.hypot(dx, dy) < 0.8) beast.timer = 0;
    const heading = Math.atan2(dy, dx);
    const ahead = Math.max(0.15, Math.cos(angleBetween(beast.angle, heading)));
    return [species.speed * ahead * (beast.isScared ? 1.8 : 1), heading];
  }
  // a grazing animal takes a few short steps now and then
  const isStepping = beast.mood == 'graze' && Math.sin(time * 0.42 + beast.seed * 50) > 0.72;
  return [isStepping ? species.speed * 0.32 : 0, beast.angle + 0.5 * Math.sin(time * 0.05 + beast.seed * 90)];
}

/**
 * Moves an animal one step, unless something is in the way.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {number} time - seconds
 * @param {number} dt - time step in seconds
 */
function step(beast, herd, time, dt) {
  const { ground, animals, species } = herd;
  const [wanted, heading] = wish(beast, herd, time);
  beast.speed = ease(beast.speed, wanted, dt * 0.8);
  if (beast.speed > 0.01) {
    const turn = angleBetween(beast.angle, heading);
    beast.angle += Math.max(-1, Math.min(1, turn * 2)) * dt * Math.min(0.8, beast.speed * 1.6);
    const [cos, sin] = [Math.cos(beast.angle), Math.sin(beast.angle)];
    const [x, y] = [beast.x + cos * beast.speed * dt, beast.y + sin * beast.speed * dt];
    const isBlocked = (px, py, room) => {
      const now = Math.hypot(px - beast.x, py - beast.y);
      return now < room && Math.hypot(px - x, py - y) < now;
    };
    const room = species.size[0] * 2 + 0.5;
    if (
      !ground.isOpen(x, y) ||
      isBlocked(state.x, state.y, species.size[0] + 0.9) ||
      animals.some((other) => other != beast && isBlocked(other.x, other.y, room))
    ) {
      beast.speed = 0;
      beast.blocked += dt;
      // it turns on the spot, and finds another way
      if (beast.blocked > 0.6) {
        beast.angle += dt * 0.5 * (beast.seed > 0.5 ? 1 : -1);
        if (beast.blocked > 2.5) changeMood(beast, herd, beast.mood == 'walk' ? 'look' : 'walk');
      }
    } else {
      Object.assign(beast, { x, y, blocked: 0 });
    }
  }
  // the feet do not slide: the legs swing as far as the body moves
  const reach = Math.min(0.42, 0.14 + 0.24 * (beast.speed / species.speed));
  beast.stride = ease(beast.stride, beast.speed > 0.03 ? reach : 0, dt * 0.7);
  if (beast.stride > 0.01)
    beast.phase +=
      (beast.speed * dt * STANCE) / (2 * species.legs * beast.size * Math.sin(Math.max(0.08, beast.stride)));
}

/**
 * Turns the neck, the head, the ears and the tail.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {number} time - seconds
 * @param {number} dt - time step in seconds
 */
function gesture(beast, { species }, time, dt) {
  const own = beast.seed * 100;
  const isGrazing = beast.mood == 'graze' && beast.lie < 0.02;
  const [down, tuck] = species.graze;
  const goal = isGrazing ? down : beast.speed > 0.1 ? species.walkNeck : 0.1;
  beast.neck = ease(beast.neck, goal, dt * (0.25 + Math.abs(goal - beast.neck) * 0.9));
  // the nose is lifted a little when it does not graze
  const low = Math.max(0, Math.min(1, beast.neck / down));
  beast.head = tuck * low + 0.18 * (1 - low);
  // it tears off grass, and chews when the head is up
  const chew = isGrazing ? 0.05 * Math.sin(time * 4.3 + own) : 0.018 * Math.sin(time * 7 + own);
  const nod = beast.stride * 0.12 * Math.sin(beast.phase * 2 * TAU);
  let look = isGrazing ? 0.4 * Math.sin(time * 0.33 + own) : 0.35 * Math.sin(time * 0.21 + own);
  const [dx, dy] = [state.x - beast.x, state.y - beast.y];
  if (beast.mood == 'look' && Math.hypot(dx, dy) < 14)
    look = Math.max(-0.95, Math.min(0.95, angleBetween(beast.angle, Math.atan2(dy, dx))));
  beast.yaw = ease(beast.yaw, look, dt * 0.9);
  beast.lie = ease(beast.lie, beast.mood == 'lie' && beast.stride < 0.01 ? 1 : 0, dt * 0.4);
  const flap = (speed, rare) => Math.max(0, Math.sin(time * speed * 0.13 + own * 3) - rare) / (1 - rare);
  return {
    pace: [beast.phase, beast.stride, beast.neck + chew * 0.4 + nod, beast.head + chew],
    // the turn of the neck is given the other way round in the shader, where z points south
    turn: [
      -beast.yaw,
      Math.sin(time * 2.3 + own) * (0.18 + 0.9 * flap(1.7, 0.6)),
      Math.sin(time * 11 + own) * flap(2.9, 0.75),
      beast.lie * beast.lie * (3 - 2 * beast.lie),
    ],
  };
}

/**
 * Lets an animal live for one frame.
 *
 * @param {Object} beast - the animal
 * @param {Object} herd - its herd
 * @param {number} time - seconds
 * @param {number} dt - time step in seconds
 * @returns {{pace: number[], turn: number[]}} what the shader needs to bend it
 */
export function liveOn(beast, herd, time, dt) {
  beast.timer -= dt;
  const away = Math.hypot(state.x - beast.x, state.y - beast.y);
  const { shy } = herd.species;
  if (away < shy && !beast.isScared && beast.mood != 'lie') {
    const goal = chooseWay(beast, herd, [state.x, state.y]);
    if (goal) Object.assign(beast, { mood: 'walk', goal, isScared: true, timer: 9 });
  } else if (away < 7 && beast.mood == 'graze' && beast.curious < time) {
    // it looks up when somebody comes near, and after a while it minds its own business
    beast.curious = time + 45;
    changeMood(beast, herd, 'look');
  }
  if (beast.timer <= 0) {
    beast.isScared = false;
    changeMood(beast, herd);
  }
  step(beast, herd, time, dt);
  return gesture(beast, herd, time, dt);
}
