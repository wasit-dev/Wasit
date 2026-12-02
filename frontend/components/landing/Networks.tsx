"use client";

import { useEffect, useRef, useState } from "react";

const ARROW = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

const NETS = [
  { name: "Stellar", href: "https://stellar.org", host: "stellar.org", desc: "An open network for moving money and issuing assets." },
  { name: "Base", href: "https://base.org", host: "base.org", desc: "An Ethereum layer-2 network built on the OP Stack." },
  { name: "Ethereum", href: "https://ethereum.org", host: "ethereum.org", desc: "A programmable blockchain that runs smart contracts." },
  { name: "Solana", href: "https://solana.com", host: "solana.com", desc: "A high-throughput layer-1 blockchain for onchain apps." },
];

function Logo({ name }: { name: string }) {
  /* eslint-disable @next/next/no-img-element */
  if (name === "Stellar")
    return (
      <>
        <img className="only-dark" src="/landing/stellar-white.png" alt="Stellar" style={{ height: 52, width: "auto" }} />
        <img className="only-light" src="/landing/stellar-black.png" alt="Stellar" style={{ height: 52, width: "auto" }} />
      </>
    );
  if (name === "Base")
    return (
      <>
        <img className="only-dark" src="/landing/base-dark.svg" alt="Base" />
        <img className="only-light" src="/landing/base-light.svg" alt="Base" />
      </>
    );
  if (name === "Solana")
    return (
      <>
        <img className="only-dark sol" src="/landing/solana-dark.svg" alt="Solana" />
        <img className="only-light sol" src="/landing/solana-light.svg" alt="Solana" />
      </>
    );
  return (
    <span className="lp-eth">
      <img src="/landing/eth.svg" alt="" />
      Ethereum
    </span>
  );
}

/** The four networks, two per page. Cards zoom in from the centre
 *  (React Bits "zoom" preset) when the block scrolls into view and on
 *  every page change. */
export function Networks() {
  const [page, setPage] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.15) setSeen(true);
        else if (!e.isIntersecting) setSeen(false);
      },
      { threshold: [0, 0.15] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const flip = () => setPage((p) => (p + 1) % 2);
  const shown = NETS.slice(page * 2, page * 2 + 2);

  return (
    <div ref={ref} className={`lp-net${seen ? " lp-net-in" : ""}`}>
      <div className="lp-eco-h">
        <span>Networks</span>
        <span className="lp-slider-ctl">
          <button type="button" className="lp-round" aria-label="Previous networks" onClick={flip}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="lp-round" aria-label="Next networks" onClick={flip}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </span>
      </div>
      <div className="lp-cards" key={page}>
        {shown.map((n, i) => (
          <a key={n.name} className="lp-card" href={n.href} target="_blank" rel="noreferrer noopener" style={{ ["--zd" as string]: `${(i === 0 ? 0.04 : 0.04)}s` }}>
            <span className="lp-card-logo"><Logo name={n.name} /></span>
            <span className="lp-card-desc">{n.desc}</span>
            <span className="lp-card-url">{n.host}{ARROW}</span>
          </a>
        ))}
      </div>
      <div className="lp-dots" aria-hidden="true">
        <span className="lp-dot" data-on={page === 0 ? 1 : 0} />
        <span className="lp-dot" data-on={page === 1 ? 1 : 0} />
      </div>
    </div>
  );
}
