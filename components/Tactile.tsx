"use client";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { HTMLMotionProps, motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { sfx } from "@/lib/sound";
import { burst } from "@/lib/fx";

type Props = Omit<HTMLMotionProps<"li">, "onDrop"> & {
  as?: "li" | "div";
  innerRef?: RefObject<HTMLLIElement | null>;
  pop?: boolean; // spring in with a burst on mount
  delay?: number; // seconds, affects the entrance only
  leaving?: boolean;
  onDrop?: (x: number, y: number) => void; // viewport coordinates
};

/** The one source of truth for how a card pops, sways, lifts, drags and leaves. */
export default function Tactile({ as = "li", innerRef, pop, delay = 0, leaving, onDrop, style, ...rest }: Props) {
  const own = useRef<HTMLLIElement>(null);
  const ref = innerRef ?? own;
  const burstDone = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  const [shown, setShown] = useState(!(pop && delay));
  const [dragging, setDragging] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useSpring(useTransform(useVelocity(x), [-1500, 1500], [-14, 14]), { stiffness: 260, damping: 14 });
  const Tag = (as === "li" ? motion.li : motion.div) as typeof motion.li;

  useEffect(() => () => stop.current?.(), []);

  useEffect(() => {
    if (!shown) {
      const t = setTimeout(() => setShown(true), delay * 1000);
      return () => clearTimeout(t);
    }
    if (pop && !burstDone.current && ref.current) {
      burstDone.current = true;
      burst(ref.current, "#4f56d9");
    }
  }, [shown, pop, delay, ref]);

  // Position = finger movement + page scroll since pickup, recalculated every frame.
  function start(e: ReactPointerEvent) {
    if (leaving || !e.isPrimary || e.button > 0) return;
    stop.current?.();
    sfx.pick();
    const id = e.pointerId, sx = e.clientX, sy = e.clientY;
    const fromX = x.get() - window.scrollX, fromY = y.get() - window.scrollY;
    let cx = sx, cy = sy, active = false, frame = 0;

    const tick = () => {
      const h = window.innerHeight;
      const top = 90, bottom = 150; // the bottom zone also clears the add bar
      const speed = cy < top ? -(top - cy) / top : cy > h - bottom ? (cy - h + bottom) / bottom : 0;
      // Wait for some travel, so picking up a card near an edge doesn't scroll at once.
      if (speed && Math.hypot(cx - sx, cy - sy) > 24) window.scrollBy(0, Math.max(-1, Math.min(1, speed)) * 14);
      x.set(fromX + window.scrollX + cx - sx);
      y.set(fromY + window.scrollY + cy - sy);
      frame = requestAnimationFrame(tick);
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      cx = ev.clientX;
      cy = ev.clientY;
      if (!active && Math.hypot(cx - sx, cy - sy) > 4) {
        active = true;
        setDragging(true);
        tick();
      }
    };
    const cleanup = () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      cleanup();
      if (!active) return;
      setDragging(false);
      onDrop?.(ev.clientX, ev.clientY);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    stop.current = cleanup;
  }

  return (
    <Tag
      ref={ref}
      data-drag
      onPointerDown={start}
      onDragStart={(e) => e.preventDefault()}
      initial={pop ? { scale: 0.2, opacity: 0 } : false}
      animate={
        leaving || !shown
          ? { scale: leaving ? 0 : 0.2, opacity: 0 }
          : { scale: dragging ? 1.08 : 1, opacity: 1, boxShadow: dragging ? "0 18px 32px rgba(29,33,64,0.28)" : "0 1px 3px rgba(29,33,64,0.1)" }
      }
      transition={{ type: "spring", stiffness: 500, damping: 26 }}
      style={{ ...style, x, y, rotate, zIndex: dragging ? 50 : undefined }}
      {...rest}
    />
  );
}
