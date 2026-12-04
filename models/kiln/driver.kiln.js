/*
Racing driver for RacerRoyale, seated in a driving pose with both hands at a steering-wheel position
(9 and 3 o'clock). Kiln has no rigging, so the pose is built in: the same model sits in the car and in
the ejector seat. Toy-like chunky proportions: big helmet, short thick limbs. Faces +Z.

SUCCESS CHECKLIST
1. Reads as a seated racing driver from the 3/4 and side views: reclined torso, thighs forward and up,
   shins down to the pedals, hands forward at shoulder-width on an imaginary wheel.
2. The whole body (torso, arms, hands, legs, feet) is ONE blob, so every joint melts together; jacket,
   gloves and boots are clothing blobs laid over it.
3. White suit under a red racing jacket (separate layered blob, so colour edges are crisp), raised red
   leg stripes, red gauntlet gloves, charcoal boots.
4. Full-face helmet, red with one white centre stripe, dark glossy visor across the front.
5. Original design: no logos, letters or numbers.
6. About 2.5k triangles, no ERROR lines. Anchor `seat` is where the driver's seat cushion meets the body.
*/
export const meta = { name: 'driver', budget: 3200, origin: 'base', scaleClass: 'person' };

export default ({ blob, sphere, box, union, part, anchor }) => {
  // right-side items plus their mirror copies
  const mx = (it) => {
    const o = { ...it };
    for (const k of ['ball', 'egg', 'box']) if (it[k]) { o[k] = [...it[k]]; o[k][0] = -o[k][0]; }
    if (it.pill) o.pill = [[-it.pill[0][0], it.pill[0][1], it.pill[0][2]], [-it.pill[1][0], it.pill[1][1], it.pill[1][2]], it.pill[2], it.pill[3]];
    return o;
  };
  const both = (items) => items.flatMap((it) => [it, mx(it)]);

  // Hands grip at (+-0.185, 0.45, 0.37). Fingers wrap forward and inward round a vertical rim.
  const HX = 0.185, HY = 0.45, HZ = 0.36;
  const body = blob([
    // pelvis, belly and chest, reclined about 15 degrees (upper masses step back in -Z)
    { egg: [0, 0.14, -0.02, 0.165, 0.11, 0.15] },
    { egg: [0, 0.3, -0.05, 0.165, 0.15, 0.13] },
    { egg: [0, 0.46, -0.075, 0.2, 0.135, 0.135] },
    // neck into a small head (the helmet covers it)
    { pill: [[0, 0.55, -0.075], [0, 0.66, -0.05], 0.068, 0.062] },
    { ball: [0, 0.75, -0.04, 0.1] },
    ...both([
      // shoulder cap, upper arm down and forward, forearm up and forward to the wheel
      { ball: [0.18, 0.52, -0.075, 0.075], smooth: 0.05 },
      { pill: [[0.19, 0.52, -0.07], [0.255, 0.35, 0.1], 0.07, 0.06], smooth: 0.05 },
      { pill: [[0.255, 0.35, 0.1], [HX + 0.01, HY - 0.01, HZ - 0.06], 0.06, 0.05], smooth: 0.04 },
      // glove: egg palm, three chunky fingers curled round the rim, thumb over the top
      { egg: [HX + 0.01, HY, HZ, 0.05, 0.06, 0.055], smooth: 0.025 },
      { pill: [[HX + 0.03, HY - 0.042, HZ + 0.02], [HX - 0.02, HY - 0.042, HZ + 0.065], 0.019, 0.017], smooth: 0.006 },
      { pill: [[HX + 0.03, HY, HZ + 0.025], [HX - 0.02, HY, HZ + 0.07], 0.019, 0.017], smooth: 0.006 },
      { pill: [[HX + 0.03, HY + 0.042, HZ + 0.02], [HX - 0.02, HY + 0.042, HZ + 0.065], 0.019, 0.017], smooth: 0.006 },
      { pill: [[HX - 0.025, HY + 0.035, HZ - 0.015], [HX - 0.035, HY + 0.07, HZ + 0.03], 0.018, 0.016], smooth: 0.006 },
      // thigh forward and a little up to the knee, shin down to the pedals
      { pill: [[0.1, 0.15, 0.02], [0.13, 0.27, 0.4], 0.092, 0.076], smooth: 0.06 },
      { pill: [[0.13, 0.27, 0.4], [0.14, 0.1, 0.6], 0.07, 0.058], smooth: 0.04 },
      // boot: chunky sole egg, toe pointing forward and slightly up
      { egg: [0.14, 0.07, 0.67, 0.07, 0.07, 0.115], smooth: 0.04 },
    ]),
  ], { smooth: 0.05, tris: 1300 });

  // Clothing layered over the suit, each its own blob a little larger than the body it covers, so
  // colour edges are crisp intersections instead of triangle-stepped paint.
  const grow = (it, d) => {
    const o = { ...it };
    if (it.ball) o.ball = [it.ball[0], it.ball[1], it.ball[2], it.ball[3] + d];
    if (it.egg) o.egg = [...it.egg.slice(0, 3), it.egg[3] + d, it.egg[4] + d, it.egg[5] + d];
    if (it.pill) o.pill = [it.pill[0], it.pill[1], it.pill[2] + d, it.pill[3] + d];
    return o;
  };
  // red racing jacket: torso, shoulder caps and short sleeve tops
  const vest = blob([
    { egg: [0, 0.3, -0.05, 0.177, 0.16, 0.142] },
    { pill: [[0, 0.5, -0.077], [0, 0.585, -0.068], 0.084, 0.078], smooth: 0.04 },
    { egg: [0, 0.46, -0.075, 0.212, 0.147, 0.147] },
    ...both([
      { ball: [0.18, 0.52, -0.075, 0.087], smooth: 0.05 },
      { pill: [[0.19, 0.52, -0.07], [0.215, 0.455, -0.005], 0.082, 0.076], smooth: 0.04 },
    ]),
  ], { smooth: 0.05, tris: 460 });
  // red gauntlet gloves: the hand grown 9 mm, with a flared cuff
  const gloveItems = both([
    { egg: [HX + 0.01, HY, HZ, 0.05, 0.06, 0.055], smooth: 0.025 },
    { pill: [[HX + 0.03, HY - 0.042, HZ + 0.02], [HX - 0.02, HY - 0.042, HZ + 0.065], 0.019, 0.017], smooth: 0.006 },
    { pill: [[HX + 0.03, HY, HZ + 0.025], [HX - 0.02, HY, HZ + 0.07], 0.019, 0.017], smooth: 0.006 },
    { pill: [[HX + 0.03, HY + 0.042, HZ + 0.02], [HX - 0.02, HY + 0.042, HZ + 0.065], 0.019, 0.017], smooth: 0.006 },
    { pill: [[HX - 0.025, HY + 0.035, HZ - 0.015], [HX - 0.035, HY + 0.07, HZ + 0.03], 0.018, 0.016], smooth: 0.006 },
  ]).map((it) => grow(it, 0.009));
  const gloves = blob([
    ...gloveItems,
    ...both([{ pill: [[HX + 0.02, HY - 0.025, HZ - 0.03], [HX + 0.045, HY - 0.06, HZ - 0.1], 0.06, 0.068], smooth: 0.02 }]),
  ], { smooth: 0.02, tris: 340 });
  // charcoal boots up to mid-shin
  const boots = blob([
    ...both([
      { egg: [0.14, 0.07, 0.67, 0.08, 0.075, 0.127], smooth: 0.04 },
      { pill: [[0.138, 0.15, 0.55], [0.14, 0.09, 0.61], 0.075, 0.07], smooth: 0.04 },
    ]),
  ], { smooth: 0.04, tris: 260 });
  // a raised red stripe down the outside of each leg
  const stripes = blob(both([
    { pill: [[0.168, 0.18, 0.06], [0.198, 0.29, 0.39], 0.024, 0.022], smooth: 0.01 },
  ]), { smooth: 0.01, tris: 160 });

  // Full-face helmet: a slightly long egg with a chin guard, open underneath for the neck.
  const HC = [0, 0.765, -0.03];
  const shell = (r) => sphere(r, { seg: 18 }).scale(1, 1.03, 1.08);
  const helmet = union(
    shell(0.152).at(...HC),
    box(0.2, 0.1, 0.14, { round: 0.045 }).at(HC[0], HC[1] - 0.12, HC[2] + 0.07),
  ).cut(box(0.4, 0.2, 0.4).at(HC[0], HC[1] - 0.34, HC[2]), sphere(0.072, { seg: 10 }).scale(1, 0.9, 1.1).at(HC[0], HC[1] - 0.14, HC[2] - 0.01));
  // Visor: a band of a slightly larger shell across the face, standing 4 mm proud of the helmet.
  const visor = shell(0.157).at(...HC).keep(box(0.27, 0.085, 0.2, { round: 0.03 }).at(HC[0], HC[1] - 0.055, HC[2] + 0.105));

  // white centre stripe over the crown and down the back, a band of a slightly larger shell
  const stripe = shell(0.1555).at(...HC).keep(box(0.064, 0.3, 0.3).at(HC[0], HC[1] - 0.02, HC[2] - 0.08));

  return [
    part('suit', body, { swatch: 'white', grad: [0.05, 0.6], smooth: 70, finish: 'satin', under: 0.3 }),
    part('jacket', vest, { swatch: 'red', grad: [0.05, 0.6], smooth: 70, finish: 'satin', under: 0.3 }),
    part('leg_stripes', stripes, { swatch: 'red', grad: [0.05, 0.6], smooth: 70, finish: 'satin', under: 0.3 }),
    part('gloves', gloves, { swatch: 'red', grad: [0.1, 0.7], smooth: 70, finish: 'satin', under: 0.3 }),
    part('boots', boots, { swatch: 'black', grad: [0, 0.5], smooth: 70, finish: 'satin', under: 0.3 }),
    part('helmet', helmet, { swatch: 'red', grad: [0.05, 0.55], smooth: 60, finish: 'glossy', under: 0.3 }),
    part('helmet_stripe', stripe, { swatch: 'white', grad: [0, 0.4], smooth: 60, finish: 'glossy', under: 0.3 }),
    part('visor', visor, { swatch: 'black', grad: [0, 0.6], smooth: 60, finish: 'glossy', under: 0 }),
    anchor('seat', [0, 0.04, -0.04]),
    anchor('head', [HC[0], HC[1], HC[2]]),
    anchor('hand_right', [-HX, HY, HZ]),
    anchor('hand_left', [HX, HY, HZ]),
  ];
};
