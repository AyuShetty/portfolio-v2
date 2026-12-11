"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, ArrowUpRight } from "lucide-react";
import { audioEngine } from "@/lib/audio";

interface PreloaderProps {
  onComplete: () => void;
}

const TELEMETRY_LINES = [
  "ALLOCATING WEBGL2 STAGE...",
  "COMPILING LIQUID TITANIUM SHADERS...",
  "CALIBRATING FRESNEL STUDIO LIGHTING...",
  "SYNCING ARCHITECTURAL MOTION BUS...",
  "ATELIER READY // ENTER",
];

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "revealing" | "done">(
    "loading"
  );
  const completedRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerReveal = useCallback((withSound: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;

    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    if (withSound) {
      audioEngine.enable();
    } else {
      audioEngine.playClickHarmonic();
    }

    setPhase("revealing");
    revealTimerRef.current = window.setTimeout(() => {
      setPhase("done");
      onCompleteRef.current();
    }, 780);
  }, []);

  useEffect(() => {
    if (completedRef.current) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 1350;

    const tick = (now: number) => {
      if (completedRef.current) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Fast-out telemetry easing curve
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.min(100, Math.round(eased * 100));
      setProgress(nextVal);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPhase("ready");
        autoTimerRef.current = window.setTimeout(() => {
          triggerReveal(false);
        }, 1200);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
      }
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [triggerReveal]);

  if (phase === "done") return null;

  const statusIdx = Math.min(
    TELEMETRY_LINES.length - 1,
    Math.floor((progress / 100) * (TELEMETRY_LINES.length - 1))
  );

  const formattedCounter = progress.toString().padStart(2, "0");

  return (
    <div
      aria-label="Loading AYU.OS portfolio stage"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090B] px-6 py-8 md:px-12 md:py-10 select-none"
      style={{
        clipPath:
          phase === "revealing"
            ? "inset(0 0 100% 0)"
            : "inset(0 0 0% 0)",
        transition: "clip-path 0.78s cubic-bezier(0.76, 0, 0.24, 1)",
      }}
    >
      {/* Subtle telemetry grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Top Editorial Header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C89B6E] animate-pulse" />
          <span className="text-[#F4F1EA] font-medium">
            AYUSH SHETTY // ATELIER STAGE
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-zinc-500">
          <span>EDITION 02</span>
          <span>12.9716° N / 77.5946° E</span>
        </div>
      </div>

      {/* Center Kinetic Counter */}
      <div className="relative z-10 flex flex-col items-start justify-center my-auto">
        <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#D6B48C]">
          <span>CRAFT &amp; OBSESSION</span>
          <span className="text-zinc-600">/</span>
          <span className="font-serif italic normal-case tracking-normal text-base text-[#F4F1EA]/90">
            Initializing
          </span>
        </div>

        <div className="flex items-baseline gap-4">
          <span
            className="font-display text-[22vw] sm:text-[15vw] md:text-[11rem] font-extrabold leading-[0.85] tracking-[-0.05em] text-[#F4F1EA] tabular-nums"
          >
            {formattedCounter}
          </span>
          <span className="font-serif italic text-3xl md:text-5xl text-[#D6B48C]">
            %
          </span>
        </div>

        {/* Precision progress bar */}
        <div className="mt-8 w-full max-w-xl">
          <div className="h-[1px] w-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full bg-[#D6B48C] transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-zinc-400">
            <span>{TELEMETRY_LINES[statusIdx]}</span>
            <span className="text-zinc-500">[{progress}/100]</span>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Entry Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <div className="font-mono text-[11px] tracking-[0.15em] text-zinc-500">
          REAL-TIME WEBGL &amp; ARCHITECTURAL SYSTEMS
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => triggerReveal(false)}
            className="group flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/80 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-white/25 hover:text-[#F4F1EA] cursor-pointer"
          >
            <VolumeX className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-300" />
            <span>{phase === "ready" ? "ENTER SILENT" : "SKIP"}</span>
          </button>

          <button
            type="button"
            onClick={() => triggerReveal(true)}
            className="group flex items-center gap-2 rounded-full bg-[#F4F1EA] px-5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#09090B] transition-transform duration-200 hover:scale-[1.02] hover:bg-[#D6B48C] active:scale-[0.98] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>ENTER WITH SOUND</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
