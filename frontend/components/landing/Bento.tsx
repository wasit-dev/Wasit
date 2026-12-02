"use client";

import { useEffect } from "react";

/**
 * Hover effect for the landing cards, after React Bits' Magic Bento: a blue
 * spotlight that follows the pointer inside the card, a glowing border that
 * follows it too, drifting particles while the pointer is over the card, and
 * a click ripple. Done with one set of delegated listeners, CSS variables and
 * the Web Animations API, so no animation library is shipped (the original
 * uses GSAP). Cards opt in by matching SELECTOR; the look lives in landing.css.
 *
 * Skipped for reduced motion and for touch-only devices.
 */
const SELECTOR = ".lp-card, .lp-dev-card";
const PARTICLES = 12;

export function Bento() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const live = new WeakMap<HTMLElement, HTMLElement[]>();
    const timers = new WeakMap<HTMLElement, number[]>();

    const cardOf = (t: EventTarget | null) => (t instanceof Element ? (t.closest(SELECTOR) as HTMLElement | null) : null);

    const spawn = (card: HTMLElement) => {
      const r = card.getBoundingClientRect();
      const list: HTMLElement[] = [];
      const ts: number[] = [];
      for (let i = 0; i < PARTICLES; i++) {
        ts.push(
          window.setTimeout(() => {
            const p = document.createElement("span");
            p.className = "lp-bento-p";
            const size = 2 + Math.random() * 3;
            p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * r.width}px;top:${Math.random() * r.height}px`;
            card.appendChild(p);
            list.push(p);
            p.animate(
              [
                { opacity: 0, transform: "translate(0,0) scale(0.4)" },
                { opacity: 1, transform: "translate(0,0) scale(1)", offset: 0.2 },
                { opacity: 0.9, transform: `translate(${(Math.random() - 0.5) * 70}px,${(Math.random() - 0.5) * 70}px) scale(1)`, offset: 0.7 },
                { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 90}px,${-20 - Math.random() * 50}px) scale(0.5)` },
              ],
              { duration: 2200 + Math.random() * 1600, iterations: Infinity, easing: "ease-in-out" },
            );
          }, i * 90),
        );
      }
      live.set(card, list);
      timers.set(card, ts);
    };

    const clear = (card: HTMLElement) => {
      (timers.get(card) ?? []).forEach((t) => window.clearTimeout(t));
      (live.get(card) ?? []).forEach((p) => {
        const a = p.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
        a.onfinish = () => p.remove();
      });
      live.delete(card);
      timers.delete(card);
    };

    const onMove = (e: PointerEvent) => {
      const card = cardOf(e.target);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const onOver = (e: PointerEvent) => {
      const card = cardOf(e.target);
      if (!card || card.contains(e.relatedTarget as Node | null)) return;
      card.style.setProperty("--gi", "1");
      spawn(card);
    };
    const onOut = (e: PointerEvent) => {
      const card = cardOf(e.target);
      if (!card || card.contains(e.relatedTarget as Node | null)) return;
      card.style.setProperty("--gi", "0");
      clear(card);
    };
    const onClick = (e: MouseEvent) => {
      const card = cardOf(e.target);
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const d = Math.max(x, r.width - x, y, r.height - y) * 2;
      const rip = document.createElement("span");
      rip.className = "lp-bento-rip";
      rip.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
      card.appendChild(rip);
      const a = rip.animate([{ transform: "scale(0)", opacity: 1 }, { transform: "scale(1)", opacity: 0 }], { duration: 750, easing: "ease-out" });
      a.onfinish = () => rip.remove();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
