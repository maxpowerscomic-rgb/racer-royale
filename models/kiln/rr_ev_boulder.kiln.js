/*
RacerRoyale rockslide boulder (F-149). A big round tumbling sandstone boulder, about 2.0 m across,
stands on y = 0. Nearly round so it reads right while rolling, with a few broad flattened facets and a
pale wind-bleached band so the spin is visible. The game scales it 1.2 to 1.8x.

SUCCESS CHECKLIST
1. Reads as one heavy round boulder: soft rounded mass with a few broad facets, not a ball, not a box.
2. Smooth stylised shading (no ink outline): deep terracotta with a pale sun-bleached band (shows the spin).
3. Breaks into chunky stone pieces (breakable, material stone) for the crumble.
4. 400 to 900 tris, no ERROR lines.
*/
export const meta = { name: 'rr_ev_boulder', budget: 900, origin: 'base', scaleClass: 'prop' };
export const breakable = { material: 'stone', pieces: 9 };

export default ({ hull, part }) => {
  let seed = 29;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pts = [];
  // Fibonacci sphere with jitter: round overall, a few broad facets.
  const n = 46;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996 + (rnd() - 0.5) * 0.3;
    const k = 1 + (rnd() - 0.5) * 0.16;
    pts.push([Math.cos(a) * r * k * 1.0, 1.0 + y * 0.94 * k, Math.sin(a) * r * k * 0.96]);
  }
  return [
    part('boulder', hull(...pts).refine(3), {
      swatch: 'copper', grad: [0.15, 0.8], smooth: 62, material: 'stone',
      paint: [
        { swatch: 'skin_tan', where: (f) => Math.abs(f.x * 0.8 + f.z * 0.6) < 0.16 },
      ],
    }),
  ];
};
