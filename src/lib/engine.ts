import type { Config, Prize, Win } from './types';

/** Device-local calendar day, e.g. "2026-12-18". */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

/** Fraction (0..1) of today's opening hours that has passed. Handles closing after midnight. */
export function dayProgress(cfg: Config, now: Date = new Date()): number {
  const open = minutesOf(cfg.settings.openTime);
  let close = minutesOf(cfg.settings.closeTime);
  let cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  if (close <= open) close += 24 * 60; // e.g. 16:00 → 02:00
  if (cur < open && cur + 24 * 60 <= close) cur += 24 * 60; // after midnight, still open
  if (cur <= open) return 0;
  if (cur >= close) return 1;
  return (cur - open) / (close - open);
}

export interface PrizeStatus {
  prize: Prize;
  today: number;
  total: number;
  /** How many may have been won by now today (pacing + daily cap). null = no daily limit. */
  allowedNow: number | null;
  available: boolean;
  reason: '' | 'total' | 'daily' | 'paced' | 'off';
}

export function countWins(log: Win[], today = dayKey()) {
  const todayMap = new Map<string, number>();
  const totalMap = new Map<string, number>();
  for (const w of log) {
    totalMap.set(w.prizeId, (totalMap.get(w.prizeId) ?? 0) + 1);
    if (w.day === today) todayMap.set(w.prizeId, (todayMap.get(w.prizeId) ?? 0) + 1);
  }
  return { todayMap, totalMap };
}

export function prizeStatuses(cfg: Config, log: Win[], now: Date = new Date()): PrizeStatus[] {
  const { todayMap, totalMap } = countWins(log, dayKey(now));
  const progress = dayProgress(cfg, now);
  return cfg.prizes.map((prize) => {
    const today = todayMap.get(prize.id) ?? 0;
    const total = totalMap.get(prize.id) ?? 0;
    let allowedNow: number | null = null;
    if (prize.dailyCap != null) {
      allowedNow = prize.dailyCap;
      if (cfg.settings.pacing && progress < 1) {
        // Release evenly across opening hours: 1 at opening, the last one at the final slot.
        allowedNow = Math.min(prize.dailyCap, Math.floor(prize.dailyCap * progress) + 1);
      }
    }
    let reason: PrizeStatus['reason'] = '';
    if (!(prize.odds > 0)) reason = 'off';
    else if (prize.totalCap != null && total >= prize.totalCap) reason = 'total';
    else if (prize.dailyCap != null && today >= prize.dailyCap) reason = 'daily';
    else if (allowedNow != null && today >= allowedNow) reason = 'paced';
    return { prize, today, total, allowedNow, available: reason === '', reason };
  });
}

const isUnlimited = (p: Prize) => p.dailyCap == null && p.totalCap == null;

/**
 * Pick the winning prize. Every spin wins:
 * 1. Weighted pick among prizes that are on the wheel and still available.
 * 2. If none, any unlimited prize on the wheel.
 * 3. If still none, any prize on the wheel.
 */
export function pickPrize(cfg: Config, log: Win[], rand: () => number = Math.random, now = new Date()): Prize | null {
  const onWheel = new Set(cfg.slices.map((s) => s.prizeId));
  const statuses = prizeStatuses(cfg, log, now).filter((s) => onWheel.has(s.prize.id));
  if (statuses.length === 0) return null;

  const pool = statuses.filter((s) => s.available);
  const totalOdds = pool.reduce((a, s) => a + s.prize.odds, 0);
  if (totalOdds > 0) {
    let r = rand() * totalOdds;
    for (const s of pool) {
      r -= s.prize.odds;
      if (r < 0) return s.prize;
    }
    return pool[pool.length - 1].prize;
  }
  const unlimited = statuses.filter((s) => isUnlimited(s.prize));
  const fallback = unlimited.length ? unlimited : statuses;
  return fallback[Math.floor(rand() * fallback.length)].prize;
}

/** Pick one of the wheel slices that shows this prize. */
export function pickSliceIndex(cfg: Config, prizeId: string, rand: () => number = Math.random): number {
  const idx = cfg.slices.map((s, i) => (s.prizeId === prizeId ? i : -1)).filter((i) => i >= 0);
  return idx[Math.floor(rand() * idx.length)] ?? 0;
}
