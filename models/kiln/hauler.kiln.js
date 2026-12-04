/*
The Hauler: RacerRoyale's racing truck. Original design: a tall, long-travel race pickup with a blunt cab, a big
mesh grille, a roof light bar, a short open bed with a spare wheel and a tube cage, flared boxy arches, and big
tyres on visible shocks. Smooth glossy style. Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

CONTRACT: wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front,
gadget_top, gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, bed, lightbar.
*/
export const meta = { name: 'hauler', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const RIMS = WHEELS.map((w) => w + '_rim');
export const options = {
  paint: { label: 'Paint', on: ['body_shell'], choices: ['red', 'white', 'blue', 'black', 'green', 'orange', 'yellow', 'purple'], default: 'red' },
  accent: { label: 'Accent', on: ['arches', 'bed_cage', 'shocks', ...RIMS], choices: ['white', 'black', 'yellow', 'gold', 'teal', 'orange'], default: 'white' },
  bed: { label: 'Bed', on: ['spare_wheel', 'bed_cage'], choices: ['spare', 'cage'], default: 'spare' },
  lightbar: { label: 'Light bar', on: ['light_bar'], choices: ['on', 'off'], default: 'on' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { light_bar: 0, headlights: 0, taillights: 0.25 } },
  on: { glow: { light_bar: 1.4, headlights: 1.4, taillights: 0.8 } },
  driving: { glow: { light_bar: 1.4, headlights: 1.4, taillights: 0.8 }, spin: spin(2) },
  braking: { glow: { light_bar: 1.4, headlights: 1.4, taillights: 3 }, spin: spin(0.4) },
};

export default ({ box, cyl, lathe, blob, hull, union, part, anchor }, o) => {
  const R = 0.52, wx = 0.98, tw = 0.4;
  const axF = 1.55, axR = -1.45;
  const UP = 0.16, DOWN = 0.36, GAP = 0.005;
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];

  const items = [
    { box: [0, 1.0, 0.1, 1.86, 0.56, 4.6, 0.2] },                   // tall lower body, floor at 0.72
    { box: [0, 1.6, 0.15, 1.7, 0.7, 1.5, 0.22] },                   // cab
    { box: [0, 1.3, 1.45, 1.8, 0.2, 1.3, 0.16] },                   // bonnet
  ];
  let body0 = blob(items, { smooth: 0.15, detail: 0.036, tris: 1500 });
  const c = (z, y) => layX(cyl(R + 0.07, 1.2, { seg: 18 }).at(0, -0.6, 0)).at(wx + 0.1, y, z);
  const well = (z) => hull(c(z, R - DOWN - 0.05), c(z, R + UP)).sym('x');
  const bedCut = B(1.6, 0.5, 1.75, 0, 1.4, -1.3);
  body0 = body0.cut(well(axF), well(axR), bedCut);
  const winR = (g) => B(1.8 + 2 * g, 0.36 + 2 * g, 1.2 + 2 * g, 0, 1.68, 0.2);
  const windows = body0.keep(winR(0)).cut(B(1.4, 0.5, 0.9, 0, 1.68, 0.2));
  const body = body0.cut(winR(GAP));
  const arch = (z) => S(1).map((s) => hull(B(0.26, 0.2, 1.4, s * 1.0, 1.32, z), B(0.24, 0.1, 1.1, s * 1.06, 0.95, z)));
  const arches = union(...arch(axF), ...arch(axR)).cut(well(axF), well(axR));

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 60, under: 0.3 };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 40 };
  const grille = union(B(1.3, 0.34, 0.05, 0, 1.08, 2.4), ...[0.98, 1.08, 1.18].map((y) => box(1.24, 0.03, 0.05).at(0, y, 2.43)));
  const headlights = box(0.22, 0.12, 0.05, { round: 0.03 }).at(0.72, 1.06, 2.4).sym('x');
  const taillights = box(0.14, 0.3, 0.05).at(0.82, 1.1, -2.15).sym('x');
  const light_bar = union(box(1.3, 0.1, 0.12, { round: 0.04 }).at(0, 1.97, 0.6));
  const bumpers = union(box(1.9, 0.18, 0.2, { round: 0.05 }).at(0, 0.66, 2.45), box(1.9, 0.18, 0.2, { round: 0.05 }).at(0, 0.66, -2.18));
  const bedFloor = box(1.6, 0.05, 1.75).at(0, 0.9, -1.3);
  const spare = layX(lathe([[0.2, -0.14], [0.36, -0.14], [0.4, -0.08], [0.4, 0.08], [0.36, 0.14], [0.2, 0.14]], { seg: 16, closed: true })).rot(0, 0, 90).at(0, 1.1, -1.3);
  const cage = union(...S(0.7).map((x) => cyl(0.04, 0.85, { seg: 8 }).at(x, 0.95, -0.55)), layX(cyl(0.04, 1.4, { seg: 8 }).at(0, -0.7, 0)).at(0, 1.8, -0.55),
    ...S(0.7).map((x) => cyl(0.04, 1.4, { seg: 8 }).rot(-62, 0, 0).at(x, 1.78, -0.55)));
  const shocks = union(...S(0.72).flatMap((x) => [axF, axR].map((z) => cyl(0.06, 0.6, { seg: 8 }).rot(0, 0, x > 0 ? -18 : 18).at(x, 0.5, z - 0.35))));
  const exhaust = layX(cyl(0.07, 0.3, { seg: 10 })).rot(0, 90, 0).at(0.6, 0.6, -2.05);
  const floor = box(1.7, 0.05, 4.2).at(0, 0.7, 0.1);
  const seat = box(0.5, 0.6, 0.14, { round: 0.06 }).at(0.4, 1.0, -0.15);

  const wheel = (name, sx, z) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const tyre = layX(lathe([[R - 0.18, -tw / 2], [R - 0.05, -tw / 2], [R, -tw / 2 + 0.07], [R, tw / 2 - 0.07], [R - 0.05, tw / 2], [R - 0.18, tw / 2]], { seg: 20, closed: true }));
    const rim = layX(lathe([[0, -0.12], [R - 0.17, -0.12], [R - 0.17, tw / 2 - 0.03], [0.14, tw / 2], [0, tw / 2 + 0.02]], { seg: 10 })).mirror('x').at(0.01, 0, 0);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 60, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_rim', out(rim).at(sx * wx, R, z), { swatch: o.accent, ...glossy, rides: name }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: (f) => f.y < 0.74 }] }),
    part('windows', windows, { swatch: 'navy', finish: 'glass', smooth: 30 }),
    part('arches', arches, { swatch: o.accent, ...glossy }),
    part('grille', grille, trim),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat' }),
    ...(o.lightbar !== 'off' ? [part('light_bar', light_bar, { swatch: 'white', finish: 'glow', grad: 'flat' })] : []),
    part('bumpers', bumpers, trim),
    part('bed_floor', bedFloor, trim),
    ...(o.bed === 'cage' ? [part('bed_cage', cage, { swatch: o.accent, finish: 'metal' })] : [part('spare_wheel', spare, { swatch: 'black', finish: 'matte' })]),
    part('shocks', shocks, { swatch: o.accent, finish: 'glossy' }),
    part('exhaust_pipe', exhaust, { swatch: 'steel', finish: 'chrome' }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('seat', seat, { swatch: 'grey', finish: 'satin' }),
    ...wheel('wheel_front_left', 1, axF), ...wheel('wheel_front_right', -1, axF),
    ...wheel('wheel_rear_left', 1, axR), ...wheel('wheel_rear_right', -1, axR),
    anchor('driver_seat', [0.4, 0.95, 0.0]),
    anchor('gadget_front', [0, 1.45, 1.8]),
    anchor('gadget_top', [0, 2.05, 0.2]),
    anchor('gadget_rear', [0, 1.3, -2.2], { rot: [0, 180, 0] }),
    anchor('exhaust', [0.6, 0.6, -2.22], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.72, 1.06, 2.45]),
    anchor('headlight_right', [-0.72, 1.06, 2.45]),
  ];
};
