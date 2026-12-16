let enabled = true;
export const setEffects = (on: boolean) => { enabled = on; };

/** Fire-and-forget particles and ripple using the Web Animations API. */
export function burst(el: Element, color: string, count = 12, spread = 60) {
  if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const add = (css: string, frames: Keyframe[], duration: number) => {
    const n = document.createElement("i");
    n.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:99;${css}`;
    document.body.appendChild(n);
    n.animate(frames, { duration, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" }).onfinish = () => n.remove();
  };
  add(`width:40px;height:40px;margin:-20px;border-radius:50%;border:2px solid ${color}`,
    [{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(3)", opacity: 0 }], 450);
  const hues = [color, "#7c83ff", "#ff7a66", "#f5b700", "#22b573"];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, d = spread * (0.6 + Math.random() * 0.7);
    add(`width:7px;height:7px;border-radius:2px;background:${hues[i % hues.length]}`, [
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 24}px) rotate(260deg) scale(.3)`, opacity: 0 },
    ], 550 + Math.random() * 250);
  }
}
