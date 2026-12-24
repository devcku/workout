import { useEffect, useRef } from "react";
import { LV } from "../lib/plan";
import { RM } from "../lib/figures";

const COLORS = ["#ff5a36", "#ffd23f", "#1e4bff", "#0d8a4f", "#ff9ec7"];

/** Immediate reward right after logging: what gets rewarded gets repeated. */
export default function Celebrate({ data, habit, onClose, readNext }) {
  const btn = useRef(null);
  useEffect(() => {
    btn.current?.focus({ preventScroll: true });
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);

  const head = data.lvUp !== null ? `Level ${data.lvUp + 1} unlocked!` : data.mile ? `${data.mile} in a row!` : data.cur > 1 ? `${data.cur} in a row` : "Session logged";
  return (
    <div className="cele" role="dialog" aria-modal="true" aria-labelledby="celeT" onClick={onClose}>
      {!RM && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} style={{ "--x": `${(i * 37) % 100}vw`, "--d": `${(i % 7) * 0.08}s`, "--r": `${(i * 53) % 360}deg`, background: COLORS[i % COLORS.length] }} />
          ))}
        </div>
      )}
      <div className="celec" onClick={(e) => e.stopPropagation()}>
        <div className="check" aria-hidden="true">✓</div>
        <h2 id="celeT">{head}</h2>
        {data.lvUp !== null && <p><b>{LV[data.lvUp].n}</b>: more rounds, shorter rests, tougher moves. You earned it.</p>}
        <p>+1 vote for <b>"I'm someone who {habit.identity}."</b></p>
        <p className="mute">{data.total} {data.total === 1 ? "session" : "sessions"} total{data.strength !== null ? ` · habit strength ${data.strength}%` : ""}</p>
        {readNext && <p><b>Now read.</b> Open Podio from your Home Screen while you cool down.</p>}
        <button ref={btn} onClick={onClose}>Nice</button>
      </div>
    </div>
  );
}
