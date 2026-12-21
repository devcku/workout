import { useEffect, useState, useCallback } from "react";
import { CODES, DEFAULT_WEEK } from "./plan";
import { DAY_KEY, dowIdx, fromKey } from "./dates";

const read = (k, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
};

export const DEFAULT_HABIT = {
  time: "06:00",
  cue: "I wake up and drink a glass of water",
  place: "my living room",
  identity: "never misses a workout",
};
// The original single-file app started everyone on this date.
const LEGACY_START = "2026-12-21";

const okWeek = (a) => Array.isArray(a) && a.length === 7 && a.every((c) => CODES.includes(c));
const clean = (s, max = 80) => (typeof s === "string" ? s.trim().slice(0, max) : "");

function loadDone() {
  const a = read("hsp-done", []);
  return new Set(Array.isArray(a) ? a.filter((k) => typeof k === "string" && DAY_KEY.test(k)) : []);
}
function loadPlan() {
  const q = read("hsp-plan", null);
  let week = DEFAULT_WEEK;
  const ov = {};
  if (q && typeof q === "object") {
    if (okWeek(q.w)) week = q.w;
    if (q.o && typeof q.o === "object") for (const k in q.o) if (DAY_KEY.test(k) && CODES.includes(q.o[k])) ov[k] = q.o[k];
  }
  return { week, ov };
}
export function sanitizeHabit(h) {
  if (!h || typeof h !== "object" || !DAY_KEY.test(h.start)) return null;
  return {
    start: h.start,
    time: /^\d\d:\d\d$/.test(h.time) ? h.time : DEFAULT_HABIT.time,
    cue: clean(h.cue) || DEFAULT_HABIT.cue,
    place: clean(h.place) || DEFAULT_HABIT.place,
    identity: clean(h.identity) || DEFAULT_HABIT.identity,
  };
}
function loadHabit(hasHistory) {
  const h = sanitizeHabit(read("hsp-habit", null));
  if (h) return h;
  // Someone who used the original app keeps their history and skips setup.
  return hasHistory ? { ...DEFAULT_HABIT, start: LEGACY_START } : null;
}

export function useStore() {
  const [done, setDone] = useState(loadDone);
  const [plan, setPlan] = useState(loadPlan);
  const [habit, setHabit] = useState(() => loadHabit(loadDone().size > 0));

  useEffect(() => write("hsp-done", [...done]), [done]);
  useEffect(() => write("hsp-plan", { w: plan.week, o: plan.ov }), [plan]);
  useEffect(() => { if (habit) write("hsp-habit", habit); }, [habit]);

  /** Set a day's workout. `repeat` makes it the plan for that weekday every week. */
  const setDay = useCallback((k, w, repeat) => {
    setPlan(({ week, ov }) => {
      const i = dowIdx(fromKey(k));
      const o = { ...ov };
      delete o[k];
      if (repeat) {
        const wk = week.slice();
        wk[i] = w;
        return { week: wk, ov: o };
      }
      if (w !== week[i]) o[k] = w;
      return { week, ov: o };
    });
  }, []);

  return { done, setDone, week: plan.week, ov: plan.ov, setDay, habit, setHabit };
}

export const readTab = () => read("hsp-tab", "today");
export const writeTab = (t) => write("hsp-tab", t);
