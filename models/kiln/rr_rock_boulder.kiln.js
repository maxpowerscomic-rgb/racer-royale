/*
RacerRoyale desert boulder. A rounded, wind-worn sandstone boulder, 2.0 x 1.45 x 1.8 m, stands on y = 0.

SUCCESS CHECKLIST
1. Reads as one heavy, sun-baked sandstone boulder: soft rounded mass, a wind-cut shoulder, a flatter top.
2. Smooth stylised shading (no ink outline): warm terracotta with a darker strata band low down and a pale sun-bleached cap.
3. Breaks into chunky stone pieces (breakable, material stone).
4. 300 to 900 tris, no ERROR lines.
*/
export const meta = { name: 'rr_rock_boulder', budget: 900, origin: 'base', scaleClass: 'prop' };
export const breakable = { material: 'stone', pieces: 10 };

export default ({ hull, union, part }) => {
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const ring = (n, rx, rz, y, cx = 0, cz = 0, jit = 0.12) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const k = 1 + (rnd() - 0.5) * jit * 2;
    return [cx + Math.cos(a) * rx * k, y + (rnd() - 0.5) * 0.06, cz + Math.sin(a) * rz * k];
  });
  const main = hull(
    ...ring(10, 0.82, 0.72, 0.0).map(([x, , z]) => [x, 0, z]),
    ...ring(11, 0.98, 0.86, 0.42, 0.02, 0.0),
    ...ring(10, 0.86, 0.76, 0.92, -0.04, 0.03),
    ...ring(8, 0.52, 0.46, 1.32, -0.08, 0.05),
    ...ring(5, 0.22, 0.2, 1.45, -0.1, 0.05, 0.2),
  );
  const shoulder = hull(
    ...ring(7, 0.5, 0.48, 0.0, 0.62, -0.42).map(([x, , z]) => [x, 0, z]),
    ...ring(7, 0.55, 0.52, 0.45, 0.66, -0.44),
    ...ring(6, 0.32, 0.3, 0.86, 0.55, -0.38, 0.2),
  );
  return [
    part('boulder', union(main, shoulder).refine(2), {
      swatch: 'copper', grad: [0.1, 0.75], smooth: 70, material: 'stone',
      paint: [
        { swatch: 'skin_tan', where: (f) => f.ny > 0.82 && f.y > 1.1 },
      ],
    }),
  ];
};
