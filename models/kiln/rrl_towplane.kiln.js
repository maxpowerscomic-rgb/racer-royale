/*
RRL TOWPLANE — a stubby high-wing light plane that tows sponsor banners over RacerRoyale's courses.
Smooth glossy toy style (not toon). Faces +Z, +Y up, metres, stands on its wheels at y = 0. About 7 m long, 10 m span.

SUCCESS CHECKLIST
1. Side view: a plump rounded fuselage (toy proportions, fat nose), a high straight wing on short struts, a tail
   with fin and tailplane, fixed tricycle-free taildragger wheels in spats, a propeller on the nose.
2. Gloss yellow-cream body with a red cowl, red wing tips and fin, a dark glass cabin.
3. Propeller is its own part with a spin joint about Z.
4. Anchor tow_hook at the very tail (the banner rope attaches there).
5. Under 3,500 triangles, no ERROR lines, no shared surfaces.
*/
export const meta = { name: 'rrl_towplane', budget: 3500, origin: 'base', scaleClass: 'vehicle' };

export const states = {
  off: { spin: { propeller: 0 } },
  flying: { spin: { propeller: 30 } },
};

export default ({ box, cyl, sphere, lathe, slab, blob, union, part, anchor }) => {
  const G = { finish: 'glossy', grad: 'flat', smooth: 60 };
  const out = [];
  const FY = 1.35;
  // Fuselage: one soft mass, fat at the nose and cabin, tapering to the tail.
  out.push(part('fuselage', blob([
    { egg: [0, FY, 1.2, 0.75, 0.8, 1.6] },
    { pill: [[0, FY + 0.05, 0.2], [0, FY + 0.35, -3.9], 0.72, 0.2] },
  ], { smooth: 0.4, tris: 1100 }), { swatch: 'cream', ...G }));
  out.push(part('cowl', lathe([[0, 0], [0.62, 0.05], [0.7, 0.45], [0.66, 0.85], [0.5, 0.86]], { seg: 16 }).rot(90, 0, 0).at(0, FY - 0.02, 2.05), { swatch: 'red', ...G }));
  out.push(part('spinner', lathe([[0.22, 0], [0.18, 0.18], [0, 0.36]], { seg: 12 }).rot(90, 0, 0).at(0, FY - 0.02, 2.93), { swatch: 'white', ...G }));
  out.push(part('cabin', sphere(0.66, { seg: 16 }).scale(0.92, 0.7, 1.25).at(0, FY + 0.5, 0.55), { swatch: 'navy', finish: 'glass', grad: 'flat' }));
  // High wing on the cabin roof, with struts.
  const wing = box(10.0, 0.2, 1.45, { round: 0.09 }).at(0, FY + 0.92, 0.35);
  out.push(part('wing', wing, { swatch: 'cream', ...G, smooth: 40 }));
  out.push(part('wing_tips', union(box(0.9, 0.24, 1.5, { round: 0.1 }).at(4.75, FY + 0.9, 0.35), box(0.9, 0.24, 1.5, { round: 0.1 }).at(-4.75, FY + 0.9, 0.35)), { swatch: 'red', ...G, smooth: 40 }));
  out.push(part('struts', union(
    cyl(0.05, 2.1, { seg: 6 }).rot(0, 0, 62).at(0.55, FY - 0.35, 0.4),
    cyl(0.05, 2.1, { seg: 6 }).rot(0, 0, -62).at(-0.55, FY - 0.35, 0.4),
  ), { swatch: 'iron_dark', grad: 'flat', finish: 'satin' }));
  // Tail.
  out.push(part('fin', slab([[0.2, 0], [-0.75, 0], [-0.95, 1.15], [-0.45, 1.2]], 0.12, { bevel: 0.04 }).rot(0, -90, 0).at(0, FY + 0.38, -3.35), { swatch: 'red', ...G, smooth: 30 }));
  out.push(part('tailplane', box(2.6, 0.1, 0.7, { round: 0.04 }).at(0, FY + 0.32, -3.75), { swatch: 'cream', ...G, smooth: 30 }));
  // Main wheels in spats, and a tail wheel.
  const gear = (sx) => union(
    cyl(0.045, 1.0, { seg: 6 }).rot(0, 0, sx * 35).at(sx * 0.32, 0.38, 1.0),
    sphere(0.3, { seg: 10 }).scale(0.45, 0.85, 1.4).at(sx * 0.78, 0.33, 1.0),
  );
  out.push(part('gear', union(gear(1), gear(-1)), { swatch: 'red', ...G }));
  // Propeller.
  out.push(part('propeller', union(
    box(0.16, 1.9, 0.05, { round: 0.02 }).at(0, -0.95 + FY - 0.02, 3.06),
  ), { swatch: 'iron_dark', grad: 'flat', finish: 'satin', joint: { type: 'spin', pivot: [0, FY - 0.02, 3.06], axis: [0, 0, 1] } }));

  out.push(anchor('tow_hook', [0, FY + 0.3, -4.1]));
  out.push(anchor('propeller_hub', [0, FY - 0.02, 3.06]));
  return out;
};
