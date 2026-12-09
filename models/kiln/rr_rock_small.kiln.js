/*
RacerRoyale small trackside rock (F-582). One seeded asset that makes many different small rocks:
knee-high stones scattered off the road, about 0.5 to 1.1 m across before the game's own random scale.
Stands on y = 0. A car that touches one shatters it (breakable, stone).

SUCCESS CHECKLIST
1. Reads as a chiselled stone group, not a potato or a gem: a main stone with an asymmetric peak or
   wedge top, a leaning shard sunk into its side, a chip at the foot; flat cut planes, a dark crack,
   a strata step; a flat bed that sits in the ground.
2. Every choice of `variant` and `form` looks clearly different in outline; `theme` changes the
   surface: warm desert sandstone with sand on the upper faces, or blue-grey arctic stone with snow.
3. Baked rock surface (style guide), small texture for a phone. No meta.style.
4. Phone budget: 150 to 450 triangles at level 0, with Kiln's lighter levels.
5. Breaks into a few chunky stone pieces. No ERROR lines.
Review pass 1 (2026-12-09, 50/100): composition, baked surf, crack and strata step, flat bed, forms
that differ. All applied.
*/
export const meta = { name: 'rr_rock_small', budget: 450, origin: 'base', scaleClass: 'prop', detail: 'high', texture: 256, painted: 0.2 };
export const breakable = { material: 'stone', pieces: 6 };

export const options = {
  variant: { label: 'Variant', on: 'rock', choices: ['a', 'b', 'c', 'd', 'e', 'f'], default: 'a' },
  form: { label: 'Form', on: 'rock', choices: ['chunk', 'flat', 'tall', 'split'], default: 'chunk' },
  theme: { label: 'Theme', on: 'rock', choices: ['desert', 'snow'], default: 'desert' },
};

const SEEDS = { a: 3, b: 11, c: 23, d: 37, e: 51, f: 68 };

export default (k, o) => {
  const { part, union, box, slab, hull } = k;
  const seed = SEEDS[o.variant] ?? 3;
  let s = seed * 7919 + 13;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const jit = (a, b) => a + (b - a) * rnd();
  const side = rnd() < 0.5 ? -1 : 1;
  // A cheap chiselled stone: the hull of three jittered rings (flat bed, wide middle, narrower top),
  // then a few chisel cuts for crisp planes. Far fewer triangles than a carved sphere.
  const stone = (sw, sh, sd, sseed, n = 7) => {
    const ring = (rx, rz, y, m) => Array.from({ length: m }, (_, i) => {
      const a = (i / m) * Math.PI * 2 + jit(-0.35, 0.35);
      const kk = jit(0.82, 1.12);
      return [Math.cos(a) * rx * kk, y + jit(-0.04, 0.04) * sh, Math.sin(a) * rz * kk];
    });
    const pts = [...ring(sw * 0.42, sd * 0.42, 0, n), ...ring(sw * 0.5, sd * 0.5, sh * jit(0.35, 0.5), n), ...ring(sw * jit(0.2, 0.32), sd * jit(0.2, 0.32), sh, Math.max(4, n - 2))];
    return k.chisel(hull(...pts), { n: 4, depth: 0.12, seed: sseed });
  };

  // Main stone per form, with a per-variant wobble.
  const dims = {
    chunk: [0.62, 0.5, 0.56],
    flat: [0.95, 0.26, 0.78],
    tall: [0.42, 0.66, 0.38],
    split: [0.7, 0.46, 0.6],
  }[o.form] ?? [0.62, 0.5, 0.56];
  const [w, h, d] = [dims[0] * jit(0.88, 1.12), dims[1] * jit(0.9, 1.15), dims[2] * jit(0.88, 1.12)];
  let main = stone(w, h, d, seed, Math.round(jit(7, 9)));
  // An asymmetric peak or a sloping wedge top: shear the top towards one side.
  const lean = jit(0.12, 0.22);
  main = main.warp((x, y, z) => [x + side * (y / h) * w * lean, y, z + (y / h) * d * 0.06]);
  if (o.form === 'tall') main = main.rot(0, 0, side * jit(8, 14));
  if (o.form === 'split') {
    // Two halves with a dark gap between them.
    main = main.cut(box(0.03, h * 2, d * 2).rot(0, jit(-25, 25), side * 8).at(w * 0.08, -0.1, 0));
  }

  // A leaning shard sunk into one side, and a chip at the foot on the other.
  const shard = stone(w * 0.48, h * 0.72, d * 0.38, seed + 5, 6)
    .rot(jit(-8, 8), jit(0, 90), side * jit(15, 25))
    .at(side * w * 0.42, -0.05, d * jit(-0.2, 0.15));
  const chip = stone(0.16, 0.12, 0.14, seed + 9, 5)
    .at(-side * w * 0.36, -0.02, d * jit(0.2, 0.32));
  let shape = o.form === 'flat' ? union(main, chip) : union(main, shard, chip);

  // Small and medium detail: a strata step on one side, one deep crack through the top and front.
  if (o.form !== 'tall') shape = shape.cut(box(w * 1.6, 0.03, 0.06).rot(0, jit(-20, 20), 0).at(0, h * 0.33, side * d * 0.5));
  shape = shape.cut(slab([[-0.15, 0], [0.15, 0], [0.02, h * 1.1]], 0.012).rot(0, jit(-30, 30), side * 20).at(jit(-0.1, 0.1), h * 0.45, d * 0.3));
  // (k.rock is already chiselled; a second chisel pass doubled the triangles for little gain.)

  // Settle it: a slight lean, then trimmed flat so the whole footprint sits in the ground.
  shape = shape.rot(jit(-5, 5), jit(0, 360), jit(-5, 5)).sit().at(0, -0.04, 0).keep(box(3, 2, 3));

  const surf = o.theme === 'snow'
    ? { type: 'rock', color: '#7d8794', color2: '#4c5563', size: 0.35, depth: 0.03, fine: 0.3, wear: 0.2, dirt: 0.55, dirtColor: '#2c3542', top: 0.9, topColor: '#f3f7fb', seed }
    : { type: 'rock', color: '#c8693a', color2: '#8f3f22', size: 0.35, depth: 0.03, fine: 0.3, wear: 0.25, dirt: 0.6, dirtColor: '#4a2018', top: 0.85, topColor: '#ecc58c', seed };
  return [part('rock', shape, { surf, smooth: 20, material: 'stone' })];
};
