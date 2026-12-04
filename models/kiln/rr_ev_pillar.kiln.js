/*
RacerRoyale whack-a-mole pillar (F-183). A stone pillar that shoots up out of the causeway and drops
back. 3.2 m across, 7 m tall, stands on y = 0 (the game sinks it below the ground when down).

SUCCESS CHECKLIST
1. Reads at 80 m as a chunky sandstone column banded in gold, with a rounded capstone (look target:
   "stone pillars banded in gold").
2. A bright red-and-cream warning band near the top so a rising pillar reads as a hazard.
3. Smooth stylised shading, no ink outline. 500 to 1200 tris.
*/
export const meta = { name: 'rr_ev_pillar', budget: 1200, origin: 'base', scaleClass: 'building' };

export default ({ lathe, cyl, part }) => {
  const seg = 12;
  const shaft = lathe([[1.5, 0], [1.42, 0.4], [1.36, 3.4], [1.3, 6.3], [0, 6.3]], { seg });
  const cap = lathe([[1.5, 6.2], [1.55, 6.45], [1.3, 6.85], [0.7, 7.05], [0, 7.1]], { seg });
  const band = (y, r) => cyl(r, 0.34, { seg }).at(0, y, 0);
  return [
    part('shaft', shaft, { swatch: 'copper', grad: [0.1, 0.85], smooth: 46 }),
    part('cap', cap, { swatch: 'stone_light', smooth: 46 }),
    part('band_low', band(0.55, 1.47), { swatch: 'gold', finish: 'metal', smooth: 46 }),
    part('band_mid', band(3.3, 1.41), { swatch: 'gold', finish: 'metal', smooth: 46 }),
    part('warn', cyl(1.36, 0.7, { seg: 24 }).at(0, 5.35, 0).refine(2), { swatch: 'red', smooth: 46,
      paint: [{ swatch: 'cream', where: (f) => Math.sin(Math.atan2(f.z, f.x) * 6 + f.y * 4) > 0.35 }] }),
  ];
};
