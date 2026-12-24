import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Today from "./components/Today";
import Calendar from "./components/Calendar";
import Workouts from "./components/Workouts";
import Progress from "./components/Progress";
import DaySheet from "./components/DaySheet";
import Player from "./components/Player";
import Onboarding from "./components/Onboarding";
import Celebrate from "./components/Celebrate";
import { usePodio } from "./lib/usePodio";
import { readingOn } from "./lib/podio";
import { useStore, readTab, writeTab } from "./lib/store";
import { computeStats, isActive, makePlan } from "./lib/stats";
import { LV, SHORT_WALK, STREAK_MILES, buildSteps, minutesFor } from "./lib/plan";
import { fromKey, key, today } from "./lib/dates";
import { unlockAudio } from "./lib/sound";
import { buildICS, downloadICS } from "./lib/ics";

const TABS = { today: "Today", calendar: "Calendar", workouts: "Workouts", progress: "Progress" };
const ICONS = {
  today: <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 4 2 4-1-4 0-7 1-10z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  workouts: <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />,
  progress: <path d="M4 20V14M10 20V9M16 20V4M2 20h20" />,
};

/** Re-renders when the date changes (app left open overnight, or reopened the next day). */
function useToday() {
  const [dk, setDk] = useState(() => key(today()));
  useEffect(() => {
    const check = () => setDk((p) => { const k = key(today()); return p === k ? p : k; });
    const id = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", check); };
  }, []);
  return dk;
}

export default function App() {
  const st = useStore();
  const { done, setDone, habit } = st;
  const dk = useToday();
  const t = useMemo(() => fromKey(dk), [dk]);
  const startKey = habit?.start || dk;
  const planFor = useMemo(() => makePlan(st.week, st.ov, startKey), [st.week, st.ov, startKey]);
  const s = useMemo(() => computeStats(planFor, done, startKey, t), [planFor, done, startKey, t]);
  const podio = usePodio({ habit, week: st.week, ov: st.ov, done, current: s.cur });
  const lvl = s.lv, L = LV[lvl];
  const tp = planFor(t);

  const [tab, setTab] = useState(() => (TABS[readTab()] ? readTab() : "today"));
  const [lw, setLw] = useState(() => (isActive(tp) ? tp : "A"));
  const [lr, setLr] = useState(L.r);
  const [sheet, setSheet] = useState(null);
  const [player, setPlayer] = useState(null);
  const [cele, setCele] = useState(null);
  const [editing, setEditing] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => { writeTab(tab); if (mainRef.current) mainRef.current.scrollTop = 0; }, [tab]);
  useEffect(() => { setLr(LV[lvl].r); }, [lvl]);
  useEffect(() => { if (isActive(tp)) setLw(tp); }, [tp]);
  useEffect(() => { document.body.classList.toggle("playing", !!player); }, [player]);

  const start = useCallback((w, { rounds, short } = {}) => {
    unlockAudio();
    const r = w === "W" ? 1 : short ? 1 : rounds ?? LV[lvl].r;
    setSheet(null);
    setPlayer({ id: Date.now(), w, short: !!short, steps: buildSteps(w, r, lvl, short ? SHORT_WALK : undefined) });
  }, [lvl]);

  // `pf` lets the player pass a plan where today has just been switched to the workout done.
  const log = useCallback((k, pf = planFor) => {
    const adding = !done.has(k);
    const nd = new Set(done);
    adding ? nd.add(k) : nd.delete(k);
    setDone(nd);
    if (adding && k === dk) {
      const s2 = computeStats(pf, nd, startKey, t);
      setCele({
        cur: s2.cur,
        total: s2.total,
        strength: s2.strength,
        lvUp: s2.lv > s.lv ? s2.lv : null,
        mile: STREAK_MILES.includes(s2.cur) && s2.cur > s.best ? s2.cur : null,
      });
    }
  }, [done, setDone, dk, planFor, startKey, t, s]);

  const reminders = useCallback((h = habit) => {
    const minutes = { A: minutesFor("A", L.r, lvl), B: minutesFor("B", L.r, lvl), W: L.walk + 3 };
    downloadICS(buildICS(st.week, h, minutes));
  }, [habit, st.week, L, lvl]);

  const closeSheet = useCallback(() => setSheet(null), []);
  const closeCele = useCallback(() => setCele(null), []);

  if (!habit || editing) {
    return (
      <Onboarding
        initial={editing ? habit : null}
        onCancel={() => setEditing(false)}
        onDone={(h, wantReminders) => {
          st.setHabit(h);
          setEditing(false);
          if (wantReminders) reminders(h);
        }}
      />
    );
  }

  const overlay = !!(sheet || player || cele);
  return (
    <>
      <div className="app" inert={overlay}>
        <header className="top">
          <h1>{tab === "today" ? "Sweat plan" : TABS[tab]}</h1>
          <span className="chip">Lv {lvl + 1}</span>
        </header>
        <main ref={mainRef}>
          {tab === "today" && (
            <Today s={s} t={t} planFor={planFor} done={done} habit={habit} onStart={start} onLog={log} onOpenDay={setSheet} go={setTab} reading={podio.reading} />
          )}
          {tab === "calendar" && <Calendar t={t} startKey={startKey} planFor={planFor} done={done} onLog={log} onOpenDay={setSheet} />}
          {tab === "workouts" && <Workouts lw={lw} setLw={setLw} lr={lr} setLr={setLr} lvl={lvl} todayPlan={tp} onStart={start} />}
          {tab === "progress" && <Progress s={s} habit={habit} onEditHabit={() => setEditing(true)} onReminders={() => reminders()} podio={podio} dk={dk} />}
        </main>
        <nav aria-label="Main">
          {Object.entries(TABS).map(([id, label]) => (
            <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
              <svg viewBox="0 0 24 24">{ICONS[id]}</svg>
              {label}
            </button>
          ))}
        </nav>
      </div>

      {sheet && (
        <DaySheet
          k={sheet} t={t} planFor={planFor} ov={st.ov} done={done} lvl={lvl} habit={habit}
          onPick={st.setDay} onClose={closeSheet} onStart={(p) => start(p)} onLog={log}
        />
      )}
      {player && (
        <Player
          key={player.id}
          steps={player.steps}
          w={player.w}
          short={player.short}
          logged={done.has(dk)}
          canLog={tp !== null && !done.has(dk)}
          onLog={() => {
            // Worked out on a rest day? Switch today to that workout so it counts.
            if (isActive(tp)) log(dk);
            else {
              st.setDay(dk, player.w, false);
              log(dk, (d) => (key(d) === dk ? player.w : planFor(d)));
            }
            setPlayer(null);
          }}
          onClose={() => setPlayer(null)}
        />
      )}
      {cele && <Celebrate data={cele} habit={habit} onClose={closeCele} readNext={!!podio.reading && !readingOn(podio.reading, dk).chapters} />}
    </>
  );
}
