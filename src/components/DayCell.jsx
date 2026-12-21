import { NAME } from "../lib/plan";
import { key, nice } from "../lib/dates";

/** One day in the week strip or month grid. Today/future: choose the workout. Past: log or undo. */
export default function DayCell({ d, cls, t, planFor, done, onLog, onOpen }) {
  const p = planFor(d), k = key(d), isT = +d === +t, n = d.getDate();
  if (!p) return <div className={`${cls} none`}><b>{n}</b></div>;
  const isDone = done.has(k), past = d < t;
  let c = `${cls} ${p}${isT ? " today" : ""}`;
  if (p !== "R") c += isDone ? " done" : past ? " missed" : "";
  const st = p === "R" ? "rest day" : isDone ? "done" : past ? "missed" : "planned";
  const lab = isDone ? "✓" : p === "R" ? "–" : p;
  const inner = <><b>{n}</b><i>{lab}</i></>;

  if (!past) {
    return (
      <button className={c} onClick={() => onOpen(k)} aria-label={`${nice(d)}, ${NAME[p]}, ${st}. Tap to choose the workout${isT ? " or log it" : ""}.`}>
        {inner}
      </button>
    );
  }
  if (p !== "R") {
    return (
      <button className={c} onClick={() => onLog(k)} aria-pressed={isDone} aria-label={`${nice(d)}, ${NAME[p]}, ${st}. Tap to ${isDone ? "undo" : "log"}.`}>
        {inner}
      </button>
    );
  }
  return <div className={c} aria-label={`${nice(d)}, ${NAME[p]}, ${st}`}>{inner}</div>;
}
