"use client";
import { useEffect, useRef, useState } from "react";
import Tactile from "./Tactile";
import { Check, X } from "lucide-react";
import { Item, shadeOf } from "@/lib/types";
import { sfx } from "@/lib/sound";
import { burst } from "@/lib/fx";

type Props = {
  item: Item;
  fresh: Set<string>;
  onDrop: (id: string, x: number, y: number) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
};

export default function Card({ item, fresh, onDrop, onToggle, onRemove }: Props) {
  const ref = useRef<HTMLLIElement>(null);
  const [isNew] = useState(() => fresh.has(item.id));
  const [leaving, setLeaving] = useState(false);
  useEffect(() => { fresh.delete(item.id); }, [fresh, item.id]);

  return (
    <Tactile
      innerRef={ref}
      pop={isNew}
      leaving={leaving}
      layout
      layoutId={item.id}
      style={{ background: shadeOf(item.c, item.s), color: item.c ? "#1d2140" : "var(--ink)" }}
      onDrop={(x, y) => onDrop(item.id, x, y)}
      onAnimationComplete={() => leaving && onRemove(item.id)}
      data-card={item.id}
      className="relative touch-none select-none rounded-xl border border-(--ink)/15 p-2.5 text-sm shadow-sm cursor-grab active:cursor-grabbing"
    >
      <p className={`break-words ${item.done ? "line-through opacity-45" : ""}`}>{item.t}</p>
      <div className="mt-1 flex justify-end gap-1">
        <button
          data-silent
          onPointerDownCapture={(e) => e.stopPropagation()}
          aria-label={item.done ? "Mark as not done" : "Mark as done"}
          aria-pressed={item.done}
          className="rounded-md p-1 hover:bg-black/10"
          onClick={() => {
            if (!item.done && ref.current) burst(ref.current, "#22b573", 28, 90);
            sfx.done();
            onToggle(item.id);
          }}
        >
          <Check size={15} />
        </button>
        <button
          data-silent
          onPointerDownCapture={(e) => e.stopPropagation()}
          aria-label="Delete"
          className="rounded-md p-1 hover:bg-black/10"
          onClick={() => {
            if (ref.current) burst(ref.current, "#ff7a66", 10, 45);
            sfx.done();
            setLeaving(true);
          }}
        >
          <X size={15} />
        </button>
      </div>
    </Tactile>
  );
}
