// Stick-figure poses and a single shared animation loop.
// joints: head, neck, pelvis, L elbow, L hand, R elbow, R hand, L knee, L foot, R knee, R foot
const pp = (s) => s.trim().split(/\s+/).map((q) => q.split(",").map(Number));
const MI = [0, 1, 2, 5, 6, 3, 4, 9, 10, 7, 8];
const mir = (p) => MI.map((j) => [100 - p[j][0], p[j][1]]);
const up = (p, dy) => p.map(([x, y]) => [x, y - dy]);

const S = {
  fs: pp("50,18 50,28 50,55 44,41 42,53 56,41 58,53 47,73 46,92 53,73 54,92"),
  jack: pp("50,15 50,25 50,52 38,16 33,5 62,16 67,5 41,71 34,90 59,71 66,90"),
  hkA: pp("51,17 51,27 50,54 45,39 41,50 57,36 63,28 60,56 57,72 51,73 50,92"),
  hkB: pp("51,17 51,27 50,54 57,36 63,28 45,39 41,50 51,73 50,92 60,56 57,72"),
  mcA: pp("76,55 68,60 42,66 68,76 68,91 68,76 68,91 56,80 46,90 28,78 16,90"),
  mcB: pp("76,55 68,60 42,66 68,76 68,91 68,76 68,91 28,78 16,90 56,80 46,90"),
  ss: pp("50,18 50,28 50,55 50,41 51,54 50,41 51,54 51,73 50,92 51,73 50,92"),
  sqd: pp("58,36 54,45 40,70 63,50 75,49 63,50 75,49 57,74 50,92 57,74 50,92"),
  sqj: pp("50,12 50,22 50,49 52,9 53,-2 52,9 53,-2 51,67 52,85 51,67 52,85"),
  // Skater: landed on the right foot, knee soft, left foot crossed behind and lifted, arms swung across.
  skA: pp("62,23 60,33 57,60 50,41 42,50 51,44 44,54 58,77 69,85 62,76 64,92"),
  // Mid-step: pushing off the planted right foot, left foot reaching out to the left.
  skR: pp("50,20 50,30 50,57 45,42 47,54 55,42 53,54 41,72 33,88 58,74 64,92"),
  bsq: pp("70,56 62,63 44,76 64,77 65,91 64,77 65,91 58,67 54,91 58,67 54,91"),
  plank: pp("76,57 68,62 42,68 68,77 68,91 68,77 68,91 28,77 16,90 28,77 16,90"),
  swD: pp("68,34 62,41 44,57 58,55 52,69 58,55 52,69 52,74 50,92 52,74 50,92"),
  swU: pp("50,18 50,28 50,55 60,37 72,33 60,37 72,33 51,73 50,92 51,73 50,92"),
  gbU: pp("50,18 50,28 50,55 56,38 56,31 56,38 56,31 51,73 50,92 51,73 50,92"),
  gbD: pp("58,36 54,45 40,70 60,52 59,45 60,52 59,45 57,74 50,92 57,74 50,92"),
  thU: pp("50,18 50,28 50,55 51,15 51,3 51,15 51,3 51,73 50,92 51,73 50,92"),
  snD: pp("66,40 60,47 42,62 56,58 54,70 61,62 62,78 52,76 50,92 52,76 50,92"),
  snM: pp("52,19 52,29 49,56 50,42 51,54 62,30 56,24 51,73 50,92 51,73 50,92"),
  snU: pp("50,18 50,28 50,55 50,41 51,54 51,15 52,3 51,73 50,92 51,73 50,92"),
  wdL: pp("46,26 48,34 50,60 41,46 35,60 45,48 37,60 45,76 42,92 56,76 58,92"),
  wdH: pp("52,17 51,27 50,55 60,20 68,9 58,22 67,10 47,73 46,92 53,73 54,92"),
  wmA: pp("51,17 51,27 50,54 56,38 56,31 56,38 56,31 58,60 56,76 51,73 50,92"),
  wmB: pp("51,17 51,27 50,54 56,38 56,31 56,38 56,31 51,73 50,92 58,60 56,76"),
  mA: pp("51,17 51,27 50,54 46,40 43,51 56,38 60,30 57,61 55,77 51,73 50,92"),
  mB: pp("51,17 51,27 50,54 56,38 60,30 46,40 43,51 51,73 50,92 57,61 55,77"),
  wkA: pp("51,18 51,28 50,55 46,41 43,53 55,41 58,53 55,73 59,92 46,73 41,92"),
  wkB: pp("51,18 51,28 50,55 55,41 58,53 46,41 43,53 46,73 41,92 55,73 59,92"),
  quad: pp("50,18 50,28 50,55 60,37 71,35 46,44 42,60 50,73 50,92 52,73 41,64"),
  quad2: pp("50,18 50,28 50,55 60,35 71,32 46,44 42,60 50,73 50,92 52,73 41,64"),
  hmA: pp("68,36 62,42 46,57 60,54 62,66 60,54 62,66 45,74 44,92 58,73 70,90"),
  hmB: pp("72,40 65,46 45,58 63,58 65,70 63,58 65,70 45,74 44,92 58,73 70,90"),
  chA: pp("50,18 50,28 50,55 37,32 24,36 63,32 76,36 47,73 46,92 53,73 54,92"),
  chB: pp("50,17 50,27 50,55 37,29 24,30 63,29 76,30 47,73 46,92 53,73 54,92"),
  rsA: pp("50,18 50,28 50,55 41,42 45,54 59,42 55,54 47,73 46,92 53,73 54,92"),
  rsB: pp("50,17 50,27 50,55 41,41 45,54 59,41 55,54 47,73 46,92 53,73 54,92"),
  dnA: pp("50,18 50,28 50,55 40,18 34,8 60,18 66,8 47,73 46,92 53,73 54,92"),
  dnB: pp("50,14 50,24 50,51 40,14 34,4 60,14 66,4 47,69 46,88 53,69 54,88"),
};
const circ = (fn, n) => Array.from({ length: n }, (_, i) => fn((i * 2 * Math.PI) / n));
const armc = circ((a) => {
  const p = S.fs.map((q) => q.slice());
  const dx = 4 * Math.cos(a), dy = 4 * Math.sin(a);
  p[3] = [37, 28 + dy / 2]; p[4] = [25 + dx, 28 + dy]; p[5] = [63, 28 - dy / 2]; p[6] = [75 - dx, 28 + dy];
  return p;
}, 8);
const hipc = circ((a) => {
  const dx = 4 * Math.cos(a), dy = 2 * Math.sin(a);
  return pp(`50,18 50,28 ${50 + dx},${55 + dy} 40,42 ${45 + dx * 0.8},${54 + dy} 60,42 ${55 + dx * 0.8},${54 + dy} ${47 + dx / 2},${73 + dy / 2} 46,92 ${53 + dx / 2},${73 + dy / 2} 54,92`);
}, 8);

