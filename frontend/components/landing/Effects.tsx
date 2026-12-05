"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for the landing page. The look follows React Bits'
 * Animated Content (rise, fade, blur, zoom; one easing, 0.8 s, stagger
 * 0.08 s, replaying on scroll up and down) but is done with one IntersectionObserver and CSS
 * transitions, so no animation library is shipped.
 *
 * - `data-rv="rise|fade|blur|zoom"` marks an element.
 * - `data-rv-group` on a parent staggers its `[data-rv]` children; with
 *   `data-rv-from="center"` the stagger runs outward from the middle.
 *
 * Content is never hidden before this runs: the hidden state applies only
 * under html[data-rv="on"], set here after anything already on screen is
 * marked shown. No script, or reduced motion, means everything is visible.
 */
export function Effects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const STEP = 0.08;

    for (const group of Array.from(document.querySelectorAll<HTMLElement>("[data-rv-group]"))) {
      const kids = Array.from(group.querySelectorAll<HTMLElement>(":scope > [data-rv]"));
      const mid = (kids.length - 1) / 2;
      kids.forEach((el, i) => {
        const n = group.dataset.rvFrom === "center" ? Math.abs(i - mid) : i;
        el.style.setProperty("--rv-d", `${(n * STEP).toFixed(2)}s`);
      });
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-rv]"));
    for (const el of els) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) el.classList.add("is-in");
    }
    root.dataset.rv = "on";

    // Not "once": an element is shown while it is on screen and reset when it
    // has left, so the reveal plays again on the way back up as well.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.1) e.target.classList.add("is-in");
          else if (!e.isIntersecting) e.target.classList.remove("is-in");
        }
      },
      { threshold: [0, 0.1] },
    );
    for (const el of els) io.observe(el);

    return () => {
      io.disconnect();
      delete root.dataset.rv;
    };
  }, []);
  return null;
}
