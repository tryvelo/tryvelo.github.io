"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Tactile from "@/components/Tactile";
import Pulse from "@/components/Pulse";
import { loadSettings } from "@/lib/settings";
import { setMuted, setVolume, sfx } from "@/lib/sound";
import { setEffects } from "@/lib/fx";

const DEMO = [["Plan sprint", "#d3e6ff"], ["Gym", "#cdf2d8"], ["Call mum", "#ffd9d2"], ["Deep work", "#e8dbff"], ["Ship it", "#ffefb0"], ["Hike", "#cdf2d8"], ["Rest", "#ffd9d2"]];
const START = DEMO.map(([text, color], i) => ({ text, color, d: i, v: 0 }));

export default function Landing() {
  const [cards, setCards] = useState(START);
  const [pulse, setPulse] = useState({ d: -1, n: 0 });

  useEffect(() => {
    // Sync links made before the board moved to /board still work.
    if (location.hash.startsWith("#w=")) location.replace(`/board${location.hash}`);
    const s = loadSettings();
    setVolume(s.volume);
    setEffects(s.effects);
    try { setMuted(localStorage.getItem("weekboard-muted") === "1"); } catch {}
  }, []);

  function drop(text: string, x: number, y: number) {
    const col = [...document.querySelectorAll<HTMLElement>("[data-col]")].find((el) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    const d = col ? Number(col.dataset.col) : null;
    // A bumped v remounts the card, so it springs from where it was let go.
    setCards((list) => list.map((c) => (c.text === text ? { ...c, d: d ?? c.d, v: c.v + 1 } : c)));
    if (d !== null) {
      sfx.drop();
      setPulse((p) => ({ d, n: p.n + 1 }));
    }
  }

  return (
    <div className="page-fade overflow-clip">
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <p className="text-xl font-bold text-(--accent)">Velo</p>
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">Drag your week into shape</h1>
      <p className="max-w-lg text-lg opacity-75">A planner you can pick up and toss around. No account needed: your tasks stay in your browser, and a sync link takes them to your phone.</p>
      <Link href="/board" data-silent onClick={sfx.pop} className="rounded-full bg-(--accent) px-7 py-3 text-lg font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95">
        Open your board
      </Link>
      <div className="mt-6 grid w-full grid-cols-4 gap-2 rounded-3xl border border-(--ink)/15 bg-(--surface) p-3 sm:grid-cols-7">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, d) => (
          <section key={day} data-col={d} className="relative min-h-40 rounded-2xl p-1 text-sm">
            {pulse.d === d && <Pulse key={pulse.n} />}
            <h2 className="mb-2 opacity-60">{day}</h2>
            <ul className="flex flex-col gap-2">
              {cards.filter((c) => c.d === d).map((c) => (
                <Tactile
                  key={`${c.text}-${c.v}`}
                  layout
                  layoutId={c.text}
                  pop={!c.v}
                  delay={0.1 + d * 0.05}
                  onDrop={(x, y) => drop(c.text, x, y)}
                  style={{ background: c.color }}
                  className="relative cursor-grab touch-none select-none rounded-xl p-2 text-[#1d2140] shadow-sm active:cursor-grabbing"
                >
                  {c.text}
                </Tactile>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
    </div>
  );
}
