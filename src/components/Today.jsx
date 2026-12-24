import Figure from "./Figure";
import DayCell from "./DayCell";
import { ReadingCard } from "./Reading";
import { DOW, add, dowIdx, key, longDate, nice, timeLabel } from "../lib/dates";
import { LONG_NAME, LV, NAME, SHORT_WALK, firstFig, minutesFor } from "../lib/plan";
import { identityLine, intention, isActive } from "../lib/stats";

function Flame() {
  return (
    <svg viewBox="0 0 54 64" aria-hidden="true">
      <path d="M27 2c3 12 18 18 18 36a18 18 0 0 1-36 0c0-9 5-14 9-18 0 7 3 11 7 12-3-10-2-20 2-30z" fill="#ff5a36" />
      <path d="M27 34c2 6 9 8 9 15a9 9 0 0 1-18 0c0-5 4-8 6-9 0 4 2 5 3 5-1-4-1-8 0-11z" fill="#ffd23f" />
    </svg>
  );
}

export default function Today({ s, t, planFor, done, habit, onStart, onLog, onOpenDay, go, reading }) {
  const lvl = s.lv, L = LV[lvl], N = LV[lvl + 1];
  const p = planFor(t), k = key(t), isDone = done.has(k);
  const at = timeLabel(habit.time);
  const todayActive = isActive(p) && !isDone;
  const shortMin = p === "W" ? SHORT_WALK + 3 : isActive(p) ? minutesFor(p, 1, lvl) : 0;

  let title, sub, fig;
  if (isActive(p)) {
    if (isDone) { title = "Done for today"; sub = `${NAME[p]} logged. That's another vote for who you're becoming.`; fig = "done"; }
    else {
      title = LONG_NAME[p];
      sub = p === "W" ? `${L.walk} minutes, then a short stretch · ${at}` : `Level ${lvl + 1} · about ${minutesFor(p, L.r, lvl)} min · ${L.r} rounds · ${at}`;
      fig = firstFig(p, lvl);
    }
  } else if (p === "R") { title = "Rest day"; sub = "Recover today. A gentle walk or a stretch is fine. Rest days never break your streak."; fig = "rest"; }
  else if (s.next) {
    title = `Your plan starts ${+s.next === +add(t, 1) ? "tomorrow" : nice(s.next)}`;
    sub = `First session: ${NAME[planFor(s.next)]}, ${nice(s.next)} at ${at}. Get your shoes and water ready tonight.`;
    fig = firstFig(planFor(s.next), lvl);
  } else { title = "Nothing planned"; sub = "Tap a day below to plan a session."; fig = "rest"; }

  const nextLine = s.next && !todayActive && +s.next !== +t ? `Next: ${NAME[planFor(s.next)]}, ${nice(s.next)} at ${at}` : "";
  const noPlan = !s.next && !todayActive;

  let alert = "";
  if (s.miss[0] && s.miss[1]) alert = todayActive ? "Two missed in a row. No guilt. Restart small: the short version still counts." : "Two missed in a row. No guilt. Make the next one tiny and just show up.";
  else if (s.miss[0] && !isDone) alert = todayActive ? "You missed your last session. Never miss twice: get today's in, even if it's the short version." : "You missed your last session. Never miss twice: the next one is the one that matters.";

  // Before the plan starts, show the first plan week; otherwise this week.
  const ref = !p && s.next ? s.next : t;
  const wkStart = add(ref, -dowIdx(ref));
  const wkPct = s.wkPlan ? Math.min(100, (100 * s.wk) / s.wkPlan) : 0;
  const lvTxt = N ? `${s.total - L.at} of ${N.at - L.at} sessions to Level ${lvl + 2} · ${N.n}` : "Top level reached. Keep the streak going, and try a 5th round for an extra push.";
  const lvPct = N ? Math.min(100, (100 * (s.total - L.at)) / (N.at - L.at)) : 100;

  return (
    <section className="screen">
      <div className="card streak">
        <Flame />
        <div className="n">{s.cur}<small>{s.cur === 1 ? "session in a row" : "sessions in a row"}</small></div>
        <div className="sub">
          <span>Best <b>{s.best}</b></span>
          <span>Total <b>{s.total}</b></span>
          {s.strength !== null && <span>Strength <b>{s.strength}%</b></span>}
        </div>
        <p className="who">{identityLine(habit)}</p>
      </div>

      {alert && (
        <div className="alert" role="status">
          <p>{alert}</p>
          {todayActive && <button onClick={() => onStart(p, { short: true })}>Start the short version · {shortMin} min</button>}
        </div>
      )}

      <div className="card tcard">
        <div>
          <p className="lbl">{longDate(t)}</p>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
        <Figure name={fig} />
        <div className="acts">
          {todayActive && <button className="go" onClick={() => onStart(p)}>{p === "W" ? "Start walk" : "Start workout"}</button>}
          {isActive(p) && (
            <button className={isDone ? "ghost" : "ok"} onClick={() => onLog(k)}>{isDone ? "Undo log" : "Log as done"}</button>
          )}
          {!todayActive && !isDone && <button className="ghost" onClick={() => go("workouts")}>See the workouts</button>}
        </div>
        {todayActive && !alert && (
          <button className="easy" onClick={() => onStart(p, { short: true })}>
            Short on time? Do the short version ({shortMin} min). Showing up counts.
          </button>
        )}
        {(todayActive || (!p && s.next)) && <p className="cue"><span aria-hidden="true">⚑</span> {intention(habit)}</p>}
        {nextLine && <p className="tnext">{nextLine}</p>}
      </div>

      <ReadingCard reading={reading} dk={k} workoutDone={isDone} />

      <div className="card">
        <div className="wkhead">
          <h3>This week</h3>
          <b>{s.wkPlan ? `${s.wk} of ${s.wkPlan} sessions` : "No sessions planned"}</b>
        </div>
        <div className="bar"><i style={{ width: wkPct + "%", background: "var(--blue)" }} /></div>
        <div className="week">
          {Array.from({ length: 7 }, (_, i) => {
            const d = add(wkStart, i);
            return (
              <div className="wcol" key={i}>
                <span>{DOW[i][0]}</span>
                <DayCell d={d} cls="wd" t={t} planFor={planFor} done={done} onLog={onLog} onOpen={onOpenDay} />
              </div>
            );
          })}
        </div>
        {noPlan && <p className="note" style={{ marginTop: 12 }}>Every day is set to rest. Tap a day to plan a session.</p>}
      </div>

      <button className="card lvcard" onClick={() => go("progress")}>
        <h3>Level {lvl + 1} · {L.n}</h3>
        <div className="bar"><i style={{ width: lvPct + "%" }} /></div>
        <p>{lvTxt}</p>
        {s.nextMile && <p>Next streak milestone: <b>{s.nextMile} in a row</b></p>}
        <span className="more">See your progress ›</span>
      </button>
    </section>
  );
}
