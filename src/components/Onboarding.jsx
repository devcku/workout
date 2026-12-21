import { useState } from "react";
import { add, key, timeLabel, today } from "../lib/dates";
import { DEFAULT_HABIT } from "../lib/store";

const IDENTITY = ["never misses a workout", "trains before the day starts", "is strong and fit", "keeps promises to myself"];
const PLACES = ["my living room", "my bedroom", "the garage", "the park"];
const CUES = ["I wake up and drink a glass of water", "I brush my teeth", "I make my coffee", "I get home from work"];

function ChipField({ label, prefix, value, onChange, options, placeholder }) {
  return (
    <div className="field">
      <p className="lbl">{label}</p>
      <div className="chips">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
      <label className="free">
        <span>{prefix}</span>
        <input value={value} maxLength={80} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

/** First-run setup (and "Edit my plan"): identity, implementation intention and habit stack. */
export default function Onboarding({ initial, onDone, onCancel }) {
  const editing = !!initial;
  const [h, setH] = useState(() => ({ ...DEFAULT_HABIT, ...(initial || {}) }));
  const [step, setStep] = useState(0);
  const [startWhen, setStartWhen] = useState("today");
  const [remind, setRemind] = useState(!editing);
  const set = (k) => (v) => setH((x) => ({ ...x, [k]: v }));
  const valid = [h.identity.trim(), h.place.trim() && h.time, h.cue.trim(), true][step];
  const statement = `At ${timeLabel(h.time || "06:00")}, after ${h.cue.trim() || "…"}, I work out in ${h.place.trim() || "…"}.`;

  function finish() {
    const start = editing ? initial.start : key(startWhen === "today" ? today() : add(today(), 1));
    onDone({ ...h, identity: h.identity.trim(), cue: h.cue.trim(), place: h.place.trim(), start }, remind);
  }

  return (
    <div className="ob" role="dialog" aria-modal="true" aria-labelledby="obT">
      <div className="obc">
        <div className="obtop">
          <div className="dots" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
          {editing && <button className="x" onClick={onCancel} aria-label="Cancel">✕</button>}
        </div>

        {step === 0 && (
          <>
            <h2 id="obT">Who do you want to become?</h2>
            <p className="sub">Habits stick when they're about who you are, not what you want to get. Every session is a vote for this person.</p>
            <ChipField label="Pick one or write your own" prefix="I'm someone who" value={h.identity} onChange={set("identity")} options={IDENTITY} placeholder="never misses a workout" />
          </>
        )}
        {step === 1 && (
          <>
            <h2 id="obT">When and where?</h2>
            <p className="sub">People who decide the exact time and place are far more likely to follow through.</p>
            <div className="field">
              <p className="lbl">Time</p>
              <input className="time" type="time" value={h.time} onChange={(e) => set("time")(e.target.value)} />
            </div>
            <ChipField label="Place" prefix="I work out in" value={h.place} onChange={set("place")} options={PLACES} placeholder="my living room" />
          </>
        )}
        {step === 2 && (
          <>
            <h2 id="obT">Stack it on something you already do</h2>
            <p className="sub">Hook the workout onto a habit you never skip. That habit becomes your cue.</p>
            <ChipField label="Right after…" prefix="After" value={h.cue} onChange={set("cue")} options={CUES} placeholder="I wake up and drink a glass of water" />
          </>
        )}
        {step === 3 && (
          <>
            <h2 id="obT">Your commitment</h2>
            <div className="pledge">
              <p>I'm someone who {h.identity.trim()}.</p>
              <p>{statement}</p>
            </div>
            {!editing && (
              <div className="seg" role="group" aria-label="Start">
                <span>Start</span>
                {["today", "tomorrow"].map((v) => (
                  <button key={v} type="button" aria-pressed={startWhen === v} onClick={() => setStartWhen(v)}>{v[0].toUpperCase() + v.slice(1)}</button>
                ))}
              </div>
            )}
            <label className="rep">
              <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} />
              <span>Add reminders to my calendar at {timeLabel(h.time)}</span>
            </label>
            <p className="note" style={{ padding: 0 }}>Say it out loud once. You can change any of this later on the Progress tab.</p>
          </>
        )}

        <div className="obnav">
          {step > 0 && <button className="back" onClick={() => setStep(step - 1)}>Back</button>}
          {step < 3
            ? <button className="next" disabled={!valid} onClick={() => setStep(step + 1)}>Next</button>
            : <button className="next" onClick={finish}>{editing ? "Save my plan" : "I'm in"}</button>}
        </div>
      </div>
    </div>
  );
}
