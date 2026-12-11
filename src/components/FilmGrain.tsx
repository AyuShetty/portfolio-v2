"use client";

import { useEffect, useState } from "react";

export function FilmGrain() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch =
      window.matchMedia?.("(pointer: coarse)").matches ||
      (window.matchMedia?.("(hover: none)").matches &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));
    const ua = navigator.userAgent;
    const isSafari =
      /Safari/i.test(ua) &&
      !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);

    if (!isTouch && !isSafari) {
      const id = window.requestAnimationFrame(() => setEnabled(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, []);

  if (!enabled) return null;

  return <div aria-hidden="true" className="film-grain fixed inset-0 z-[65]" />;
}
