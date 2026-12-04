/*
The Dart: a second car of the wedge family, clearly not the Wedge. A long arrowhead nose with a chin splitter and
canards, a low jet-fighter canopy set well back, a flat engine deck, and a tail of twin vertical fins either side of
a glowing slot exhaust. Open-wheel front, shrouded rears. Smooth glossy style (not toon). Faces +Z, stands on y = 0.

CONTRACT: wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front,
gadget_top, gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, fins, canards.
*/
export const meta = { name: 'dart', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const DISCS = WHEELS.map((w) => w + '_disc');
export const options = {
  paint: { label: 'Paint', on: ['body_shell'], choices: ['white', 'red', 'blue', 'purple', 'green', 'yellow', 'orange', 'teal'], default: 'teal' },
  accent: { label: 'Accent', on: ['nose_tip', 'side_pods', 'fins', 'canards', ...DISCS], choices: ['white', 'red', 'black', 'gold', 'yellow', 'orange'], default: 'white' },
  fins: { label: 'Tail fins', on: ['fins'], choices: ['twin', 'single'], default: 'twin' },
  canards: { label: 'Canards', on: ['canards'], choices: ['on', 'off'], default: 'on' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { headlights: 0, exhaust_glow: 0, taillights: 0.25 } },
  on: { glow: { headlights: 1.5, exhaust_glow: 0.5, taillights: 0.8 } },
  driving: { glow: { headlights: 1.5, exhaust_glow: 1.5, taillights: 0.8 }, spin: spin(2.4) },
  braking: { glow: { headlights: 1.5, exhaust_glow: 0.6, taillights: 3 }, spin: spin(0.5) },
};

export default ({ box, cyl, sphere, lathe, extrude, slab, blob, hull, union, part, anchor }, o) => {
  const R = 0.43, wxF = 0.88, wxR = 0.84, tw = 0.32;
  const axF = 1.45, axR = -1.5;
  const UP = 0.12, DOWN = 0.3, GAP = 0.005;
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];
  const CZ = -0.45;

  // ---------------------------------------------------------------- body: arrowhead nose into a wide rear
  const items = [
    { box: [0, 0.48, -0.5, 1.4, 0.44, 3.3, 0.18] },                     // centre tub, floor at 0.26
    { pill: [[0, 0.42, 2.25], [0, 0.56, 0.4], 0.1, 0.36] },              // long tapering arrow nose
    ...S(1).map((s) => ({ egg: [s * 0.72, 0.62, axR, 0.32, 0.38, 0.75] })),   // rear wheel shrouds
    ...S(1).map((s) => ({ pill: [[s * 0.56, 0.48, 0.9], [s * 0.66, 0.6, -0.9], 0.16, 0.22] })), // side pods
    { box: [0, 0.66, -1.75, 1.4, 0.3, 0.9, 0.14] },                     // flat engine deck
  ];
  let body0 = blob(items, { smooth: 0.16, detail: 0.03, tris: 1700 });
  const c = (z, x0, x1, y) => layX(cyl(R + 0.05, x1 - x0, { seg: 18 }).at(0, -(x1 - x0) / 2, 0)).at((x0 + x1) / 2, y, z);
  const wellR = hull(c(axR, 0.6, 1.3, R - DOWN - 0.05), c(axR, 0.6, 1.3, R + UP)).sym('x');
  const cockpit = cyl(1, 2, { seg: 20 }).scale(0.4, 1, 0.75).at(0, 0.5, CZ);
  const exhaustSlot = B(0.7, 0.12, 0.4, 0, 0.7, -2.2);
  body0 = body0.cut(wellR, cockpit, exhaustSlot);
  const podR = (g) => union(...S(0.75).map((x) => B(0.5 + 2 * g, 1, 2.0 + 2 * g, x, 1.2, 0)));
  const tipR = (g) => B(1 + 2 * g, 1, 0.7 + 2 * g, 0, 0.5, 2.2);
  const side_pods = body0.keep(podR(0)).cut(tipR(GAP));
  const nose_tip = body0.keep(tipR(0));
  const body = body0.cut(podR(GAP), tipR(GAP));

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 70, under: 0.3 };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 50 };

  // a low, long fighter canopy, set well back
  const canopy = sphere(1, { seg: 18 }).scale(0.38, 0.3, 0.95).at(0, 0.68, CZ).cut(B(3, 2, 4, 0, 0.68 - 1, 0));
  const seat = box(0.46, 0.5, 0.14, { round: 0.06 }).rot(-20, 0, 0).at(0, 0.36, CZ - 0.45);
  const dash = box(0.6, 0.12, 0.2, { round: 0.05 }).at(0, 0.6, CZ + 0.55);
  const splitter = extrude([[-0.7, 1.85], [0.7, 1.85], [0.12, 2.42], [-0.12, 2.42]], 0.04).at(0, 0.22, 0);
  const canards = union(...S(1).map((s) => slab([[0, 0], [0.42, -0.02], [0.4, 0.05], [0, 0.07]], 0.3).rot(0, 0, s > 0 ? 8 : 172).at(s * 0.32, 0.4, 1.95)));
  const fins = o.fins === 'single'
    ? slab([[-0.4, 0], [0.4, 0], [0.1, 0.55], [-0.15, 0.55]], 0.06).rot(0, 90, 0).at(0, 0.78, -1.85)
    : union(...S(0.55).map((x) => slab([[-0.42, 0], [0.42, 0], [0.02, 0.62], [-0.22, 0.62]], 0.08).rot(0, 90, 0).rot(0, 0, x > 0 ? -8 : 8).at(x, 0.78, -1.85)));
  const exhaustGlow = B(0.62, 0.06, 0.04, 0, 0.67, -2.12);
  const headlights = box(0.22, 0.05, 0.06, { round: 0.02 }).rot(0, 20, 0).at(0.32, 0.42, 2.0).sym('x');
  const taillights = box(0.3, 0.06, 0.05).at(0.62, 0.66, -2.18).sym('x');
  const floor = box(1.3, 0.05, 3.8).at(0, 0.255, -0.2);
  const arms = union(...S(1).map((s) => box(0.6, 0.06, 0.1).at(s * 0.55, 0.42, axF)));

  const wheel = (name, sx, z, wx) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const tyre = layX(lathe([[R - 0.14, -tw / 2], [R - 0.035, -tw / 2], [R, -tw / 2 + 0.05], [R, tw / 2 - 0.05], [R - 0.035, tw / 2], [R - 0.14, tw / 2]], { seg: 22, closed: true }));
    const disc = layX(lathe([[0, -0.1], [R - 0.13, -0.1], [R - 0.13, 0.13], [0.12, 0.15], [0, 0.17]], { seg: 16 })).mirror('x').at(0.01, 0, 0);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 60, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_disc', out(disc).at(sx * wx, R, z), { swatch: o.accent, ...glossy, rides: name }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: (f) => Math.hypot(f.x / 0.4, (f.z - CZ) / 0.75) < 1.01 && f.y < 0.75 }] }),
    part('side_pods', side_pods, { swatch: o.accent, ...glossy }),
    part('nose_tip', nose_tip, { swatch: o.accent, ...glossy }),
    part('canopy', canopy, { swatch: 'white', finish: 'glass', smooth: 70 }),
    part('seat', seat, { swatch: 'grey', finish: 'satin' }),
    part('dash', dash, trim),
    part('splitter', splitter, trim),
    ...(o.canards !== 'off' ? [part('canards', canards, { swatch: o.accent, ...glossy })] : []),
    part('fins', fins, { swatch: o.accent, ...glossy }),
    part('exhaust_glow', exhaustGlow, { swatch: 'glow_cyan', finish: 'glow', grad: 'flat' }),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat' }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('arms', arms, trim),
    ...wheel('wheel_front_left', 1, axF, wxF), ...wheel('wheel_front_right', -1, axF, wxF),
    ...wheel('wheel_rear_left', 1, axR, wxR), ...wheel('wheel_rear_right', -1, axR, wxR),
    anchor('driver_seat', [0, 0.3, CZ - 0.25]),
    anchor('gadget_front', [0, 0.6, 1.6]),
    anchor('gadget_top', [0, 1.05, CZ]),
    anchor('gadget_rear', [0, 0.85, -2.2], { rot: [0, 180, 0] }),
    anchor('exhaust', [0, 0.67, -2.2], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.32, 0.42, 2.05]),
    anchor('headlight_right', [-0.32, 0.42, 2.05]),
  ];
};
