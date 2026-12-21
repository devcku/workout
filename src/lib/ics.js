import { LONG_NAME } from "./plan";
import { add, dowIdx, fromKey, today } from "./dates";
import { intention } from "./stats";

const BYDAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/[;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");

/** Weekly repeating calendar events for each planned weekday, with an alert at start time. */
export function buildICS(week, habit, minutes) {
  const t = today(), s = fromKey(habit.start);
  const base = s > t ? s : t;
  const [hh, mm] = habit.time.split(":");
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sweat plan//EN", "CALSCALE:GREGORIAN"];
  week.forEach((c, i) => {
    if (c === "R") return;
    let d = base;
    while (dowIdx(d) !== i) d = add(d, 1);
    const dt = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${hh}${mm}00`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:sweat-plan-${BYDAY[i]}-${habit.start}@sweat-plan.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${dt}`,
      `DURATION:PT${minutes[c] || 30}M`,
      `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[i]}`,
      `SUMMARY:${esc(LONG_NAME[c])} · Sweat plan`,
      `DESCRIPTION:${esc(intention(habit) + " Never miss twice.")}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Time to work out",
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadICS(text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "sweat-plan-reminders.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
