"use client";
import { useEffect, useState } from "react";
import { needsTap, sfx, unlock } from "@/lib/sound";

/** Unlocks audio on the first gesture and gives every ordinary control a click. */
export default function SoundEffects() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!matchMedia("(pointer: coarse)").matches) return; // touch screens only
    const timer = setInterval(() => setShow(needsTap()), 300);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Mobile browsers only allow audio to start from these events, not from the start of a touch.
    const events = ["touchend", "click", "keydown"];
    events.forEach((n) => addEventListener(n, unlock, true));
    // A mouse may start audio as soon as the button goes down; touch has to wait (above).
    const mouse = (e: PointerEvent) => { if (e.pointerType === "mouse") unlock(); };
    addEventListener("pointerdown", mouse, true);
    const click = (e: Event) => {
      const el = (e.target as Element).closest?.("button, a, input[type=checkbox], input[type=color], input[type=file]");
      if (el && !el.closest("[data-silent]")) sfx.click();
    };
    addEventListener("click", click);
    return () => {
      events.forEach((n) => removeEventListener(n, unlock, true));
      removeEventListener("pointerdown", mouse, true);
      removeEventListener("click", click);
    };
  }, []);
  return show ? (
    <button data-silent onClick={sfx.pop} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <span className="animate-bounce rounded-full bg-(--accent) px-6 py-4 text-lg font-semibold text-white shadow-2xl ring-4 ring-white/40">
        Tap to enable sound
      </span>
    </button>
  ) : null;
}
