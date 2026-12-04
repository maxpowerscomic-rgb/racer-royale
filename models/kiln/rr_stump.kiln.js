/*
RacerRoyale cut stump. About 1.5 x 0.62 x 1.5 m, stands on y = 0.
Our design: a squat sawn stump, radius about 0.5 m, flaring into four soft roots that melt into the
ground, with a pale sawn top showing two growth rings inside a dark bark rim. Smooth glossy style.

SUCCESS CHECKLIST
1. Reads as a felled tree's stump: sawn flat top, pale wood rings, bark sides, root flare.
2. Roots are part of the same soft mass (one blob).
3. One material. 150 to 300 tris.
*/
export const meta = { name: 'rr_stump', budget: 300, origin: 'base', scaleClass: 'prop' };

export default ({ blob, box, lathe, part }) => {
  const rad = (d) => (d * Math.PI) / 180;
  const items = [{ pill: [[0, -0.2, 0], [0, 0.85, 0], 0.5, 0.46] }];
  [15, 105, 200, 290].forEach((a, i) => items.push({ pill: [[0, 0.35, 0], [Math.cos(rad(a)) * (0.7 + 0.08 * (i % 2)), 0.0, Math.sin(rad(a)) * (0.7 + 0.08 * (i % 2))], 0.27, 0.15], smooth: 0.22 }));
  const body = blob(items, { smooth: 0.16, tris: 170 }).cut(box(3, 2, 3).at(0, -2, 0), box(3, 2, 3).at(0, 0.6, 0));
  const top = lathe([[0, 0], [0.4, 0], [0.4, 0.012], [0.3, 0.012], [0.25, 0.012], [0.14, 0.012], [0.1, 0.012], [0, 0.012]], { seg: 9 }).at(0, 0.598, 0);
  const ring = (f) => { const d = Math.hypot(f.x, f.z); return (d > 0.25 && d < 0.3) || (d > 0.1 && d < 0.14); };
  return [
    part('stump', body, { swatch: 'bark', smooth: 60, under: 0.5 }),
    part('top', top, { swatch: 'wood_light', grad: 'flat', smooth: 10, under: 0, paint: [{ swatch: 'wood', where: ring }] }),
  ];
};
