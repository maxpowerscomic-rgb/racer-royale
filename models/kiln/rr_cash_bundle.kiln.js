/*
Cash bundle for RacerRoyale (F-288): a chunky stack of green banknotes, crossed by two gold
straps with a big gold coin seal on top, sized so a car drives through it (1.4 m wide).
Hangs from a balloon or a cargo chute, then lies on the ground until the first car takes it.
Origin at the base (`origin: 'base'`), top centre is where a cord or chute ring attaches. Faces +Z.

SUCCESS CHECKLIST
1. Reads as money from far away: bright green slab of stacked notes with paper edges.
2. Two gold straps crossing over the top and a gold coin seal in the centre.
3. Under 1000 triangles, no ERROR lines.
*/
export const meta = { name: 'rr_cash_bundle', budget: 1000, origin: 'base', scaleClass: 'prop' };

export default ({ box, cyl, part }) => {
  const notes = box(1.4, 0.7, 0.9, { round: 0.08 }).at(0, 0.012, 0);
  const edges = box(1.44, 0.08, 0.94, { round: 0.03 }).at(0, 0.2, 0).add(box(1.44, 0.08, 0.94, { round: 0.03 }).at(0, 0.45, 0));
  const strapA = box(0.18, 0.74, 0.96, { round: 0.03 }).at(-0.35, 0, 0).add(box(0.18, 0.74, 0.96, { round: 0.03 }).at(0.35, 0, 0));
  const strapB = box(1.46, 0.74, 0.16, { round: 0.03 });
  const seal = cyl(0.3, 0.1, { seg: 14, round: 0.03 }).at(0, 0.7, 0);
  return [
    part('notes', notes, { swatch: 'green', smooth: 30, finish: 'satin' }),
    part('edges', edges, { swatch: 'cream', grad: 'flat', smooth: 30 }),
    part('straps', strapA.add(strapB), { swatch: 'gold', smooth: 40, finish: 'metal' }),
    part('seal', seal, { swatch: 'gold', smooth: 40, finish: 'metal' }),
  ];
};
