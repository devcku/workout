export const NAME = { A: "Workout A", B: "Workout B", W: "Brisk walk", R: "Rest" };
export const LONG_NAME = { A: "Workout A · Bodyweight", B: "Workout B · Weights", W: "Brisk walk", R: "Rest" };
export const CODES = ["A", "B", "W", "R"];
export const DEFAULT_WEEK = ["A", "W", "B", "R", "A", "B", "R"];
export const MAX_ROUNDS = 5;
export const SHORT_WALK = 10;
export const STREAK_MILES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

// r: rounds, a/b: [work, rest] seconds, br: round break, hard: harder move variants, walk: minutes
export const LV = [
  { n: "Foundation", at: 0, r: 2, a: [30, 30], b: [30, 30], br: 60, hard: 0, walk: 20 },
  { n: "Build", at: 6, r: 3, a: [30, 30], b: [35, 25], br: 60, hard: 0, walk: 25 },
  { n: "Lock in", at: 14, r: 3, a: [40, 20], b: [40, 20], br: 45, hard: 1, walk: 30 },
  { n: "Push", at: 24, r: 4, a: [40, 20], b: [45, 15], br: 45, hard: 1, walk: 30 },
  { n: "Athlete", at: 36, r: 4, a: [45, 15], b: [45, 15], br: 30, hard: 1, walk: 35 },
];

// f: figure (easy, hard), v: [name, cue] (easy, hard), reps per level (absent = timed), side = per side
const A = [
  { f: ["jacks"], v: [["Jumping jacks", "Land softly; arms all the way overhead."]] },
  { f: ["hk"], v: [["High knees", "Run in place, knees up toward hip height, pump your arms."]] },
  { f: ["mc", "mcf"], v: [["Mountain climbers", "Hands under shoulders, bring knees in at a steady pace."], ["Fast mountain climbers", "Hands under shoulders, drive knees to chest as fast as you can."]] },
  { f: ["squat", "sqjump"], v: [["Squats", "Sit back like into a chair, chest up, stand tall."], ["Squat jumps", "Sit back into a squat, then jump and land softly."]], reps: [12, 15, 12, 15, 20] },
  { f: ["skate", "skatef"], v: [["Skater steps", "Step wide side to side, swinging your arms across."], ["Skaters", "Hop side to side, landing on one foot, arms swinging."]] },
  { f: ["bstep", "burpee"], v: [["Step-back burpees", "Squat, step back to a plank, step in, stand up."], ["Burpees", "Squat, jump back to plank, jump in, jump up."]], reps: [6, 8, 6, 8, 10] },
];
const B = [
  { f: ["swing"], v: [["Two-hand swings", "Snap your hips forward to swing the weight to chest height. Arms just guide it."]], reps: [12, 15, 15, 20, 20] },
  { f: ["goblet", "gobpause"], v: [["Goblet squats", "Weight at your chest, squat until thighs are about level."], ["Goblet squat + pause", "Same squat, but hold 2 seconds at the bottom each rep."]], reps: [10, 12, 12, 15, 15] },
  { f: ["thruster"], v: [["Thrusters", "Squat with the weight at your chest, press it overhead as you stand."]], reps: [8, 10, 10, 12, 12] },
  { f: ["snatch"], v: [["Single-arm snatch", "Dumbbell from below the knee to overhead in one smooth move."]], reps: [5, 6, 6, 8, 8], side: 1 },
  { f: ["wood"], v: [["Woodchops", "Swing the weight diagonally from one hip to above the opposite shoulder."]], reps: [8, 10, 10, 12, 12], side: 1 },
  { f: ["wmarch", "wjog"], v: [["Weighted march", "Hold the weight at your chest and march in place, knees high."], ["Weighted jog", "Hold the weight at your chest and jog in place, knees high."]] },
];
export const WARM = [
  { n: "March in place", c: "Easy pace, swing your arms. Wake the body up.", t: 60, f: "march" },
  { n: "Arm circles", c: "Arms straight out, small circles getting bigger.", t: 30, f: "armc" },
  { n: "Hip circles", c: "Hands on hips, draw big slow circles. Switch direction halfway.", t: 30, f: "hipc" },
  { n: "Easy jumping jacks", c: "Half speed. Step them out if you prefer.", t: 45, f: "jacks" },
  { n: "Slow squats", c: "Sit back slowly, stand up tall. Warm up the knees.", t: 45, f: "squat" },
];
export const COOL = [
  { n: "Slow walk", c: "Walk around slowly and let your breathing settle.", t: 60, f: "walk" },
  { n: "Quad stretch", c: "Hold one foot behind you, knees together. Switch legs halfway.", t: 40, f: "quad" },
  { n: "Hamstring stretch", c: "One heel forward, hinge at the hips, back flat. Switch halfway.", t: 40, f: "ham" },
  { n: "Chest and shoulder stretch", c: "Arms wide and slightly back. Breathe deeply.", t: 40, f: "chest" },
];
export const WALK_CUE = "Walk fast enough that talking is a bit hard. Swing your arms. Outside, or laps around your space.";

export function levelMoves(w, lv) {
  const hard = LV[lv].hard;
  return (w === "A" ? A : B).map((m) => {
    const h = Math.min(hard, m.v.length - 1);
    return { n: m.v[h][0], c: m.v[h][1], f: m.f[Math.min(hard, m.f.length - 1)], reps: m.reps ? m.reps[lv] : 0, side: !!m.side };
  });
}

export const badge = (m, t) => (m.reps ? `${m.reps} reps${m.side ? " each side" : ""}` : `${t} sec`);

export function buildSteps(w, rounds, lv, walkMin) {
  const L = LV[lv];
  const out = [];
  const push = (sec, o) => out.push({ sec, ...o });
  if (w === "W") {
    push("Walk", { k: "walk", n: "Brisk walk", c: WALK_CUE, t: (walkMin ?? L.walk) * 60, f: "walk" });
  } else {
    WARM.forEach((x) => push("Warm-up", { k: "warm", ...x }));
    const ms = levelMoves(w, lv);
    const [wt, rt] = w === "A" ? L.a : L.b;
    for (let r = 1; r <= rounds; r++) {
      ms.forEach((m, j) => {
        const sec = `Round ${r} of ${rounds}`;
        const last = j === ms.length - 1;
        push(sec, { k: "work", n: m.n, c: m.c, f: m.f, t: m.reps ? 0 : wt, reps: m.reps, side: m.side });
        if (!(last && r === rounds)) {
          push(
            sec,
            last
              ? { k: "rest", n: "Round break", c: "Grab some water. The next round starts soon.", t: L.br, f: "rest" }
              : { k: "rest", n: "Rest", c: "Breathe. Shake out your arms and legs.", t: rt, f: "rest" }
          );
        }
      });
    }
  }
  COOL.forEach((x) => push("Cool-down", { k: "cool", ...x }));
  push("Finished", { k: "done", n: "Workout done!", c: "", f: "done", t: 0 });
  return out;
}

export const estMin = (steps) => Math.round(steps.reduce((a, s) => a + (s.reps ? (s.side ? 50 : 35) : s.t), 0) / 60);

export const minutesFor = (w, rounds, lv, walkMin) => estMin(buildSteps(w, w === "W" ? 1 : rounds, lv, walkMin));

export const firstFig = (p, lv) => (p === "W" ? "walk" : p === "R" || !p ? "rest" : levelMoves(p, lv)[0].f);
