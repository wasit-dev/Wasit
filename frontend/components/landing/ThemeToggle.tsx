"use client";

import { useEffect, useState } from "react";

const KEY = "wasit-theme";

/** Light/dark switch for the landing page. The saved choice is applied
 *  before first paint by THEME_SCRIPT (see app/page.tsx). */
export function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    // Reads the attribute THEME_SCRIPT already set, once, after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLight(document.documentElement.dataset.lpTheme === "light");
  }, []);

  function toggle() {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.dataset.lpTheme = "light";
    else delete document.documentElement.dataset.lpTheme;
    try {
      localStorage.setItem(KEY, next ? "light" : "dark");
    } catch {
      /* private mode: the choice just does not persist */
    }
  }

  return (
    <button type="button" className="lp-icon-btn" aria-label={light ? "Switch to dark theme" : "Switch to light theme"} onClick={toggle}>
      {light ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

export const THEME_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.dataset.lpTheme="light"}catch(e){}`;
