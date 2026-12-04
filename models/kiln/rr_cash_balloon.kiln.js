/*
Cash balloon for RacerRoyale (F-288): a big glossy party balloon in league red with a gold band,
tied with a short gold cord. The cash bundle hangs under it in the game (separate model,
`rr_cash_bundle`), so the balloon can pop and the bundle fall. Seen from far away: oversized,
saturated, simple. Origin at the tie (`origin: 'grip'`); the envelope rises above it. Faces +Z.

SUCCESS CHECKLIST
1. Reads as a toy balloon: a rounded teardrop, glossy red, with a gold equator band.
2. A small knot at the bottom and a gold cord hanging 2.5 m below the tie.
3. Under 900 triangles, no ERROR lines.
*/
export const meta = { name: 'rr_cash_balloon', budget: 900, origin: 'grip', scaleClass: 'prop' };

export default ({ lathe, sweep, sphere, part }) => {
  // Teardrop envelope, 4.4 m across, 5.4 m tall, sitting on the tie.
  const prof = [[0.0, 0.0], [0.28, 0.2], [0.9, 0.7], [1.75, 1.6], [2.2, 2.7], [2.15, 3.6], [1.75, 4.5], [1.0, 5.15], [0.0, 5.4]];
  const envelope = lathe(prof, { seg: 18 }).at(0, 0.25, 0);
  const band = lathe([[2.16, 2.45], [2.24, 2.7], [2.24, 2.95], [2.18, 3.2]], { seg: 18, closed: true }).at(0, 0.25, 0);
  const knot = sphere(0.22, { seg: 8 }).at(0, 0.18, 0);
  const cord = sweep([[0, 0.1, 0], [0.12, -0.8, 0.05], [-0.08, -1.7, -0.04], [0, -2.5, 0]], { profile: 0.05, sides: 5 });
  return [
    part('envelope', envelope, { swatch: 'red', smooth: 70, finish: 'glossy' }),
    part('band', band, { swatch: 'gold', smooth: 70, finish: 'metal' }),
    part('knot', knot, { swatch: 'red', smooth: 70, finish: 'glossy' }),
    part('cord', cord, { swatch: 'gold', grad: 'flat', smooth: 60 }),
  ];
};
