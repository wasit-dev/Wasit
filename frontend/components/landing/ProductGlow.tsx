"use client";

import { useEffect } from "react";

/**
 * The pointer's light on the product bento: while the pointer is over the grid
 * (or just outside it), every tile's border glows around the point under it,
 * so the tiles next to the pointer light up together. It only sets CSS
 * variables (--mx, --my on each tile, --on on the grid); the look is in
 * landing.css. Skipped for reduced motion and touch-only devices.
 */
export function ProductGlow() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const grid = document.querySelector<HTMLElement>(".lp-pb-grid");
    if (!grid) return;
    const tiles = Array.from(grid.querySelectorAll<HTMLElement>(".lp-pb"));
    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      if (!last) return;
      const g = grid.getBoundingClientRect();
      const m = 90;
      const inside = last.clientX > g.left - m && last.clientX < g.right + m && last.clientY > g.top - m && last.clientY < g.bottom + m;
      grid.style.setProperty("--on", inside ? "1" : "0");
      if (!inside) return;
      for (const t of tiles) {
        const r = t.getBoundingClientRect();
        t.style.setProperty("--mx", `${last.clientX - r.left}px`);
        t.style.setProperty("--my", `${last.clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => grid.style.setProperty("--on", "0");

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
