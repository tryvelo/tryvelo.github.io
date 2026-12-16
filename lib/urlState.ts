import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { Item, COLORS, uid } from "./types";
import { thisWeek } from "./week";

export const toRows = (items: Item[]) => items.map((i) => [i.t, i.c, i.d, i.done ? 1 : 0, i.s ?? 0, i.w ?? ""]);
export const encode = (items: Item[]) => compressToEncodedURIComponent(JSON.stringify(toRows(items)));

export function decode(s: string): Item[] | null {
  try {
    return fromRows(JSON.parse(decompressFromEncodedURIComponent(s) || ""));
  } catch {
    return null;
  }
}

export function fromRows(rows: unknown): Item[] | null {
    if (!Array.isArray(rows)) return null;
    return rows.filter(Array.isArray).map(([t, c, d, done, s, w]) => ({
      // Tasks saved before week support land in the current week.
      w: d ? (/^\d{4}-\d{2}-\d{2}$/.test(w) ? w : thisWeek()) : undefined,
      s: Number.isInteger(s) && s >= 0 && s <= 5 ? s : 0,
      id: uid(), v: 0, t: String(t).slice(0, 200), done: !!done,
      c: COLORS[c] ? Number(c) : 0,
      d: Number.isInteger(d) && d >= 0 && d <= 7 ? d : 0,
    }));
}

export const readHash = () => (location.hash.startsWith("#w=") ? decode(location.hash.slice(3)) : null);
export const writeHash = (items: Item[]) =>
  history.replaceState(history.state, "", `${location.pathname}${location.search}#w=${encode(items)}`);