// v: "s" side view (far limbs faded) | "f" front view; d: ms per pose; k: still pose; w: weight in hands
export const FIG = {
  jacks: { v: "f", p: [S.fs, S.jack], d: 420 },
  hk: { v: "s", p: [S.hkA, S.hkB], d: 300 },
  march: { v: "s", p: [S.mA, S.mB], d: 520 },
  mc: { v: "s", p: [S.mcA, S.mcB], d: 380, k: 0 },
  mcf: { v: "s", p: [S.mcA, S.mcB], d: 220, k: 0 },
  squat: { v: "s", p: [S.ss, S.sqd], d: 850 },
  sqjump: { v: "s", p: [S.ss, S.sqd, S.sqj], d: 520 },
  // land right → reach left → land left → reach right: the planted foot stays put and the other one travels lifted.
  skate: { v: "f", p: [S.skA, S.skR, mir(S.skA), mir(S.skR)], d: 340, k: 0 },
  skatef: { v: "f", p: [S.skA, up(S.skR, 7), mir(S.skA), mir(up(S.skR, 7))], d: 240, k: 0 },
  bstep: { v: "s", p: [S.ss, S.bsq, S.plank, S.plank, S.bsq, S.ss], d: 520, k: 2 },
  burpee: { v: "s", p: [S.ss, S.bsq, S.plank, S.bsq, S.sqj], d: 420, k: 2 },
  swing: { v: "s", p: [S.swD, S.swU], d: 650, w: "h" },
  goblet: { v: "s", p: [S.gbU, S.gbD], d: 900, w: "h" },
  gobpause: { v: "s", p: [S.gbU, S.gbD, S.gbD], d: 800, w: "h" },
  thruster: { v: "s", p: [S.gbD, S.thU, S.gbU], d: 650, w: "h" },
  snatch: { v: "s", p: [S.snD, S.snM, S.snU, S.ss], d: 520, w: "r", k: 2 },
  wood: { v: "f", p: [S.wdL, S.wdH], d: 700, w: "m", k: 0 },
  wmarch: { v: "s", p: [S.wmA, S.wmB], d: 520, w: "h" },
  wjog: { v: "s", p: [up(S.wmA, 2), S.wmB], d: 300, w: "h" },
  walk: { v: "s", p: [S.wkA, S.wkB], d: 520 },
  armc: { v: "f", p: armc, d: 120, k: 0 },
  hipc: { v: "f", p: hipc, d: 220, k: 0 },
  quad: { v: "s", p: [S.quad, S.quad2], d: 1600, k: 0 },
  ham: { v: "s", p: [S.hmA, S.hmB], d: 1600 },
  chest: { v: "f", p: [S.chA, S.chB], d: 1600, k: 0 },
  rest: { v: "f", p: [S.rsA, S.rsB], d: 1400, k: 0 },
  done: { v: "f", p: [S.dnA, S.dnB], d: 380, k: 0 },
};

