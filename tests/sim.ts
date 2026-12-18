import { pickPrize, dayKey } from '../src/lib/engine.ts';
import { DEFAULT_CONFIG } from '../src/lib/defaults.ts';
const cfg = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
const log: any[] = [];
for (let d = 0; d < 7; d++) {
  const firstHalf: Record<string, number> = {};
  for (let i = 0; i < 300; i++) {
    const t = new Date(2027, 0, 10 + d, 10, 0, 0); t.setMinutes(Math.floor(i * 720 / 300));
    const p = pickPrize(cfg, log, Math.random, t)!;
    log.push({ ts: +t, day: dayKey(t), prizeId: p.id, nameEn: p.nameEn });
    if (t.getHours() < 13) firstHalf[p.id] = (firstHalf[p.id] ?? 0) + 1;
  }
  const c: Record<string, number> = {};
  log.filter(w => w.day === dayKey(new Date(2027,0,10+d))).forEach(w => c[w.prizeId] = (c[w.prizeId] ?? 0) + 1);
  console.log('day', d + 1, JSON.stringify(c), 'by 13:00 ->', firstHalf.manicure ?? 0, 'manicures');
}
const tot: Record<string, number> = {}; log.forEach(w => tot[w.prizeId] = (tot[w.prizeId] ?? 0) + 1);
console.log('total', JSON.stringify(tot));
// edge: everything removed except capped prize that is exhausted -> still wins something
const c2 = { ...cfg, slices: [{ id: 'a', prizeId: 'manicure' }] };
console.log('exhausted-only wheel ->', pickPrize(c2, log, Math.random, new Date(2027,0,20,12))?.id);
