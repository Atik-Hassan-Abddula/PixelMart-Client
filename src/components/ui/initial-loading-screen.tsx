"use client";

import { useEffect, useState } from "react";

export function InitialLoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showMs = reduceMotion ? 120 : 650;
    const fadeMs = reduceMotion ? 80 : 220;

    const fadeTimer = window.setTimeout(() => setHiding(true), showMs);
    const removeTimer = window.setTimeout(() => setVisible(false), showMs + fadeMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-background transition-opacity duration-200 ${
        hiding ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24">
          <span className="pm-loader-ring absolute inset-0 rounded-full" />
          <span className="pm-loader-ring pm-loader-ring-inner absolute inset-[7px] rounded-full" />
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-sm sm:h-12 sm:w-12">
            <span className="text-lg font-bold tracking-tight sm:text-xl">P</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium tracking-[0.18em] text-muted-2">
          <span className="h-px w-5 bg-border" />
          <span>PIXELMART</span>
          <span className="h-px w-5 bg-border" />
        </div>
      </div>
    </div>
  );
}
