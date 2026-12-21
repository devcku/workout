import { useRef, useState } from "react";
import DayCell from "./DayCell";
import { DOW, MONTHS, dowIdx, fromKey, key } from "../lib/dates";
import { isActive } from "../lib/stats";

export default function Calendar({ t, startKey, planFor, done, onLog, onOpenDay }) {
  const [mOff, setMOff] = useState(0);
  const touch = useRef(null);
  const s = fromKey(startKey);
  const ref = t < s ? s : t;
  const m = new Date(ref.getFullYear(), ref.getMonth() + mOff, 1);
  const off = dowIdx(m);
  const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: n }, (_, i) => new Date(m.getFullYear(), m.getMonth(), i + 1));

  let planned = 0, dn = 0;
  for (const d of days) if (isActive(planFor(d))) { planned++; if (done.has(key(d))) dn++; }

  return (
    <section className="screen">
      <div
        className="card"
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1];
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) setMOff((o) => o + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <div className="calhead">
          <button onClick={() => setMOff((o) => o - 1)} aria-label="Previous month">‹</button>
          <h3>{MONTHS[m.getMonth()]} {m.getFullYear()}</h3>
          <button onClick={() => setMOff((o) => o + 1)} aria-label="Next month">›</button>
        </div>
        <div className="grid">{DOW.map((d) => <div className="dow" key={d}>{d[0]}</div>)}</div>
        <div className="grid">
          {Array.from({ length: off }, (_, i) => <div key={"x" + i} />)}
          {days.map((d) => (
            <DayCell key={d.getDate()} d={d} cls="cell" t={t} planFor={planFor} done={done} onLog={onLog} onOpen={onOpenDay} />
          ))}
        </div>
        {planned > 0 && <p className="msum">{dn} of {planned} sessions done this month</p>}
        {mOff !== 0 && <button className="linkbtn" onClick={() => setMOff(0)}>Back to this month</button>}
      </div>
      <div className="card">
        <p className="lbl">How it works</p>
        <div className="key">
          <span><i>A</i>Bodyweight</span><span><i>B</i>Weights</span>
          <span><i>W</i>Brisk walk</span><span><i className="k-rest">–</i>Rest</span>
          <span><i className="k-done">✓</i>Done</span><span><i className="k-miss" />Missed</span>
        </div>
        <p className="note" style={{ marginTop: 12, padding: 0 }}>
          Tap today or a coming day to choose its workout. Tap a past day to log or undo it. Swipe the calendar to change month. Rest days don't break your streak.
        </p>
      </div>
    </section>
  );
}
