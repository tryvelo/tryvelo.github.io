"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { DEFAULTS, Palette, PRESETS, Settings } from "@/lib/settings";
import { fromRows, toRows } from "@/lib/urlState";
import { Item } from "@/lib/types";
import { sfx } from "@/lib/sound";

type Props = {
  settings: Settings;
  onChange: (s: Settings) => void;
  items: Item[];
  setItems: (i: Item[]) => void;
  onClose: () => void;
};

const btn = "rounded-lg border border-(--ink)/20 px-3 py-1.5 text-sm hover:bg-(--ink)/10";
const LABELS: Record<keyof Palette, string> = { bg: "Background", surface: "Panels", ink: "Text", accent: "Accent" };

export default function SettingsDialog({ settings: s, onChange, items, setItems, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [msg, setMsg] = useState("");
  const [armed, setArmed] = useState(false);
  const set = (patch: Partial<Settings>) => onChange({ ...s, ...patch });

  const dismiss = () => {
    const d = ref.current;
    if (!d || d.dataset.closing !== undefined) return;
    d.dataset.closing = "";
    sfx.close();
    setTimeout(() => d.close(), s.effects ? 180 : 0);
  };

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  function pickColor(key: keyof Palette, value: string) {
    const base = s.theme === "custom" ? s.custom : PRESETS[s.theme] ?? systemPalette();
    set({ theme: "custom", custom: { ...base, [key]: value } });
  }
  const systemPalette = () => PRESETS[matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light"];
  const shown = s.theme === "custom" ? s.custom : PRESETS[s.theme];

  function exportData() {
    const data = JSON.stringify({ app: "velo", version: 1, rows: toRows(items) }, null, 2);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = `velo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg("Backup exported");
  }

  async function importData(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const next = fromRows(JSON.parse(await file.text()).rows);
      if (!next) throw new Error();
      setItems(next);
      setMsg(`Imported ${next.length} tasks`);
    } catch {
      setMsg("That file isn’t a Velo backup. Your board is unchanged.");
    }
    input.value = "";
  }

  const toggle = (label: string, key: "effects" | "seasonal" | "compact" | "sundayFirst") => (
    <label className="flex items-center justify-between py-1 text-sm">
      {label}
      <input type="checkbox" checked={s[key]} onChange={(e) => set({ [key]: e.target.checked })} className="size-4 accent-(--accent)" />
    </label>
  );

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); dismiss(); }}
      onClick={(e) => e.target === ref.current && dismiss()}
      aria-label="Settings"
      className={`${s.effects ? "menu-anim" : ""} m-auto w-[min(28rem,94vw)] max-h-[88dvh] rounded-2xl bg-(--surface) text-(--ink) shadow-2xl `}
    >
      <div className="space-y-5 p-5">
        <header className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Settings</h2>
          <button data-silent onClick={dismiss} aria-label="Close settings" className={btn}><X size={16} /></button>
        </header>

        <section>
          <h3 className="mb-2 font-semibold">Theme</h3>
          <div className="grid grid-cols-3 gap-2">
            {["system", ...Object.keys(PRESETS), "custom"].map((name) => {
              const pal = name === "custom" ? s.custom : PRESETS[name];
              return (
                <button
                  key={name}
                  onClick={() => set({ theme: name })}
                  aria-pressed={s.theme === name}
                  style={{ background: pal?.bg ?? "linear-gradient(115deg,#f4f5f9 50%,#14161f 50%)", color: pal?.ink ?? "#7c83ff" }}
                  className={`rounded-xl border border-(--ink)/20 p-2 text-sm capitalize ${s.theme === name ? "ring-2 ring-(--accent)" : ""}`}
                >
                  {name}
                  <span className="mx-auto mt-1 block h-1.5 w-8 rounded-full" style={{ background: pal?.accent ?? "#4f56d9" }} />
                </button>
              );
            })}
          </div>
          <p className="mt-3 mb-1 text-sm">Fine-tune any color to make your own theme.</p>
          <div className="flex justify-between">
            {(Object.keys(LABELS) as (keyof Palette)[]).map((k) => (
              <label key={k} className="flex flex-col items-center gap-1 text-xs">
                <input type="color" value={(shown ?? PRESETS.Light)[k]} onChange={(e) => pickColor(k, e.target.value)} className="h-9 w-14 cursor-pointer bg-transparent" />
                {LABELS[k]}
              </label>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-1 font-semibold">Preferences</h3>
          <label className="flex items-center justify-between gap-3 py-1 text-sm">
            Sound volume
            <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => set({ volume: Number(e.target.value) })} className="accent-(--accent)" />
          </label>
          {toggle("Animations and particles", "effects")}
          {toggle("Seasonal effects", "seasonal")}
          {toggle("Compact cards", "compact")}
          {toggle("Start the week on Sunday", "sundayFirst")}
        </section>

        <section>
          <h3 className="mb-2 font-semibold">Your data</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportData} className={btn}>Export backup</button>
            <label className={`${btn} cursor-pointer focus-within:outline-2`}>
              Import backup (replaces board)
              <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => importData(e.target)} />
            </label>
            <button onClick={() => { setItems(items.filter((i) => !i.done)); setMsg("Completed tasks cleared"); }} className={btn}>Clear completed</button>
            <button
              onClick={() => {
                if (armed) { setItems([]); setMsg("Board cleared"); }
                setArmed(!armed);
              }}
              onBlur={() => setArmed(false)}
              className={btn}
            >
              {armed ? "Click again to erase all tasks" : "Clear board"}
            </button>
            <button onClick={() => { onChange(DEFAULTS); setMsg("Settings reset"); }} className={btn}>Reset settings</button>
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm">{msg}</p>
        </section>
      </div>
    </dialog>
  );
}
