import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLink, readingOn, sharedWorkout } from "./podio.js";

const ID = "abcdefghijklmnopqrstuv";

test("accepts only a Podio link", () => {
  assert.equal(parseLink(` https://p.test/api/sync?id=${ID}&x=1 `), `https://p.test/api/sync?id=${ID}`);
  for (const bad of ["", "hello", `http://p.test/api/sync?id=${ID}`, `https://p.test/other?id=${ID}`, "https://p.test/api/sync?id=short", "https://p.test/api/sync"]) assert.equal(parseLink(bad), null, bad);
});

test("shares dates and the plan, not what was written", () => {
  const w = sharedWorkout({ habit: { start: "2026-12-21", time: "08:00", place: "home", cue: "x", identity: "y" }, week: ["A"], ov: {}, done: new Set(["2026-12-24", "2026-12-22"]), current: 2 });
  assert.deepEqual(w, { start: "2026-12-21", time: "08:00", week: ["A"], changes: {}, done: ["2026-12-22", "2026-12-24"], current: 2 });
});

test("reads today from a fresh summary and doubts an old one", () => {
  const reading = { today: "2026-12-25", left: 0, current: 4, level: 1, days: { "2026-12-25": { chapters: 3, practice: 2 }, "2026-12-24": { chapters: 3, practice: 0 } } };
  const now = readingOn(reading, "2026-12-25");
  assert.deepEqual([now.done, now.current, now.weekDays, now.weekPractised], [true, 4, 2, 1]);
  const next = readingOn(reading, "2026-12-26");
  assert.deepEqual([next.done, next.chapters, next.current], [false, 0, 4]);
  assert.equal(readingOn(reading, "2026-12-27").current, 0);
  assert.equal(readingOn({}, "2026-12-27").done, false);
});
