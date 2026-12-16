"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp } from "lucide-react";
import { DAYS } from "@/lib/types";
import { sfx } from "@/lib/sound";

export default function DayMenu({ day, onPick }: { day: number; onPick: (d: number) => void }) {
  const [open, setOpen] = useState(false);

  const was = useRef(false);
  useEffect(() => {
    if (open !== was.current) (open ? sfx.open : sfx.close)();
    was.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  return (
    <div className="ml-auto" data-silent>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Add to ${DAYS[day]}`} className="relative z-10 flex items-center gap-1 rounded-lg border border-(--ink)/20 px-2 py-1 text-sm">
        {DAYS[day]} <ChevronUp size={14} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="blur"
              aria-hidden
              onClick={() => setOpen(false)}
              className="fixed -inset-[100vmax] bg-black/20 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.ul
              key="list"
              className="absolute right-0 bottom-full mb-2 w-44 origin-bottom-right rounded-xl border border-(--ink)/20 bg-(--surface) p-1 text-(--ink) shadow-2xl"
              initial={{ scale: 0.6, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
            >
              {DAYS.map((name, i) => (
                <li key={name}>
                  <button type="button" onClick={() => { onPick(i); setOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm hover:bg-(--accent)/15">
                    {name} {i === day && <Check size={14} />}
                  </button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
