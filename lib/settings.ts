export type Palette = { bg: string; surface: string; ink: string; accent: string };
const p = (bg: string, surface: string, ink: string, accent: string): Palette => ({ bg, surface, ink, accent });

export const PRESETS: Record<string, Palette> = {
  Light: p("#f4f5f9", "#ffffff", "#1d2140", "#4f56d9"),
  Dark: p("#14161f", "#20232f", "#e8e9f2", "#7c83ff"),
  Midnight: p("#0b1630", "#14244a", "#dce6ff", "#3d8bfd"),
  Forest: p("#10211b", "#1a3128", "#e2f1e8", "#2f9e6b"),
  Plum: p("#22142b", "#331f40", "#f3e4fa", "#b45ad1"),
  Sakura: p("#fdf0f3", "#ffffff", "#4a2233", "#d6497a"),
  Ocean: p("#e8f4f6", "#ffffff", "#0f3a45", "#0e86a0"),
  Paper: p("#f3ecdd", "#fffaf0", "#3d3426", "#9a6b2f"),
  Contrast: p("#000000", "#111111", "#ffffff", "#0066ff"),
};

export type Settings = {
  theme: string; // "system", "custom" or a preset name
  custom: Palette;
  volume: number;
  effects: boolean;
  seasonal: boolean;
  compact: boolean;
  sundayFirst: boolean;
};

export const DEFAULTS: Settings = {
  theme: "system", custom: PRESETS.Light, volume: 1, effects: true, seasonal: true, compact: false, sundayFirst: false,
};

const KEY = "weekboard-settings";
export function loadSettings(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return DEFAULTS;
  }
}

export function applySettings(s: Settings) {
  const pal = s.theme === "custom" ? s.custom : PRESETS[s.theme];
  const root = document.documentElement.style;
  const vars: Record<string, string> = {};
  if (pal) {
    for (const [k, v] of Object.entries(pal)) vars[`--${k}`] = v;
    const n = parseInt(pal.bg.slice(1), 16);
    const light = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 128;
    vars["color-scheme"] = light ? "light" : "dark";
  }
  for (const k of ["--bg", "--surface", "--ink", "--accent", "color-scheme"]) root.removeProperty(k);
  for (const [k, v] of Object.entries(vars)) root.setProperty(k, v);
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    localStorage.setItem("weekboard-vars", JSON.stringify(vars));
    dispatchEvent(new Event("velo-settings"));
  } catch {}
}
