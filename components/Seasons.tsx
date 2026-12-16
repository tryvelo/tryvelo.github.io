"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { loadSettings } from "@/lib/settings";

type Season = { glyphs: string[]; count: number; color?: string };
const SEASONS: Record<string, Season> = {
  winter: { glyphs: ["❄\uFE0E", "•"], count: 36, color: "#7fb2e5" },
  spring: { glyphs: ["🌸"], count: 16 },
  summer: { glyphs: ["•"], count: 18, color: "#f5b700" },
  autumn: { glyphs: ["🍂", "🍁"], count: 18 },
  halloween: { glyphs: ["🦇", "🎃", "👻", "🕸️"], count: 22 },
};

/** Northern Hemisphere seasons. Add ?season=halloween (or any name) to the address to preview one. */
function current() {
  const forced = new URLSearchParams(location.search).get("season");
  if (forced && forced in SEASONS) return forced;
  const now = new Date(), m = now.getMonth() + 1;
  if (m === 10 && now.getDate() === 31) return "halloween";
  return m === 12 || m < 3 ? "winter" : m < 6 ? "spring" : m < 9 ? "summer" : "autumn";
}

export default function Seasons() {
  const [name, setName] = useState("");

  useEffect(() => {
    const update = () => {
      const s = loadSettings();
      setName(s.seasonal && s.effects ? current() : "");
    };
    update();
    addEventListener("velo-settings", update);
    return () => removeEventListener("velo-settings", update);
  }, []);

  const season = SEASONS[name];
  if (!season) return null;
  return (
    <div aria-hidden className={`season pointer-events-none fixed inset-0 z-30 overflow-hidden ${name}`}>
      {Array.from({ length: season.count }, (_, i) => {
        // Cheap, stable pseudo-randomness so re-renders don't reshuffle the particles.
        const r = (n: number) => (((i + 1) * n) % 97) / 97;
        const duration = 9 + r(31) * 10;
        const style: CSSProperties = {
          left: `${r(61) * 100}%`, color: season.color, fontSize: 10 + r(17) * 16,
          opacity: 0.45 + r(43) * 0.4, animationDuration: `${duration}s`, animationDelay: `${-r(73) * duration}s`,
        };
        return <span key={i} style={style}>{season.glyphs[i % season.glyphs.length]}</span>;
      })}
    </div>
  );
}
