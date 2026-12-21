import { useEffect, useRef, useState } from "react";
import Figure from "./Figure";
import { LONGD, dowIdx, fromKey, nice, timeLabel } from "../lib/dates";
import { LV, NAME } from "../lib/plan";

const OPTS = [["A", "Workout A", "Bodyweight", "jacks"], ["B", "Workout B", "Weights", "swing"], ["W", "Brisk walk", "", "walk"], ["R", "Rest", "Recover", "rest"]];

/** Bottom sheet for choosing a day's workout (today or later). */
export default function DaySheet({ k, t, planFor, ov, done, lvl, habit, onPick, onClose, onStart, onLog }) {
  const [repeat, setRepeat] = useState(false);
  const closeRef = useRef(null);
  const d = fromKey(k), p = planFor(d), isT = +d === +t;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div className="sh" role="dialog" aria-modal="true" aria-labelledby="shT" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="shc">
        <div className="shh">
          <h3 id="shT">{nice(d)}{isT ? " · today" : ""}</h3>
          <button ref={closeRef} onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="sub">
          {NAME[p]}{ov[k] ? " (changed for this day only)" : " (your usual plan for this weekday)"}{p === "R" ? "" : ` · ${timeLabel(habit.time)}`}
        </p>
        <div className="opts">
          {OPTS.map(([c, n, sub, f]) => (
            <button key={c} aria-pressed={c === p} onClick={() => onPick(k, c, repeat)}>
              <Figure name={f} />
              <span>{n}<small>{c === "W" ? `${LV[lvl].walk} minutes` : sub}</small></span>
            </button>
          ))}
        </div>
        <label className="rep">
          <input
            type="checkbox"
            checked={repeat}
            onChange={(e) => { setRepeat(e.target.checked); if (e.target.checked) onPick(k, p, true); }}
          />
          <span>Make this my plan every {LONGD[dowIdx(d)]}</span>
        </label>
        <div className="shact">
          {isT && p !== "R" && <button className="hot" onClick={() => onStart(p)}>Start {NAME[p].replace("Workout", "workout")}</button>}
          {isT && p !== "R" && <button className={done.has(k) ? "" : "ok"} onClick={() => onLog(k)}>{done.has(k) ? "Undo: mark as not done" : "Log as done"}</button>}
        </div>
      </div>
    </div>
  );
}
