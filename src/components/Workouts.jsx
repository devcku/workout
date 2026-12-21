import Figure from "./Figure";
import { COOL, LV, MAX_ROUNDS, NAME, WALK_CUE, badge, levelMoves, minutesFor } from "../lib/plan";

export default function Workouts({ lw, setLw, lr, setLr, lvl, todayPlan, onStart }) {
  const L = LV[lvl];
  const [work, rest] = lw === "A" ? L.a : L.b;
  const moves = lw === "W" ? null : levelMoves(lw, lvl);

  return (
    <section className="screen">
      <p className="pill">{todayPlan ? `Today on your calendar: ${NAME[todayPlan]}` : "Your plan hasn't started yet"}</p>
      <div className="card">
        <div className="seg" role="group" aria-label="Workout">
          <span>Workout</span>
          {[["A", "A · Bodyweight"], ["B", "B · Weights"], ["W", "Walk"]].map(([c, l]) => (
            <button key={c} aria-pressed={lw === c} onClick={() => setLw(c)}>{l}</button>
          ))}
        </div>
        {lw !== "W" && (
          <div className="seg" role="group" aria-label="Rounds">
            <span>Rounds {lr === L.r ? "(your level)" : ""}</span>
            {Array.from({ length: MAX_ROUNDS }, (_, i) => i + 1).map((r) => (
              <button key={r} aria-pressed={lr === r} onClick={() => setLr(r)}>{r}</button>
            ))}
          </div>
        )}
        <p className="dur">
          {lw === "W" ? `${L.walk} min walk + 3 min stretch` : `About ${minutesFor(lw, lr, lvl)} min · warm-up and cool-down included`}
        </p>
        <button className="bigstart" onClick={() => onStart(lw, { rounds: lr })}>{lw === "W" ? "Start walk" : `Start workout ${lw}`}</button>
        <p className="how">Plays like a status story. Timed moves count down, rep moves wait for you. Swipe left or right, or use the Back, Pause and Next buttons.</p>
      </div>
      <div className="card">
        <h3>The moves</h3>
        <p className="note" style={{ padding: 0, marginTop: 4 }}>
          {lw === "W" ? `Brisk walk · ${L.walk} minutes` : `${lw === "A" ? "Bodyweight" : "Weights"} · Level ${lvl + 1} · ${rest} sec rest between moves`}
        </p>
        <ol className="moves">
          {lw === "W" ? (
            <>
              <li><Figure name="walk" /><div><strong>Brisk walk</strong><em>{L.walk} min</em><p>{WALK_CUE}</p></div></li>
              {COOL.map((m) => <li key={m.n}><Figure name={m.f} /><div><strong>{m.n}</strong><em>{m.t} sec</em><p>{m.c}</p></div></li>)}
            </>
          ) : (
            moves.map((m, i) => (
              <li key={m.n}><Figure name={m.f} /><div><strong>{i + 1}. {m.n}</strong><em>{badge(m, work)}</em><p>{m.c}</p></div></li>
            ))
          )}
        </ol>
      </div>
    </section>
  );
}
