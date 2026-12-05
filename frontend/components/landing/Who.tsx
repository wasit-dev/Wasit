"use client";

import { useEffect, useRef, useState } from "react";
import { LineReveal } from "./LineReveal";
import { ART_AGENT, ART_PR, ART_X402 } from "./art";

const ITEMS = [
  { title: "Developers & Builders", body: "Build and validate payment-enabled services with confidence, from integration to settlement.", art: ART_X402 },
  { title: "AI & Agent Platforms", body: "Evaluate how autonomous agents interact with payment-enabled services across different scenarios.", art: ART_AGENT },
  { title: "Businesses & Teams", body: "Integrate automated payment verification into development workflows and catch issues before release.", art: ART_PR },
];

/**
 * "Who we build for": three numbered items and a 3D prism of six faces
 * (the three illustrations twice) that turns to the chosen item. Clicking
 * an item turns the prism by the shortest way round. The prism geometry
 * (72 degrees apart, translateZ in container-query width) is the canvas's.
 */
export function Who() {
  const [rot, setRot] = useState(0);
  const [pinned, setPinned] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const sel = ((rot % 3) + 3) % 3;
  const base = ((rot % 6) + 6) % 6;

  // Wide screens without reduced motion: the section is pinned and the
  // prism follows the scroll, one item per third of the track, so the
  // page does not move on until the last item has been shown.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    const apply = () => setPinned(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      setRot(Math.min(ITEMS.length - 1, Math.floor(p * ITEMS.length)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pinned]);

  const pick = (n: number) => {
    const el = track.current;
    if (pinned && el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + (n / ITEMS.length + 0.01) * span, behavior: "smooth" });
    } else {
      setRot(rot + (((n - sel + 4) % 3) - 1));
    }
  };

  return (
    <div ref={track} className={pinned ? "lp-who-track" : undefined}>
    <div className={pinned ? "lp-who-sticky" : undefined}>
    <p className="lp-eyebrow" data-rv="fade">Who we build for</p>
    <div className="lp-who">
      <div className="lp-who-text">
        <h2 className="serif" data-rv="rise">Built for the people building what&rsquo;s next.</h2>
        <LineReveal className="lp-who-lead" text="Tools for developers, AI systems, and teams building the next generation of digital services." />
        <div className="lp-who-list" data-rv-group data-rv="fade">
          {ITEMS.map((it, i) => (
            <button key={it.title} type="button" className="lp-who-item" aria-pressed={sel === i} onClick={() => pick(i)}>
              <span className="lp-who-n">{i + 1}</span>
              <span className="lp-who-t">
                <span className="lp-who-title">{it.title}</span>
                <span className="lp-who-desc">{it.body}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="lp-who-stage" data-rv="fade">
        <div className="lp-persp">
          <div className="lp-prism">
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const r = ((i - base + 9) % 6) - 3;
              const a = Math.abs(r);
              return (
                <div
                  key={i}
                  className="lp-face"
                  aria-hidden={r !== 0}
                  style={{ transform: `rotateX(${r * 72}deg) translateZ(57.6cqw)`, opacity: a === 0 ? 1 : a === 1 ? 0.9 : 0, filter: `blur(${a === 0 ? 0 : 1.3}px)` }}
                >
                  <div className="lp-face-in" dangerouslySetInnerHTML={{ __html: ITEMS[i % 3].art }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
    </div>
    </div>
  );
}
