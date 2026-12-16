"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { getIstAmbientTone, type AmbientTone } from "@/lib/themes";
import { audioEngine } from "@/lib/audio";

export function GlobalThemeProvider() {
  const pathname = usePathname();
  const [tone, setTone] = useState<AmbientTone>("night");

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      let initial: AmbientTone = getIstAmbientTone();
      try {
        const saved = window.localStorage.getItem("ayu-ambient-tone");
        if (saved === "day" || saved === "night") {
          initial = saved;
        }
      } catch {
        // Ignore storage errors
      }
      setTone(initial);
      document.documentElement.dataset.ambientTone = initial;
    });

    const onSync = (e: Event) => {
      const next = (e as CustomEvent<AmbientTone>).detail;
      if (next === "day" || next === "night") {
        setTone(next);
        document.documentElement.dataset.ambientTone = next;
      }
    };

    window.addEventListener("ayu:ambient-tone", onSync);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("ayu:ambient-tone", onSync);
    };
  }, []);

  const toggleTone = () => {
    audioEngine.playClickHarmonic();
    const next: AmbientTone = tone === "day" ? "night" : "day";
    setTone(next);
    document.documentElement.dataset.ambientTone = next;
    try {
      window.localStorage.setItem("ayu-ambient-tone", next);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("ayu:ambient-tone", { detail: next }));
  };

  // Home page already exposes DAY/NIGHT inside TelemetryHud
  if (pathname === "/") return null;

  return (
    <button
      type="button"
      data-cursor="TONE"
      onClick={toggleTone}
      aria-label={`Toggle site theme (currently ${tone})`}
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114]/90 px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F4F1EA] shadow-xl backdrop-blur-md transition-colors hover:border-[#C89B6E] cursor-pointer"
    >
      {tone === "day" ? (
        <Sun className="h-3.5 w-3.5 text-[#D6B48C]" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[#D6B48C]" />
      )}
      <span>{tone === "day" ? "DAY" : "NIGHT"}</span>
    </button>
  );
}
