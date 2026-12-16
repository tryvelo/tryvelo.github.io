export const DAYS = ["Staging", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const COLORS = ["#ffffff", "#ffd9d2", "#ffefb0", "#cdf2d8", "#d3e6ff", "#e8dbff"];
/** d: 0 = staging, 1-7 = Monday-Sunday. Array order is card order. v forces a remount after a drop. */
export type Item = { id: string; t: string; c: number; d: number; done: boolean; v: number; s?: number; w?: string };
export const uid = () => Math.random().toString(36).slice(2, 10);

/** Card background for a color tag and a random shade (0 = the base color). */
export function shadeOf(c: number, s = 0) {
  if (!c) {
    const [mix, pct] = [["--accent", 0], ["--accent", 8], ["--accent", 15], ["--accent", 22], ["--ink", 6], ["--ink", 11]][s] ?? ["--accent", 0];
    return `color-mix(in srgb, var(--surface), var(${mix}) ${pct}%)`;
  }
  const [light, chroma] = [[0, 1], [0, 1.45], [-0.05, 1.2], [-0.09, 1.35], [0.03, 0.7], [-0.03, 1.7]][s] ?? [0, 1];
  return `oklch(from ${COLORS[c]} calc(l + ${light}) calc(c * ${chroma}) h)`;
}
export const randomShade = () => 1 + Math.floor(Math.random() * 5);
