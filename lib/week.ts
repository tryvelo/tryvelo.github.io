/** A week is identified by its Monday as a local "YYYY-MM-DD" string. */
const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function addDays(key: string, n: number) {
  const [y, m, d] = key.split("-").map(Number);
  return toKey(new Date(y, m - 1, d + n));
}

/** With Sunday-first weeks, a Sunday already belongs to the coming week. */
export function thisWeek(sundayFirst = false) {
  const now = addDays(toKey(new Date()), sundayFirst ? 1 : 0);
  const [y, m, d] = now.split("-").map(Number);
  return addDays(now, -((new Date(y, m - 1, d).getDay() + 6) % 7));
}

export function format(key: string, year = false) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: year ? "numeric" : undefined });
}
