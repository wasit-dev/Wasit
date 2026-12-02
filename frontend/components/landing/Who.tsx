"use client";

import { useState } from "react";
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
  const sel = ((rot % 3) + 3) % 3;
  const pick = (n: number) => setRot(rot + (((n - sel + 4) % 3) - 1));
  const base = ((rot % 6) + 6) % 6;

  return (
    <div className="lp-who">
      <div className="lp-who-text">
        <h2 className="serif" data-rv="rise">Built for the people building what&rsquo;s next.</h2>
        <p className="lp-who-lead" data-rv="rise">Tools for developers, AI systems, and teams building the next generation of digital services.</p>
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
  );
}
