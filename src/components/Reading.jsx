import { useState } from "react";
import { readingOn } from "../lib/podio";

const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;

/** Today screen: where reading stands. Shown once Podio is linked. */
export function ReadingCard({ reading, dk, workoutDone }) {
  if (!reading) return null;
  const r = readingOn(reading, dk);
  const title = r.done ? "Reading done" : r.chapters ? "Reading started" : workoutDone ? "Reading is next" : "Then read";
  const text = r.done
    ? r.practice === 2 ? "You read and practised today." : r.practice === 1 ? "Now do the one thing you picked to practise." : "Pick one thing to practise in Podio."
    : r.chapters ? "There's more to do. Open Podio from your Home Screen." : "A chapter from each category. Open Podio from your Home Screen.";
  return (
    <div className={`card read ${r.done ? "isdone" : ""}`}>
      <span className="mark" aria-hidden="true">{r.done ? "✓" : <svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14" /></svg>}</span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
        <p><b>{r.current ? `${days(r.current)} in a row` : "Start your streak today"}</b> · {days(r.weekDays)} this week</p>
      </div>
    </div>
  );
}

/** Progress screen: linking Podio, and the week in reading. */
export function PodioLink({ podio, dk }) {
  const { link, reading, failed, connect, disconnect } = podio;
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const problem = await connect(text);
    setBusy(false);
    setError(problem ?? "");
    if (!problem) setText("");
  };

  const r = reading && readingOn(reading, dk);
  return (
    <div className="card habit">
      <p className="lbl">Podio</p>
      <h3>{link ? "Reading and workouts together" : "Add your reading habit"}</h3>
      {!link && (
        <form onSubmit={submit}>
          <p>In Podio, open Settings, tap Link next to Sweat plan and copy the link. Paste it here once.</p>
          <label className="free">
            <span>Podio link</span>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="https://" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-describedby="podioError" />
          </label>
          <p id="podioError" role="alert" className="err">{error}</p>
          <div className="acts"><button className="ghost" disabled={busy || !text.trim()}>{busy ? "Linking…" : "Link Podio"}</button></div>
        </form>
      )}
      {link && (
        <>
          {r ? <p>This week: read on <b>{days(r.weekDays)}</b>, practised <b>{r.weekPractised}</b>. Reading level <b>{r.level}</b>.</p> : <p>Linked. Your reading shows here after you next open Podio.</p>}
          {failed && <p className="note" style={{ padding: 0 }}>Couldn't reach Podio just now, so this may be out of date.</p>}
          <button className="linkbtn" style={{ justifySelf: "start" }} onClick={disconnect}>Unlink Podio</button>
        </>
      )}
    </div>
  );
}
