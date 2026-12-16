/** Scrolls the page while a dragged card is held near the top or bottom edge. */
export function autoScroll(startX: number, startY: number) {
  let x = startX, y = startY, armed = false, frame = 0;
  const track = (e: PointerEvent) => {
    if (!e.isTrusted || !e.isPrimary) return;
    x = e.clientX;
    y = e.clientY;
    if (Math.hypot(x - startX, y - startY) > 24) armed = true;
  };
  const tick = () => {
    const h = window.innerHeight;
    const top = 90, bottom = 150; // the bottom zone also clears the add bar
    const speed = y < top ? -(top - y) / top : y > h - bottom ? (y - h + bottom) / bottom : 0;
    const before = window.scrollY;
    if (armed && speed) window.scrollBy(0, Math.max(-1, Math.min(1, speed)) * 14);
    // A still finger sends no events, so replay its position to keep the card under it.
    if (window.scrollY !== before) {
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, isPrimary: true, pointerType: "touch", bubbles: true }));
    }
    frame = requestAnimationFrame(tick);
  };
  addEventListener("pointermove", track);
  frame = requestAnimationFrame(tick);
  return () => {
    removeEventListener("pointermove", track);
    cancelAnimationFrame(frame);
  };
}
