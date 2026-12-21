import { useCallback, useEffect, useRef, useState } from "react";
import Figure from "./Figure";
import { beep, buzz, useWakeLock } from "../lib/sound";

const RC = 2 * Math.PI * 94;
const TAG = { warm: "Warm-up", cool: "Cool-down", rest: "Rest", walk: "Walk", done: "Finished" };
const fmt = (s) => {
  s = Math.max(0, Math.ceil(s));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

/** Full-screen, story-style workout player. Timed steps count down; rep steps wait for "Done". */
export default function Player({ steps, w, short, canLog, logged, onLog, onClose }) {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(0);
  const [paused, setPaused] = useState(false);
  const [left, setLeft] = useState(steps[0].t);
  const [armed, setArmed] = useState(false);
  const idxRef = useRef(0), leftRef = useRef(steps[0].t), swipe = useRef(null), playRef = useRef(null);
  const s = steps[idx];
  const isDone = s.k === "done", timed = !s.reps && !isDone;
  useWakeLock(true);

  const go = useCallback((d, auto) => {
    const j = idxRef.current + d;
    if (j < 0 || j >= steps.length) return;
    const n = steps[j];
    if (n.k === "done") { beep(880, 0.6); buzz([80, 60, 80]); }
    else if (auto) { beep(n.k === "work" ? 990 : 520, 0.35); buzz(n.k === "work" ? [120] : [60]); }
    idxRef.current = j;
    leftRef.current = n.t;
    setLeft(n.t);
    setDir(d);
    setIdx(j);
  }, [steps]);

  // Countdown based on the wall clock, so it never drifts.
  useEffect(() => {
    if (!timed || paused) return;
    const end = Date.now() + leftRef.current * 1000;
    let last = -1;
    const id = setInterval(() => {
      const l = Math.max(0, (end - Date.now()) / 1000);
      const sec = Math.ceil(l);
      if (sec !== last) { last = sec; if (sec > 0 && sec <= 3) beep(660, 0.12); }
      leftRef.current = l;
      setLeft(l);
      if (l <= 0) { clearInterval(id); go(1, true); }
    }, 200);
    return () => clearInterval(id);
  }, [idx, paused, timed, go]);

  const togglePause = useCallback(() => { if (timed) setPaused((p) => !p); }, [timed]);

  const tryClose = useCallback(() => {
    if (armed || isDone) onClose();
    else setArmed(true);
  }, [armed, isDone, onClose]);

  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 2500);
    return () => clearTimeout(id);
  }, [armed]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); if (!isDone) go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === " " && !e.target.closest?.("button")) { e.preventDefault(); s.reps ? go(1) : togglePause(); }
      else if (e.key === "Escape") tryClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go, isDone, s, togglePause, tryClose]);

  useEffect(() => { playRef.current?.focus({ preventScroll: true }); }, []);

  const section = steps.map((x, i) => [x, i]).filter(([x]) => x.sec === s.sec);
  const frac = timed && s.t ? 1 - left / s.t : 0;
  const nextMove = steps.slice(idx + 1).find((x) => x.k !== "rest" && x.k !== "done");
  const nr = steps[idx + 1];
  const nextTxt = isDone ? "" : nr && nr.k === "rest" && nextMove ? `Then: ${nr.n.toLowerCase()} ${nr.t} sec, then ${nextMove.n}` : nextMove ? `Up next: ${nextMove.n}` : "Up next: finish";
  const doneCue = logged
    ? "Logged on your calendar. Streak safe. See you next session."
    : `${w === "W" ? "Walk done." : `${steps.filter((x) => x.k === "work").length} moves done.`} Stretch, drink water, then log your session.`;

  return (
    <div
      className={`pl ${s.k}`}
      role="dialog"
      aria-modal="true"
      aria-label="Workout player"
      onPointerDown={(e) => { if (!e.target.closest("button")) swipe.current = [e.clientX, e.clientY]; }}
      onPointerUp={(e) => {
        if (!swipe.current) return;
        const dx = e.clientX - swipe.current[0], dy = e.clientY - swipe.current[1];
        swipe.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) { if (!isDone) go(1); } else go(-1); }
      }}
      onPointerCancel={() => { swipe.current = null; }}
    >
      <div className="segs">
        {section.map(([x, i]) => (
          <div key={i} className={i === idx && x.reps ? "wait" : ""}>
            <i style={{ width: (i < idx ? 100 : i === idx ? (x.reps ? 0 : frac * 100) : 0) + "%" }} />
          </div>
        ))}
      </div>
      <div className="phead">
        <span>{s.k === "work" ? `${s.sec} · ${short ? "Short version" : `Workout ${w}`}` : s.sec}</span>
        <button className={armed ? "arm" : ""} onClick={tryClose} aria-label={armed ? "Tap again to end the workout" : "End workout"}>
          {armed ? "Tap again to end" : "✕"}
        </button>
      </div>

      <div key={idx} className={`pbody${dir > 0 ? " in-next" : dir < 0 ? " in-prev" : ""}`} aria-live="polite">
        <span className="ptag">{paused ? "Paused" : s.k === "work" ? (s.reps ? "Reps · your pace" : "Timed") : TAG[s.k]}</span>
        <h2 className="pname">{s.n}</h2>
        <div className="stage">
          <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
            <circle className="tr" cx="100" cy="100" r="94" />
            <circle className="pr" cx="100" cy="100" r="94" strokeDasharray={RC} strokeDashoffset={timed ? RC * frac : 0} />
          </svg>
          <Figure name={s.f} />
        </div>
        <div className="pbig">
          {isDone ? "" : s.reps ? <>{s.reps}<small>reps{s.side ? " each side" : ""}</small></> : fmt(left)}
        </div>
        <p className="pcue">{isDone ? doneCue : s.c}</p>
      </div>

      <p className="pnext">{nextTxt}</p>

      {!isDone ? (
        <div className="pctl">
          <button onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous move">
            <svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>Back
          </button>
          <button ref={playRef} className={timed ? "main" : ""} onClick={togglePause} disabled={!timed} aria-label={paused ? "Play" : "Pause"}>
            <svg viewBox="0 0 24 24">{paused ? <path d="M7 5v14l12-7z" /> : <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}</svg>
            {paused ? "Play" : "Pause"}
          </button>
          <button className={s.reps ? "main" : ""} onClick={() => go(1)} aria-label={s.reps ? "Done, next move" : "Next move"}>
            <svg viewBox="0 0 24 24"><path d="M4 5l11 7-11 7zM16 5h2v14h-2z" /></svg>
            {s.reps ? "Done" : "Next"}
          </button>
        </div>
      ) : (
        <div className="pend">
          {canLog && <button onClick={onLog}>Log today's session</button>}
          <button className="sec" onClick={onClose}>{canLog ? "Close without logging" : "Close"}</button>
        </div>
      )}
    </div>
  );
}
