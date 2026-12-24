import { PodioLink } from "./Reading";
import { LV, STREAK_MILES, levelMoves } from "../lib/plan";
import { timeLabel } from "../lib/dates";
import { identityLine, intention } from "../lib/stats";

function StrengthRing({ value }) {
  const r = 42, c = 2 * Math.PI * r, v = value ?? 0;
  return (
    <svg viewBox="0 0 100 100" className="sring" role="img" aria-label={`Habit strength ${v} percent`}>
      <circle cx="50" cy="50" r={r} className="tr" />
      <circle cx="50" cy="50" r={r} className="pr" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      <text x="50" y="50" dy="0.35em">{value === null ? "–" : v + "%"}</text>
    </svg>
  );
}

export default function Progress({ s, habit, onEditHabit, onReminders, podio, dk }) {
  const lvl = s.lv, L = LV[lvl], N = LV[lvl + 1];
  const mA = levelMoves("A", lvl), mB = levelMoves("B", lvl);
  const lvTxt = N ? `${s.total - L.at} of ${N.at - L.at} sessions to Level ${lvl + 2} · ${N.n}` : "Top level reached. Keep the streak going, and try a 5th round for an extra push.";
  const lvPct = N ? Math.min(100, (100 * (s.total - L.at)) / (N.at - L.at)) : 100;
  const strengthNote =
    s.strength === null ? "Your first sessions will set this." :
    s.strength >= 85 ? "Locked in. This is becoming automatic." :
    s.strength >= 60 ? "Building well. Keep stacking sessions." :
    "Rebuilding. Make each one small and easy to start.";

  return (
    <section className="screen">
      <div className="card">
        <p className="lbl">Your goal</p>
        <h3 className="big">Level {lvl + 1} · {L.n}</h3>
        <div className="ladder">
          {LV.map((l, i) => (
            <div key={l.n} className={`rung ${i < lvl ? "past" : i === lvl ? "now" : ""}`}><b>{i + 1}</b><span>{l.n}</span></div>
          ))}
        </div>
        <div className="prog">{lvTxt}</div>
        <div className="bar"><i style={{ width: lvPct + "%" }} /></div>
        <div className="prog">This week: {s.wk} of {s.wkPlan} planned sessions</div>
        <div className="bar"><i style={{ width: (s.wkPlan ? Math.min(100, (100 * s.wk) / s.wkPlan) : 0) + "%", background: "var(--blue)" }} /></div>
      </div>

      <div className="card strength">
        <StrengthRing value={s.strength} />
        <div>
          <h3>Habit strength</h3>
          <p>Share of your planned sessions done in the last 4 weeks. One miss barely dents it; a pattern of showing up drives it up.</p>
          <p><b>{strengthNote}</b></p>
        </div>
      </div>

      <div className="card">
        <h3>Streak milestones</h3>
        <div className="miles">
          {STREAK_MILES.slice(0, 8).map((m) => (
            <span key={m} className={s.best >= m ? "got" : m === s.nextMile ? "next" : ""}>
              <b>{m}</b>{s.best >= m ? "earned" : m === s.nextMile ? `${m - s.cur} to go` : "in a row"}
            </span>
          ))}
        </div>
      </div>

      <div className="card habit">
        <p className="lbl">Your habit</p>
        <h3>{identityLine(habit)}</h3>
        <p>{intention(habit)}</p>
        <p className="note" style={{ padding: 0 }}>Every session you log is a vote for this person. You've cast <b>{s.total}</b>.</p>
        <div className="acts">
          <button className="ghost" onClick={onEditHabit}>Edit my plan</button>
          <button className="ghost" onClick={onReminders}>Add reminders to my calendar</button>
        </div>
        <p className="note" style={{ padding: 0 }}>Reminders are a calendar file with a {timeLabel(habit.time)} alert on each workout day. Open it on your phone to add them.</p>
      </div>

      <PodioLink podio={podio} dk={dk} />

      <div className="card">
        <h3>At your level</h3>
        <ul className="rx">
          <li><b>{L.r} rounds</b> of each workout</li>
          <li>Timed moves in A: <b>{L.a[0]} sec work, {L.a[1]} sec rest</b></li>
          <li>Rep moves: <b>{mA[3].reps} {mA[3].n.toLowerCase()}</b>, <b>{mA[5].reps} {mA[5].n.toLowerCase()}</b>, <b>{mB[0].reps} swings</b></li>
          <li>Rest between moves in B: <b>{L.b[1]} sec</b> · between rounds: <b>{L.br} sec</b></li>
          <li>Brisk walk: <b>{L.walk} minutes</b></li>
        </ul>
        <p className="note" style={{ padding: 0, marginTop: 10 }}>You level up every few sessions: more rounds and reps, longer work, shorter rests and tougher moves.</p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>How this builds the habit</h3>
        <div className="laws">
          <div className="law key"><strong>Never miss twice</strong><p>Missing one day is normal. Missing two starts a habit of skipping. Miss one and the Today screen offers a short version, so the next one gets done.</p></div>
          <div className="law"><strong>Make it obvious</strong><p>{intention(habit)} Leave your shoes and weights where you'll see them.</p></div>
          <div className="law"><strong>Make it easy</strong><p>On a bad morning, do the short version: warm-up, one round, cool-down. Showing up still counts.</p></div>
          <div className="law"><strong>Make it attractive</strong><p>Keep a playlist or podcast you only play during workouts.</p></div>
          <div className="law"><strong>Make it satisfying</strong><p>Log it, turn the day green and watch your streak and habit strength grow.</p></div>
          <div className="law"><strong>1% better</strong><p>Levels rise slowly on purpose, so you keep improving without burning out.</p></div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Stay safe</h3>
        <div className="laws">
          <div className="law"><strong>Protect your back</strong><p>On weighted moves keep your back flat and drive with your legs and hips.</p></div>
          <div className="law"><strong>The talk test</strong><p>During work you should only manage a few words per breath. If you can't speak at all, slow down or drop a round.</p></div>
          <div className="law"><strong>Go quiet</strong><p>Step instead of jumping for a low-impact version.</p></div>
          <div className="law"><strong>Stop if it hurts</strong><p>Out of breath is fine. Sharp pain, chest pain or dizziness means stop and rest.</p></div>
        </div>
      </div>
      <p className="note">If you have heart, blood-pressure or joint problems, check with a doctor before starting. {podio.link ? "Your progress is saved on this device. Podio gets only your plan and the days you worked out." : "Your progress is saved on this device only."}</p>
    </section>
  );
}
