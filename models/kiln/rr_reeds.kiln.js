/*
RacerRoyale swamp reeds: a clump of 22 tapering blades leaning outwards, about 2 x 1.9 x 2 m, with four
brown cattail heads on stalks. One material, <= 400 tris.
*/
export const meta = { name: 'rr_reeds', budget: 600, origin: 'base', scaleClass: 'prop' };
export default ({ sweep, capsule, part }) => {
  const blades = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996;
    const r0 = 0.12 + 0.35 * ((i * 37) % 10) / 10;
    const h = 1.1 + 0.7 * ((i * 53) % 10) / 10;
    const out = 0.35 + 0.4 * ((i * 71) % 10) / 10;
    const x = Math.cos(a), z = Math.sin(a);
    blades.push(sweep([[x * r0, 0, z * r0], [x * (r0 + out * 0.4), h * 0.6, z * (r0 + out * 0.4)], [x * (r0 + out), h, z * (r0 + out)]], { profile: [[0.06, 0], [0, 0.012], [-0.06, 0]], scale: (t) => 1 - 0.85 * t }));
  }
  const heads = [];
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + 0.4, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3, h = 1.5 + 0.12 * i;
    heads.push(part(`stalk_${i}`, sweep([[x * 0.5, 0, z * 0.5], [x, h, z]], { profile: 1, sides: 4, scale: 0.02 }), { swatch: 'moss', smooth: 40 }));
    heads.push(part(`cattail_${i}`, sweep([[x, h - 0.1, z], [x, h + 0.1, z], [x, h + 0.3, z]], { profile: 1, sides: 5, scale: (t) => (t < 0.9 ? 0.065 : 0.02) }), { swatch: 'wood', smooth: 60 }));
  }
  return [...blades.map((b, i) => part(`blade_${i}`, b, { swatch: 'moss', grad: [0.2, 1], smooth: 40, under: 0.5 })), ...heads];
};
