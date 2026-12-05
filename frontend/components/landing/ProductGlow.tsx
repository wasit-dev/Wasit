"use client";

import { useEffect } from "react";

/**
 * The pointer's light on the product bento: each tile's border glows around
 * the point under the pointer, and the nearer the pointer is to a tile the
 * brighter and thicker that glow gets; a tile out of reach stays dark. It only
 * sets CSS variables on each tile (--near from 0 to 1, --mx, --my); the look
 * is in landing.css. Skipped for reduced motion and touch-only devices.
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

    const RADIUS = 230; // how far from a tile's edge the pointer still reaches it

    const apply = () => {
      frame = 0;
      if (!last) return;
      const x = last.clientX;
      const y = last.clientY;
      for (const t of tiles) {
        const r = t.getBoundingClientRect();
        // Distance from the pointer to the tile (0 when the pointer is inside it).
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS);
        t.style.setProperty("--near", near.toFixed(3));
        t.style.setProperty("--mx", `${x - r.left}px`);
        t.style.setProperty("--my", `${y - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => tiles.forEach((t) => t.style.setProperty("--near", "0"));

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
