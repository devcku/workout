import { LV, STREAK_MILES } from "./plan";
import { add, day0, dowIdx, fromKey, key, timeLabel } from "./dates";

export function makePlan(week, ov, startKey) {
  const start = fromKey(startKey);
  return (d) => (day0(d) < start ? null : ov[key(d)] || week[dowIdx(d)]);
}

export const isActive = (p) => !!p && p !== "R";

export function computeStats(planFor, done, startKey, t) {
  const start = fromKey(startKey);
  const active = (d) => isActive(planFor(d));

  // Session streak: rest days are skipped, today doesn't break it until it's over.
  let best = 0, run = 0, total = 0;
  for (let d = start; d <= t; d = add(d, 1)) {
    if (!active(d)) continue;
    if (done.has(key(d))) { run++; total++; best = Math.max(best, run); }
    else if (+d !== +t) run = 0;
  }

  let lv = 0;
  LV.forEach((l, i) => { if (total >= l.at) lv = i; });

  // This week: done vs planned (the target is whatever the calendar says).
  const ref = t < start ? start : t;
  const mon = add(ref, -dowIdx(ref));
  let wk = 0, wkPlan = 0;
  for (let i = 0; i < 7; i++) {
    const d = add(mon, i);
    if (active(d)) { wkPlan++; if (done.has(key(d))) wk++; }
  }

  // The last two planned sessions before today: were they missed?
  const miss = [];
  for (let d = add(t, -1), n = 0; d >= start && n < 2; d = add(d, -1)) {
    if (!active(d)) continue;
    n++;
    miss.push(!done.has(key(d)));
  }

  // Habit strength: share of planned sessions done over the last 4 weeks.
  // Forgiving where a streak is brutal: one miss barely moves it.
  let sp = 0, sd = 0;
  for (let i = 0; i < 28; i++) {
    const d = add(t, -i);
    if (d < start) break;
    if (!active(d)) continue;
    const ok = done.has(key(d));
    if (i === 0 && !ok) continue;
    sp++;
    if (ok) sd++;
  }
  const strength = sp ? Math.round((100 * sd) / sp) : null;

  // Next planned session not yet done (bounded, so an all-rest plan can't hang).
  let next = null;
  for (let i = 0, d = ref; i < 70; i++, d = add(d, 1)) {
    if (active(d) && !done.has(key(d))) { next = d; break; }
  }

  const nextMile = STREAK_MILES.find((m) => m > run) ?? null;
  return { cur: run, best, total, lv, wk, wkPlan, miss, strength, next, nextMile };
}

export const intention = (h) => `At ${timeLabel(h.time)}, after ${h.cue}, I work out in ${h.place}.`;
export const identityLine = (h) => `I'm someone who ${h.identity}.`;
