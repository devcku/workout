// Reading progress from Podio. Two apps on a Home Screen can't see each other's
// storage, so both leave a small summary at Podio's address, under a random
// link made in Podio (Daily reading, Link Sweat plan) and pasted in here once.
import { add, dowIdx, fromKey, key } from "./dates.js";

/** The link in its plain form, or null if it isn't one. */
export function parseLink(text) {
  try {
    const url = new URL(text.trim());
    const id = url.searchParams.get("id");
    const secure = url.protocol === "https:" || url.hostname === "localhost";
    if (!secure || url.pathname !== "/api/sync" || !/^[A-Za-z0-9_-]{22}$/.test(id)) return null;
    return `${url.origin}/api/sync?id=${id}`;
  } catch {
    return null;
  }
}

/** Dates and the plan only: nothing you wrote about yourself. */
export const sharedWorkout = ({ habit, week, ov, done, current }) => ({
  start: habit.start,
  time: habit.time,
  week,
  changes: ov,
  done: [...done].sort().slice(-60),
  current,
});

/** Leaves the workout summary and resolves to the reading one, or null. */
export async function exchange(link, workout) {
  const r = await fetch(`${link}&part=workout`, { method: "PUT", body: JSON.stringify(workout), cache: "no-store" });
  if (!r.ok) throw new Error(`Podio: ${r.status}`);
  return (await r.json()).reading;
}

/** How reading stands on day `dk`, from a summary that may be some days old. */
export function readingOn(reading, dk) {
  const at = (k) => reading.days?.[k] ?? { chapters: 0, practice: 0 };
  const day = at(dk);
  const yesterday = key(add(fromKey(dk), -1));
  const fresh = reading.today === dk;
  const monday = add(fromKey(dk), -dowIdx(fromKey(dk)));
  const week = Array.from({ length: 7 }, (_, i) => at(key(add(monday, i))));
  return {
    chapters: day.chapters,
    practice: day.practice,
    done: fresh && day.chapters > 0 && reading.left === 0,
    // A streak from an old summary holds only if it reached yesterday.
    current: day.chapters || at(yesterday).chapters ? reading.current : 0,
    level: reading.level,
    weekDays: week.filter((d) => d.chapters).length,
    weekPractised: week.filter((d) => d.practice === 2).length,
  };
}
