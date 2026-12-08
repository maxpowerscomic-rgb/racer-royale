/*
The Wedge: RacerRoyale's hero car, rebuilt 2026-12-07 as a one-piece body (v.shell): a single skin, dagger nose, fender crowns swelling out of bonnet and flank, a glass
dome, a turbine on its back and a loud livery (sponsors ZENKO and HALCYON, number 7).
CONTRACT (the game depends on these names): wheel_{front,rear}_{left,right} spin about X; anchors driver_seat, gadget_front, gadget_top,
gadget_rear, exhaust, headlight_left, headlight_right; options paint, accent, roof.
*/
export const meta = { name: 'wedge', detail: 'high', budget: 27500, texture: 2048, painted: 0.2, scaleClass: 'vehicle' };
const C = { white: '#e9e7e1', red: '#c4201f', blue: '#1f5cc4', purple: '#6a35a8', green: '#2f8a44', yellow: '#e6b422', orange: '#e2701f', teal: '#1d9a94', black: '#1d1e22', navy: '#1c2a5c', gold: '#c99a35' };
export const options = { paint: { label: 'Paint', on: ['body_shell'], choices: ['white', 'red', 'blue', 'purple', 'green', 'yellow', 'orange', 'teal'], default: 'white' }, accent: { label: 'Accent', on: ['fenders', 'canards', 'turbine_ring', 'mirrors'], choices: ['red', 'white', 'black', 'navy', 'gold', 'teal', 'yellow'], default: 'red' }, roof: { label: 'Roof', on: ['canopy_rim'], choices: ['dome', 'open'], default: 'dome' } };
// Paint and accent surfaces bake neutral (white) with tint: true; the game paints them (RacerRoyale tools/kiln-cars.mjs rebuilds with KILN_TINT=#000000 to find where the paint shows).
const TINT = (typeof process !== 'undefined' && process.env && process.env.KILN_TINT) || '#ffffff';
const W = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'], spin = (v) => Object.fromEntries(W.map((w) => [w, v]));
export const states = { off: { glow: { headlights: 0, taillights: 0.25 } }, on: { glow: { headlights: 1.6, taillights: 0.8 } }, driving: { glow: { headlights: 1.6, taillights: 0.8 }, spin: spin(2) }, braking: { glow: { headlights: 1.6, taillights: 3 }, spin: spin(0.4) } };
export default (k, o) => {
  const { box, slab, cyl, sphere, lathe, torus, union, part, anchor, draw, vehicle: v } = k, F = { x: 0.87, y: 0.45, z: 1.42, r: 0.45, w: 0.34, rim: 'turbine', tread: 'road', dish: 0.07 }, R = { x: 0.86, y: 0.47, z: -1.5, r: 0.47, w: 0.4, rim: 'turbine', tread: 'road', dish: 0.1 };
  // one skin: tail to nose. Crowns rise over the wheels, the bonnet valley runs between them, the waist pinches in between the wheels.
  const sh = v.shell([F, R], [
    [-2.3, { mid: 0.66, crown: 0.7, crownX: 0.4, halfW: 0.6, shoulder: 0.66, sill: 0.4 }],
    [-2.05, { mid: 0.78, valley: 0.76, crown: 0.92, crownX: 0.62, halfW: 0.82, shoulder: 0.84, sill: 0.3 }],
    [-1.8, { mid: 0.84, valley: 0.9, crown: 1.08, crownX: 0.92, halfW: 1.09, shoulder: 1.03, sill: 0.25 }],
    [-1.5, { mid: 0.86, valley: 1.0, crown: 1.12, crownX: 0.92, halfW: 1.09, shoulder: 1.06, sill: 0.24 }],
    [-1.2, { mid: 0.88, valley: 0.98, crown: 1.1, crownX: 0.92, halfW: 1.09, shoulder: 1.04, sill: 0.22 }],
    [-0.98, { mid: 0.9, valley: 0.9, crown: 1.04, crownX: 0.9, halfW: 1.08, shoulder: 0.98, sill: 0.2 }],
    [-0.45, { mid: 0.88, valley: 0.78, crown: 0.86, crownX: 0.7, halfW: 0.95, shoulder: 0.78, sill: 0.17 }],
    [0.25, { mid: 0.8, valley: 0.74, crown: 0.76, crownX: 0.66, halfW: 0.9, shoulder: 0.7, sill: 0.17 }],
    [0.85, { mid: 0.72, valley: 0.7, crown: 0.9, crownX: 0.8, halfW: 1.02, shoulder: 0.88, sill: 0.17 }],
    [1.1, { mid: 0.68, valley: 0.78, crown: 1.03, crownX: 0.88, halfW: 1.06, shoulder: 0.98, sill: 0.18 }],
    [1.42, { mid: 0.65, valley: 0.8, crown: 1.05, crownX: 0.88, halfW: 1.06, shoulder: 1.0, sill: 0.18 }],
    [1.75, { mid: 0.58, valley: 0.74, crown: 1.0, crownX: 0.86, halfW: 1.05, shoulder: 0.96, sill: 0.19 }],
    [1.98, { mid: 0.5, valley: 0.56, crown: 0.8, crownX: 0.72, halfW: 0.96, shoulder: 0.72, sill: 0.2 }],
    [2.3, { mid: 0.4, valley: 0.38, crown: 0.5, crownX: 0.5, halfW: 0.62, shoulder: 0.44, sill: 0.23 }],
    [2.62, { mid: 0.33, valley: 0.32, crown: 0.38, crownX: 0.3, halfW: 0.31, shoulder: 0.35, sill: 0.25 }],
    [3.12, { mid: 0.27, valley: 0.27, crown: 0.28, crownX: 0.08, halfW: 0.03, shoulder: 0.27, sill: 0.26 }],
  ], { inner: 0.02, steps: 3 });
  const pit = sphere(1, { seg: 20 }).scale(0.44, 0.5, 0.74).at(0, 0.95, -0.2), slotCut = v.both(box(0.4, 0.12, 0.62).at(1.0, 0.5, -0.15)), noseSlot = box(0.46, 0.06, 0.2).at(0, 0.3, 2.45), tailCut = box(0.5, 0.2, 0.3).at(0, 0.62, -2.28);
  const body = sh.skin.cut(pit, slotCut, noseSlot, tailCut);
  // accent: red panels laid a hair proud over each fender crown, wrapping onto the flank
  const cap = (z0, z1) => sh.solid.scale(1.022, 1.025, 1).keep(v.both(box(0.62, 0.9, z1 - z0).at(0.88, 0.95, (z0 + z1) / 2))).cut(sh.solid.scale(0.985, 0.985, 1), sh.arches.cut);
  const fenders = union(cap(1.0, 1.95), cap(-2.1, -0.95));
  const dome = sphere(1, { seg: 28 }).scale(0.46, 0.43, 0.8).at(0, 0.83, -0.2).cut(sphere(1, { seg: 28 }).scale(0.445, 0.415, 0.785).at(0, 0.83, -0.2), box(3, 1, 3).rot(3.5, 0, 0).at(0, -0.13, 0)), rim = torus(1, 0.03, { seg: 40, tube: 8 }).scale(0.465, 0.9, 0.81).rot(3.5, 0, 0).at(0, 0.87, -0.2);
  const seat = union(box(0.42, 0.14, 0.42, { round: 0.04 }).at(0, 0.5, -0.36), slab([[-0.21, 0], [0.21, 0], [0.17, 0.52], [-0.17, 0.52]], 0.1, { bevel: 0.03 }).rot(-14, 0, 0).at(0, 0.56, -0.58)), dash = union(box(0.6, 0.12, 0.2, { round: 0.04 }).at(0, 0.66, 0.26), torus(0.12, 0.015, { seg: 20, tube: 6 }).rot(64, 0, 0).at(0, 0.8, 0.1), v.tube([[0, 0.8, 0.1], [0, 0.72, 0.26]], 0.016, 6));
  // turbine on the tail deck: intake ring, ribbed body, hot nozzle, on a cradle
  const T = (s) => s.rot(-90, 0, 0).at(0, 1.1, -0.92), core = T(lathe([[0.1, 0], [0.16, 0.02], [0.17, 0.16], [0.14, 0.2], [0.14, 0.62], [0.18, 0.68], [0.2, 0.8], [0.18, 1.02], [0.14, 1.12], [0.12, 1.1], [0.14, 0.95], [0.1, 0.8], [0, 0.8]], { seg: 28 })), ribs = T(v.join(Array.from({ length: 9 }, (_, i) => torus(0.15, 0.015, { seg: 24, tube: 6 }).at(0, 0.24 + i * 0.045, 0)))), pipes = v.both(union(v.tube([[0.12, 1.13, -1.05], [0.26, 1.14, -1.2], [0.25, 1.04, -1.55], [0.12, 0.98, -1.7]], 0.018), v.tube([[0.1, 1.23, -1.08], [0.17, 1.3, -1.3], [0.1, 1.24, -1.6]], 0.014))), cradle = v.both(slab([[-0.34, 0], [0.34, 0], [0.18, 0.2], [-0.18, 0.2]], 0.03).rot(0, 90, 0).at(0.13, 0.84, -1.38));
  const ring = T(lathe([[0.17, 0.7], [0.215, 0.72], [0.215, 0.86], [0.17, 0.88]], { seg: 28, closed: true })), hot = T(cyl(0.115, 0.02, { seg: 20 }).at(0, 0.97, 0)), ink = { groove: 0.006, width: 0.009 }, acc = C[o.accent];
  // busy area 2: wheel-well hardware, seen through the open arches
  const sus = v.suspension([F, R], { ix: 0.5, lift: 0.34, r: 0.018 });
  // busy area 3: side intake behind the door, louvres inside a dark box
  const vent = v.both(union(box(0.07, 0.1, 0.6).at(0.8, 0.5, -0.15), ...[0, 1, 2].map((i) => box(0.1, 0.012, 0.52, { round: 0.003 }).rot(0, 0, 8).at(0.9, 0.46 + i * 0.035, -0.15))));
  // busy area 4: nose: light bar, intake grille, canards
  const canard = v.both(slab([[0, 0], [0.34, 0.08], [0.3, 0.2], [0, 0.18]], 0.02, { bevel: 0.004 }).rot(0, 0, 0).rot(0, 0, 0).at(0.34, 0.31, 2.22));
  return [
    part('body_shell', body, { surf: { type: 'paint', color: TINT, tint: true, wear: 0.12, dirt: 0.35, dirtColor: '#8a6a48' }, smooth: 30 }), part('fenders', fenders, { surf: { type: 'paint', color: TINT, tint: true, wear: 0.16, dirt: 0.4, dirtColor: '#8a6a48' }, smooth: 42 }), part('wheel_wells', sh.liners.keep(sh.solid.scale(0.982, 0.982, 0.996)), { surf: { type: 'plastic', color: '#17181b', rough: 0.7, wear: 0, dirt: 0.15 } }),
    part('headlights', box(0.5, 0.04, 0.04, { round: 0.012 }).at(0, 0.29, 2.55), { swatch: 'glow_cyan', finish: 'glow' }), part('mouth', box(0.5, 0.07, 0.04).at(0, 0.3, 2.45).add(v.grille(0.44, 0.06, { bars: 2, up: 7, t: 0.006 }).at(0, 0.3, 2.5)), { surf: { type: 'plastic', color: '#131418', rough: 0.6, wear: 0 } }),
    part('splitter', k.extrude([[-0.95, 1.95], [-0.88, 2.3], [-0.5, 2.62], [-0.2, 2.92], [0, 3.16], [0.2, 2.92], [0.5, 2.62], [0.88, 2.3], [0.95, 1.95]], 0.025).at(0, 0.2, 0).add(v.both(box(0.07, 0.06, 1.7, { round: 0.015 }).at(0.8, 0.14, -0.04)), box(1.0, 0.03, 0.4).rot(10, 0, 0).at(0, 0.34, -2.2), ...[-0.35, -0.12, 0.12, 0.35].map((x) => box(0.016, 0.13, 0.36).at(x, 0.27, -2.22))), { surf: { type: 'plastic', color: '#1b1c20', rough: 0.6, wear: 0, dirt: 0.2 } }),
    part('canards', canard, { surf: { type: 'paint', color: TINT, tint: true, wear: 0.2 } }),
    o.roof === 'dome' && part('canopy_glass', dome, { swatch: 'white', finish: { metallic: 0, roughness: 0.03, transmission: 0.95, ior: 1.15, thickness: 0.01 }, smooth: 80 }), part('canopy_rim', rim, { surf: { type: 'metal', rough: 0.16 }, smooth: 70 }), part('seat', seat, { surf: { type: 'leather', color: '#8e1f1c' } }), part('dash', dash, { surf: { type: 'plastic', color: '#1c1d21', wear: 0 } }),
    part('turbine', core.add(cradle), { surf: { type: 'metal', rough: 0.24, color: '#c4c6c8', dirt: 0.4 }, smooth: 40 }), part('turbine_ribs', ribs, { surf: { type: 'iron', wear: 0.6 } }), part('turbine_ring', ring, { surf: { type: 'paint', color: TINT, tint: true, wear: 0.4 } }), part('turbine_pipes', pipes, { surf: { type: 'metal', color: '#c98a4b', rough: 0.3 } }), part('turbine_glow', hot, { swatch: 'orange', finish: 'ember' }),
    part('taillights', box(0.9, 0.07, 0.05, { round: 0.015 }).at(0, 0.5, -2.31), { swatch: 'red', finish: 'glow' }), part('side_vents', vent, { surf: { type: 'plastic', color: '#1d1e22', wear: 0 } }), part('mirrors', v.both(v.mirror().at(0.5, 0.74, 0.5)), { surf: { type: 'paint', color: TINT, tint: true } }),
    part('suspension', sus.arms, { surf: { type: 'metal', color: '#7c8085', rough: 0.35, dirt: 0.5 } }), part('coilovers', sus.coils, { surf: { type: 'paint', color: '#e2701f', wear: 0.2 } }),
    ...v.wheels([F, R], { rim: { surf: { type: 'metal', color: '#d2d5d8', rough: 0.22, dirt: 0.4 } } }),
    // livery (original): a dagger nose in red with a slanted back edge, one off-centre red stripe with a navy pin line, a navy number plate on each flank,
    // a red speed wedge on the left flank only, sponsor words where they read from outside the car
    draw('top', [{ poly: [[-1.2, 3.4], [1.2, 3.4], [1.2, 2.18], [-1.2, 2.5]], color: C.red }, { poly: [[-0.36, 2.3], [-0.22, 2.3], [-0.22, -2.3], [-0.36, -2.3]], color: C.red }, { poly: [[-0.17, 2.3], [-0.145, 2.3], [-0.145, -2.3], [-0.17, -2.3]], color: C.navy }, { line: [[-0.5, -0.98], [0.5, -0.98]], ...ink }], { on: ['body_shell'], wrap: true }),
    draw('top', [{ text: 'ZENKO', at: [0.04, 2.5], size: 0.11, color: '#f2f0ea', italic: true, turn: -90 }], { on: ['body_shell'], range: [0.2, 0.9] }),
    draw('side', [{ poly: [[0.28, 0.4], [0.9, 0.4], [0.98, 0.7], [0.36, 0.7]], color: C.navy }, { text: '7', at: [0.64, 0.55], size: 0.27, color: '#f2f0ea', italic: true }, { text: 'HALCYON', at: [-0.2, 0.33], size: 0.085, color: C.navy, italic: true }], { on: ['body_shell'], range: [0.7, 1.3] }),
    draw('left', [{ poly: [[0.15, 0.74], [0.15, 0.66], [-0.95, 0.46], [-0.95, 0.6]], color: C.red }], { on: ['body_shell'], range: [0.7, 1.3] }),
    draw('right', [{ poly: [[0.15, 0.4], [0.15, 0.36], [-0.95, 0.3], [-0.95, 0.34]], color: C.red }], { on: ['body_shell'], range: [0.7, 1.3] }),
    ...v.anchors({ seat: [0, 0.41, -0.22], front: [0, 0.5, 2.0], top: [0, 1.34, 0.08], rear: [0, 0.72, -2.22], exhaust: [0, 1.1, -2.07], lamp: [0.3, 0.3, 2.65] }),
  ];
};
