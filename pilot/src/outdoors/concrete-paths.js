/**
 * @file Paths and wheel tracks of cast concrete in the gardens around Kirkebakken, from `slabs` in `data/plots.json`.
 * They are read off the aerial photo of 1964, where they are as white as the stairs. The joints are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { slopeAlong } from './fences.js';

/** How far a path is above the ground, and how deep it goes, in metres. */
const SLAB = { above: 0.05, deep: 0.2 };

/**
 * Casts all the paths, one length at a time, so that they follow the ground.
 */
export function castPaths() {
  const concrete = paint('#b9b5aa', { kind: 4 });
  const build = createBuilder(0, 0, 0, 0);
  for (const [line, wide] of DATA.plots.slabs)
    walkAlong(
      line,
      (x, y, long, angle) => {
        const { middle, rise } = slopeAlong(x, y, long, angle);
        const slab = new THREE.BoxGeometry(Math.hypot(long, rise) - 0.015, SLAB.deep, wide);
        slab.rotateZ(Math.atan2(rise, long)).rotateY(angle);
        build.add(slab, concrete, x, middle + SLAB.above - SLAB.deep / 2, -y);
      },
      1.6,
    );
  build.finish();
}
