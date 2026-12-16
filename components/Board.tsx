"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight, Link2, Plus, Settings as Gear, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import Card from "./Card";
import Pulse from "./Pulse";
import { addDays, format, thisWeek, toKey } from "@/lib/week";
import DayMenu from "./DayMenu";
import SettingsDialog from "./SettingsDialog";
import { applySettings, DEFAULTS, loadSettings } from "@/lib/settings";
import { setEffects } from "@/lib/fx";
import { COLORS, DAYS, Item, randomShade, uid } from "@/lib/types";
import { decode, encode, readHash, writeHash } from "@/lib/urlState";
import { setMuted, setVolume, sfx } from "@/lib/sound";

const KEY = "weekboard", MUTE = "weekboard-muted";

export default function Board() {
  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [color, setColor] = useState(0);
  const [day, setDay] = useState(0);
  const [mute, setMute] = useState(false);
  const [toast, setToast] = useState("");
  const [pulse, setPulse] = useState({ d: -1, n: 0 });
  const [settings, setSettings] = useState(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [week, setWeek] = useState("");
  const [dir, setDir] = useState(0);
  const fresh = useRef(new Set<string>());

  useEffect(() => {
    let saved: Item[] | null = null;
    try {
      saved = decode(localStorage.getItem(KEY) || "");
      const m = localStorage.getItem(MUTE) === "1";
      setMute(m);
      setMuted(m);
    } catch {}
    setItems(readHash() ?? saved ?? []);
    const stored = loadSettings();
    setSettings(stored);
    setWeek(thisWeek(stored.sundayFirst));
    setLoaded(true);
    const onHash = () => { const next = readHash(); if (next) setItems(next); };
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, encode(items)); } catch {}
    writeHash(items);
  }, [items, loaded]);

  useEffect(() => {
    if (!loaded) return;
    applySettings(settings);
    setVolume(settings.volume);
    setEffects(settings.effects);
  }, [settings, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // With Sunday first, the leading Sunday is the day before this week's Monday.
  const weekOf = (d: number) => (!d ? undefined : settings.sundayFirst && d === 7 ? addDays(week, -7) : week);
  const dateOf = (d: number) => addDays(weekOf(d)!, d - 1);

  function go(next: string) {
    setDir(next > week ? 1 : -1);
    setPulse({ d: -1, n: 0 });
    setWeek(next);
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const id = uid();
    fresh.current.add(id);
    setItems((l) => [...l, { id, t: text.trim().slice(0, 200), c: color, d: day, w: weekOf(day), done: false, v: 0, s: randomShade() }]);
    setText("");
    sfx.pop();
  }

  function drop(id: string, x: number, y: number) {
    const col = [...document.querySelectorAll<HTMLElement>("[data-col]")].find((el) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    const d = col ? Number(col.dataset.col) : null;
    // First card in the target column whose midpoint is after the pointer.
    const before = col && [...col.querySelectorAll<HTMLElement>("[data-card]")].find((el) => {
      if (el.dataset.card === id) return false;
      const r = el.getBoundingClientRect();
      return d === 0 ? y < r.bottom && x < r.left + r.width / 2 : y < r.top + r.height / 2;
    })?.dataset.card;

    setItems((list) => {
      const cur = list.find((i) => i.id === id);
      if (!cur) return list;
      const moved = { ...cur, v: cur.v + 1 };
      if (d === null) return list.map((i) => (i.id === id ? moved : i));
      const rest = list.filter((i) => i.id !== id);
      const at = before ? rest.findIndex((i) => i.id === before) : rest.length;
      rest.splice(at, 0, { ...moved, d, w: weekOf(d) });
      return rest;
    });
    if (d !== null) {
      sfx.drop();
      setPulse((p) => ({ d, n: p.n + 1 }));
    }
  }

  async function copy() {
    try {
      writeHash(items);
      await navigator.clipboard.writeText(location.href);
      setToast("Sync link copied");
    } catch {
      setToast("Couldn’t copy. Copy the address bar instead.");
    }
  }

  function toggleMute() {
    setMute(!mute);
    setMuted(!mute);
    try { localStorage.setItem(MUTE, mute ? "0" : "1"); } catch {}
  }

  const column = (d: number) => {
    const list = items.filter((i) => i.d === d && (!d || i.w === weekOf(d)));
    return (
      <section
        key={d}
        data-col={d}
        aria-label={DAYS[d]}
        className={`relative rounded-2xl p-2 ${d ? "min-h-40 bg-(--surface)/70 md:min-h-[clamp(10rem,calc(100dvh-26rem),24rem)]" : "mb-3 min-h-24 border-2 border-dashed border-(--ink)/20"}`}
      >
        {pulse.d === d && <Pulse key={pulse.n} />}
        <h2 className="mb-2 flex flex-wrap justify-between gap-x-1 px-1 text-sm font-semibold">
          {DAYS[d]}
          {d > 0 && week && (
            <span className={dateOf(d) === toKey(new Date()) ? "rounded-full bg-(--accent) px-1.5 text-white" : "font-normal opacity-60"}>{Number(dateOf(d).slice(8))}</span>
          )}
        </h2>
        <ul className={d ? "flex flex-col gap-2" : "flex flex-wrap gap-2 *:w-40"}>
          {list.map((i) => (
            <Card
              key={`${i.id}-${i.v}`}
              item={i}
              fresh={fresh.current}
              onDrop={drop}
              onToggle={(id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, done: !n.done } : n)))}
              onRemove={(id) => setItems((l) => l.filter((n) => n.id !== id))}
            />
          ))}
        </ul>
        {!d && !list.length && <p className="px-1 text-sm opacity-60">Add a task below, then drag it onto a day.</p>}
      </section>
    );
  };

  return (
    <MotionConfig reducedMotion={settings.effects ? "user" : "always"} transition={settings.effects ? undefined : { duration: 0 }}>
      <div className="page-fade overflow-clip">
      <main data-compact={settings.compact} className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-center px-3 pt-6 pb-36">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <Link href="/" className="text-3xl font-bold tracking-tight">Velo</Link>
          <div className="flex gap-2">
            <button onClick={copy} disabled={!loaded} className="flex items-center gap-2 rounded-full bg-(--surface) px-4 py-2 text-sm shadow-sm">
              <Link2 size={16} /> Copy Sync Link
            </button>
            <button onClick={toggleMute} aria-label={mute ? "Unmute" : "Mute"} className="rounded-full bg-(--surface) p-2.5 shadow-sm">
              {mute ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button data-silent onClick={() => { sfx.open(); setOpen(true); }} disabled={!loaded} aria-label="Settings" className="rounded-full bg-(--surface) p-2.5 shadow-sm">
              <Gear size={16} />
            </button>
          </div>
        </header>
        {column(0)}
        {week && (
          <nav aria-label="Week" className="mb-3 flex items-center justify-center gap-2">
            <button onClick={() => go(addDays(week, -7))} aria-label="Previous week" className="rounded-full bg-(--surface) p-2 shadow-sm"><ChevronLeft size={18} /></button>
            <h2 aria-live="polite" className="min-w-52 text-center font-semibold">{format(addDays(week, settings.sundayFirst ? -1 : 0))} – {format(addDays(week, settings.sundayFirst ? 5 : 6), true)}</h2>
            <button onClick={() => go(addDays(week, 7))} aria-label="Next week" className="rounded-full bg-(--surface) p-2 shadow-sm"><ChevronRight size={18} /></button>
            <button onClick={() => go(thisWeek(settings.sundayFirst))} disabled={week === thisWeek(settings.sundayFirst)} className="rounded-full bg-(--surface) px-3 py-1.5 text-sm shadow-sm disabled:opacity-40">This week</button>
          </nav>
        )}
        <motion.div key={week} initial={dir ? { x: dir * 60, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 350, damping: 30 }} className="grid grid-cols-2 gap-2 md:grid-cols-7">{(settings.sundayFirst ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7]).map(column)}</motion.div>
      </main>
      </div>

      <form onSubmit={add} className="page-fade fixed inset-x-3 bottom-4 z-40 mx-auto max-w-xl rounded-2xl border border-(--ink)/20 bg-(--surface) p-3 text-(--ink) shadow-2xl">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!loaded}
            maxLength={200}
            aria-label="New task"
            placeholder="What needs doing?"
            className="min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-(--ink)/60"
          />
          <button data-silent aria-label="Add task" className="rounded-xl bg-(--accent) p-2 text-white"><Plus size={18} /></button>
        </div>
        <div className="mt-2 flex items-center gap-2 px-2">
          {COLORS.map((c, n) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(n)}
              aria-label={["White", "Coral", "Yellow", "Green", "Blue", "Violet"][n] + " tag"}
              aria-pressed={color === n}
              className={`size-5 rounded-full border border-(--ink)/40 ${color === n ? "ring-2 ring-(--accent) ring-offset-2 ring-offset-(--surface)" : ""}`}
              style={{ background: c }}
            />
          ))}
          <DayMenu day={day} onPick={setDay} />
        </div>
      </form>

      {open && <SettingsDialog settings={settings} onChange={setSettings} items={items} setItems={setItems} onClose={() => setOpen(false)} />}

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="fixed inset-x-0 top-4 z-50 mx-auto w-fit rounded-full bg-(--ink) px-4 py-2 text-sm text-(--bg) shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
