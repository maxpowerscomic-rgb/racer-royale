/*
The Scrambler: RacerRoyale's rally car. Original design: a short, wide hatchback on raised gravel suspension, a
bonnet lamp pod with four round lamps, a roof scoop, boxed arches, mud flaps and a rear wing on tall endplates.
Smooth glossy style. Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

CONTRACT: wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front,
gadget_top, gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, wing, lamps.
*/
export const meta = { name: 'scrambler', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const RIMS = WHEELS.map((w) => w + '_rim');
export const options = {
  paint: { label: 'Paint', on: ['body_shell', 'roof_scoop'], choices: ['white', 'blue', 'red', 'green', 'yellow', 'orange', 'black', 'teal'], default: 'white' },
  accent: { label: 'Accent', on: ['arches', 'rear_wing', 'lamp_pod', ...RIMS], choices: ['blue', 'red', 'black', 'gold', 'orange', 'yellow'], default: 'blue' },
  wing: { label: 'Rear wing', on: ['rear_wing'], choices: ['tall', 'low'], default: 'tall' },
  lamps: { label: 'Lamp pod', on: ['lamp_pod', 'lamps'], choices: ['four', 'none'], default: 'four' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { lamps: 0, headlights: 0, taillights: 0.25 } },
  on: { glow: { lamps: 1.4, headlights: 1.4, taillights: 0.8 } },
  driving: { glow: { lamps: 1.4, headlights: 1.4, taillights: 0.8 }, spin: spin(2.4) },
  braking: { glow: { lamps: 1.4, headlights: 1.4, taillights: 3 }, spin: spin(0.5) },
};

export default ({ box, cyl, sphere, lathe, blob, hull, union, part, anchor }, o) => {
  const R = 0.38, wx = 0.84, tw = 0.3;
  const axF = 1.3, axR = -1.25;
  const UP = 0.14, DOWN = 0.32, GAP = 0.005;
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];

  const items = [
    { box: [0, 0.68, 0.05, 1.72, 0.56, 3.9, 0.22] },                 // lower body, floor at 0.4
    { box: [0, 1.15, -0.45, 1.5, 0.5, 2.1, 0.28] },                  // cabin and hatch
    { box: [0, 0.92, 1.25, 1.62, 0.2, 1.3, 0.16] },                  // short bonnet
  ];
  let body0 = blob(items, { smooth: 0.16, detail: 0.034, tris: 1500 });
  const c = (z, y) => layX(cyl(R + 0.06, 1.0, { seg: 18 }).at(0, -0.5, 0)).at(wx + 0.05, y, z);
  const well = (z) => hull(c(z, R - DOWN - 0.05), c(z, R + UP)).sym('x');
  body0 = body0.cut(well(axF), well(axR));
  // windows: a dark band round the cabin
  const winR = (g) => B(1.6 + 2 * g, 0.3 + 2 * g, 1.7 + 2 * g, 0, 1.18, -0.42);
  const windows = body0.keep(winR(0)).cut(B(1.2, 0.4, 1.3, 0, 1.18, -0.42));
  const body = body0.cut(winR(GAP));
  // boxed arches over each wheel
  const arch = (z) => S(1).map((s) => hull(B(0.22, 0.18, 1.12, s * 0.9, 0.9, z), B(0.2, 0.1, 0.9, s * 0.94, 0.62, z)));
  const arches = union(...arch(axF), ...arch(axR)).cut(well(axF), well(axR));

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 60, under: 0.3 };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 40 };
  const roof_scoop = box(0.4, 0.12, 0.5, { round: 0.04 }).at(0, 1.4, 0.15).cut(B(0.3, 0.07, 0.2, 0, 1.47, 0.42));
  const lamp_pod = box(1.1, 0.16, 0.12, { round: 0.04 }).at(0, 1.02, 1.85);
  const lamps = union(...[-0.39, -0.13, 0.13, 0.39].map((x) => sphere(1, { seg: 10 }).scale(0.1, 0.1, 0.04).at(x, 1.1, 1.92)));
  const headlights = box(0.3, 0.1, 0.05, { round: 0.03 }).at(0.55, 0.78, 2.0).sym('x');
  const taillights = box(0.26, 0.12, 0.05).at(0.6, 1.05, -1.62).sym('x');
  const bumper = union(box(1.7, 0.16, 0.14, { round: 0.05 }).at(0, 0.42, 2.0), box(1.7, 0.16, 0.14, { round: 0.05 }).at(0, 0.42, -1.92));
  const flaps = union(...S(0.82).map((x) => box(0.34, 0.3, 0.03).at(x, 0.12, axR - 0.5)));
  const wingY = o.wing === 'low' ? 1.35 : 1.6;
  const rear_wing = union(box(1.5, 0.05, 0.32, { round: 0.02 }).at(0, wingY, -1.55), ...S(0.75).map((x) => box(0.04, wingY - 1.15, 0.36).at(x, 1.15, -1.55)));
  const exhaust = layX(cyl(0.06, 0.25, { seg: 10 })).rot(0, 90, 0).at(-0.5, 0.36, -1.85);
  const floor = box(1.5, 0.05, 3.6).at(0, 0.38, 0);
  const seat = box(0.48, 0.55, 0.14, { round: 0.06 }).at(0.35, 0.55, -0.6);

  const wheel = (name, sx, z) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const tyre = layX(lathe([[R - 0.14, -tw / 2], [R - 0.035, -tw / 2], [R, -tw / 2 + 0.05], [R, tw / 2 - 0.05], [R - 0.035, tw / 2], [R - 0.14, tw / 2]], { seg: 20, closed: true }));
    const rim = layX(lathe([[0, -0.1], [R - 0.13, -0.1], [R - 0.13, tw / 2 - 0.03], [0.12, tw / 2], [0, tw / 2 + 0.02]], { seg: 8 })).mirror('x').at(0.01, 0, 0);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 60, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_rim', out(rim).at(sx * wx, R, z), { swatch: o.accent, ...glossy, rides: name }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: (f) => f.y < 0.42 }] }),
    part('windows', windows, { swatch: 'navy', finish: 'glass', smooth: 30 }),
    part('arches', arches, { swatch: o.accent, ...glossy }),
    part('roof_scoop', roof_scoop, { swatch: o.paint, ...glossy }),
    ...(o.lamps !== 'none' ? [part('lamp_pod', lamp_pod, { swatch: o.accent, ...glossy }), part('lamps', lamps, { swatch: 'white', finish: 'glow', grad: 'flat' })] : []),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat' }),
    part('bumpers', bumper, trim),
    part('mud_flaps', flaps, { swatch: 'black', finish: 'matte' }),
    part('rear_wing', rear_wing, { swatch: o.accent, ...glossy }),
    part('exhaust_pipe', exhaust, { swatch: 'steel', finish: 'chrome' }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('seat', seat, { swatch: 'grey', finish: 'satin' }),
    ...wheel('wheel_front_left', 1, axF), ...wheel('wheel_front_right', -1, axF),
    ...wheel('wheel_rear_left', 1, axR), ...wheel('wheel_rear_right', -1, axR),
    anchor('driver_seat', [0.35, 0.5, -0.5]),
    anchor('gadget_front', [0, 1.05, 1.5]),
    anchor('gadget_top', [0, 1.5, -0.4]),
    anchor('gadget_rear', [0, 1.0, -1.95], { rot: [0, 180, 0] }),
    anchor('exhaust', [-0.5, 0.36, -2.0], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.55, 0.78, 2.05]),
    anchor('headlight_right', [-0.55, 0.78, 2.05]),
  ];
};
