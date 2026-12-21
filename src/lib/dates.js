export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const LONGD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DAY_KEY = /^\d{4}-\d\d-\d\d$/;

const pad = (n) => String(n).padStart(2, "0");
export const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const fromKey = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
/** Monday = 0 … Sunday = 6 */
export const dowIdx = (d) => (d.getDay() + 6) % 7;
export const nice = (d) => `${DOW[dowIdx(d)]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
export const longDate = (d) => `${LONGD[dowIdx(d)]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const today = () => day0(new Date());
export const same = (a, b) => +a === +b;

export function timeLabel(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}
