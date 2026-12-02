"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Paragraph that rises in line by line (the "lines, rise" preset of React
 * Bits' text Scroll Reveal: stagger 0.12 s, duration 0.9 s, no blur, base
 * opacity 0). The text is measured word by word to find the line breaks,
 * so it re-flows on resize. Without JavaScript, or with reduced motion,
 * the paragraph is plain text.
 */
export function LineReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [width, setWidth] = useState(0);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Measure: while `lines` is null the words are spans, and the ones that
  // share an offsetTop are one line.
  useLayoutEffect(() => {
    if (reduced || lines) return;
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    const out: string[] = [];
    let top = -1;
    for (const w of words) {
      if (w.offsetTop !== top) {
        out.push("");
        top = w.offsetTop;
      }
      out[out.length - 1] += (out[out.length - 1] ? " " : "") + (w.textContent ?? "").trim();
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (out.length) setLines(out);
  }, [lines, reduced, width]);

  // Re-flow when the width changes.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let last = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - last) > 1) {
        last = el.clientWidth;
        setLines(null);
        setWidth(last);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [reduced]);

  // Reveal once, when the paragraph is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        // Plays again each time the paragraph comes back into view.
        if (e.intersectionRatio >= 0.2) setShown(true);
        else if (!e.isIntersecting) setShown(false);
      },
      { threshold: [0, 0.2] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <p ref={ref} className={className} aria-label={text}>
      {lines && !reduced
        ? lines.map((l, i) => (
            <span key={i} className="lp-line" aria-hidden="true">
              <span className={`lp-line-in${shown ? " is-in" : ""}`} style={{ transitionDelay: `${(i * 0.12).toFixed(2)}s` }}>
                {l}
              </span>
            </span>
          ))
        : text.split(" ").map((w, i, a) => (
            <span key={i} data-w="">
              {w}
              {i < a.length - 1 ? " " : ""}
            </span>
          ))}
    </p>
  );
}
