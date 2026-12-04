/*
The Mudlark: RacerRoyale's mud plugger. Original design: a short, boxy, lifted 4x4 on huge paddle-lug tyres, with a
flat-faced cab, a raised air snorkel, a roof rack, a winch bumper and chunky rock sliders. Smooth glossy style.
Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

CONTRACT: wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front,
gadget_top, gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, roof, snorkel.
*/
export const meta = { name: 'mudlark', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const RIMS = WHEELS.map((w) => w + '_rim');
export const options = {
  paint: { label: 'Paint', on: ['body_shell'], choices: ['green', 'orange', 'yellow', 'blue', 'red', 'white', 'black', 'teal'], default: 'green' },
  accent: { label: 'Accent', on: ['sliders', 'roof_rack', ...RIMS], choices: ['black', 'yellow', 'orange', 'white', 'red'], default: 'black' },
  roof: { label: 'Roof', on: ['roof_rack'], choices: ['rack', 'bare'], default: 'rack' },
  snorkel: { label: 'Snorkel', on: ['snorkel'], choices: ['on', 'off'], default: 'on' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { headlights: 0, taillights: 0.25 } },
  on: { glow: { headlights: 1.4, taillights: 0.8 } },
  driving: { glow: { headlights: 1.4, taillights: 0.8 }, spin: spin(1.6) },
  braking: { glow: { headlights: 1.4, taillights: 3 }, spin: spin(0.3) },
};

export default ({ box, cyl, sphere, lathe, blob, hull, sweep, union, part, anchor }, o) => {
  const R = 0.66, wx = 1.0, tw = 0.5;
  const axF = 1.32, axR = -1.32;
  const UP = 0.16, DOWN = 0.36, GAP = 0.005;
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];

  const items = [
    { box: [0, 1.25, 0, 1.7, 0.6, 3.9, 0.16] },                     // lifted body, floor at 0.95
    { box: [0, 1.85, -0.35, 1.62, 0.66, 2.3, 0.14] },               // tall boxy cab
  ];
  let body0 = blob(items, { smooth: 0.1, detail: 0.036, tris: 1200 });
  const c = (z, y) => layX(cyl(R + 0.06, 1.0, { seg: 18 }).at(0, -0.5, 0)).at(wx + 0.05, y, z);
  const well = (z) => hull(c(z, R - DOWN - 0.05), c(z, R + UP)).sym('x');
  body0 = body0.cut(well(axF), well(axR));
  const winR = (g) => B(1.7 + 2 * g, 0.36 + 2 * g, 2.0 + 2 * g, 0, 1.92, -0.3);
  const windows = body0.keep(winR(0)).cut(B(1.3, 0.5, 1.6, 0, 1.92, -0.3));
  const body = body0.cut(winR(GAP));

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 50, under: 0.3 };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 40 };
  const sliders = union(...S(0.9).map((x) => box(0.16, 0.12, 1.4, { round: 0.04 }).at(x, 0.86, 0)));
  const bumper = union(box(1.8, 0.22, 0.24, { round: 0.04 }).at(0, 0.9, 2.02), box(0.5, 0.18, 0.16, { round: 0.04 }).at(0, 0.92, 2.15),
    box(1.8, 0.22, 0.24, { round: 0.04 }).at(0, 0.9, -2.02));
  const headlights = union(...S(0.6).map((x) => sphere(1, { seg: 10 }).scale(0.13, 0.13, 0.05).at(x, 1.35, 1.96)));
  const grille = B(0.7, 0.3, 0.05, 0, 1.35, 1.96);
  const taillights = box(0.14, 0.24, 0.05).at(0.72, 1.4, -1.97).sym('x');
  const rack = union(box(1.5, 0.04, 1.9).at(0, 2.24, -0.35), ...S(0.7).map((x) => box(0.05, 0.12, 1.9).at(x, 2.24, -0.35)), ...[-1.1, -0.35, 0.4].map((z) => box(1.5, 0.04, 0.05).at(0, 2.3, z)));
  const snorkel = sweep([[-0.92, 1.4, 1.2], [-0.92, 1.9, 1.15], [-0.9, 2.25, 1.05]], { profile: 0.07, sides: 8 });
  const tailgateWheel = layX(lathe([[0.2, -0.16], [0.4, -0.16], [0.45, -0.1], [0.45, 0.1], [0.4, 0.16], [0.2, 0.16]], { seg: 14, closed: true })).rot(0, 90, 0).at(0, 1.4, -2.12);
  const axles = union(...[axF, axR].map((z) => layX(cyl(0.09, 1.8, { seg: 8 }).at(0, -0.9, 0)).at(0, R, z)), box(0.3, 0.3, 2.6).at(0, 0.6, 0));
  const exhaust = layX(cyl(0.06, 0.25, { seg: 10 })).rot(0, 90, 0).at(0.5, 0.9, -1.95);
  const floor = box(1.6, 0.05, 3.7).at(0, 0.94, 0);
  const seat = box(0.5, 0.6, 0.14, { round: 0.06 }).at(0.4, 1.25, -0.6);

  const wheel = (name, sx, z) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const tyre0 = lathe([[R - 0.24, -tw / 2], [R - 0.08, -tw / 2], [R - 0.05, -tw / 2 + 0.07], [R - 0.05, tw / 2 - 0.07], [R - 0.08, tw / 2], [R - 0.24, tw / 2]], { seg: 18, closed: true });
    const paddles = box(0.08, tw - 0.04, 0.12).at(R - 0.05, -(tw - 0.04) / 2, 0).radial(14);
    const tyre = layX(tyre0.add(paddles));
    const rim = layX(lathe([[0, -0.14], [R - 0.23, -0.14], [R - 0.23, tw / 2 - 0.04], [0.16, tw / 2], [0, tw / 2 + 0.02]], { seg: 10 })).mirror('x').at(0.01, 0, 0);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 40, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_rim', out(rim).at(sx * wx, R, z), { swatch: o.accent, ...glossy, rides: name }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: (f) => f.y < 0.97 }] }),
    part('windows', windows, { swatch: 'navy', finish: 'glass', smooth: 30 }),
    part('sliders', sliders, { swatch: o.accent, ...glossy }),
    part('bumpers', bumper, trim),
    part('grille', grille, trim),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat' }),
    ...(o.roof !== 'bare' ? [part('roof_rack', rack, { swatch: o.accent, finish: 'satin' })] : []),
    ...(o.snorkel !== 'off' ? [part('snorkel', snorkel, { swatch: 'black', finish: 'satin' })] : []),
    part('spare_wheel', tailgateWheel, { swatch: 'black', finish: 'matte' }),
    part('axles', axles, trim),
    part('exhaust_pipe', exhaust, { swatch: 'steel', finish: 'chrome' }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('seat', seat, { swatch: 'grey', finish: 'satin' }),
    ...wheel('wheel_front_left', 1, axF), ...wheel('wheel_front_right', -1, axF),
    ...wheel('wheel_rear_left', 1, axR), ...wheel('wheel_rear_right', -1, axR),
    anchor('driver_seat', [0.4, 1.2, -0.45]),
    anchor('gadget_front', [0, 1.6, 1.6]),
    anchor('gadget_top', [0, 2.35, -0.35]),
    anchor('gadget_rear', [0, 1.6, -2.15], { rot: [0, 180, 0] }),
    anchor('exhaust', [0.5, 0.9, -2.1], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.6, 1.35, 2.0]),
    anchor('headlight_right', [-0.6, 1.35, 2.0]),
  ];
};
