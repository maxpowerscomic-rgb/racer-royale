/* Far LOD of rr_palm: curved trunk and a star of four broad fronds, ~100 tris. */
export const meta = { name: 'rr_palm_far', budget: 220, origin: 'base', scaleClass: 'building' };
export default ({ sweep, part }) => {
  const H = 8.4;
  const lean = (t) => [0.9 * t * t, H * t, 0.15 * t];
  const path = []; for (let i = 0; i <= 4; i++) path.push(lean(i / 4));
  const top = lean(1);
  const fr = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pts = []; for (let k = 0; k <= 3; k++) { const t = k / 3; const r = 0.2 + 4 * t; pts.push([top[0] + Math.cos(a) * r, top[1] + 0.3 + 1.2 * t - 2.6 * t * t, top[2] + Math.sin(a) * r]); }
    fr.push(sweep(pts, { profile: [[0.15, -1], [0.02, 0], [0.15, 1], [-0.06, 0]], scale: (t) => { const w = Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.75; return [Math.max(0.15, w), w * 1.2]; } }));
  }
  return [
    part('trunk', sweep(path, { profile: 1, sides: 5, scale: (t) => 0.32 - 0.12 * t }), { swatch: 'wood', grad: [0.3, 0.9], smooth: 50 }),
    ...fr.map((f, i) => part(`frond_${i}`, f, { swatch: 'leaf', smooth: 40, under: 0.5 })),
  ];
};