export const RM = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const pts = (...a) => a.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");

function pose(o, p) {
  const [h, n, pe, le, lh, re, rh, lk, lf, rk, rf] = p;
  const e = o.el;
  e.fl.setAttribute("points", pts(pe, lk, lf));
  e.fa.setAttribute("points", pts(n, le, lh));
  e.t.setAttribute("points", pts(n, pe));
  e.hd.setAttribute("cx", h[0]);
  e.hd.setAttribute("cy", h[1]);
  e.nl.setAttribute("points", pts(pe, rk, rf));
  e.na.setAttribute("points", pts(n, re, rh));
  if (e.wt) {
    const w = FIG[o.key].w;
    const q = w === "r" ? rh : w === "m" ? [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2] : [(lh[0] + rh[0]) / 2 + 1, (lh[1] + rh[1]) / 2 + 1];
    e.wt.setAttribute("cx", q[0]);
    e.wt.setAttribute("cy", q[1]);
  }
}

// One rAF loop for every figure on screen. It stops itself when nothing is registered,
// skips figures scrolled out of view, and skips the page behind the workout player.
const reg = new Set();
let raf = 0;
function frame(t) {
  if (!reg.size) { raf = 0; return; }
  const playing = document.body.classList.contains("playing");
  for (const o of reg) {
    if (!o.vis || (playing && !o.inPlayer)) continue;
    const F = FIG[o.key], n = F.p.length, s = t / F.d, i = Math.floor(s) % n;
    const f = 0.5 - 0.5 * Math.cos(Math.PI * (s % 1));
    const a = F.p[i], b = F.p[(i + 1) % n];
    pose(o, a.map((q, j) => [q[0] + (b[j][0] - q[0]) * f, q[1] + (b[j][1] - q[1]) * f]));
  }
  raf = requestAnimationFrame(frame);
}
export function register(o) {
  reg.add(o);
  const F = FIG[o.key];
  pose(o, F.p[F.k ?? 1]);
  if (!RM && !raf) raf = requestAnimationFrame(frame);
}
export function unregister(o) {
  reg.delete(o);
}
