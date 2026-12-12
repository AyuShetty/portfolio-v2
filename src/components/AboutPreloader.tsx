"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { audioEngine } from "@/lib/audio";

interface AboutPreloaderProps {
  onComplete?: () => void;
}

const ARCHIVE_LINES = [
  "OPENING LIFE SPIRAL ARCHIVE...",
  "MOUNTING 47 MEMORY FRAGMENTS...",
  "CALIBRATING 3D VORTEX GEOMETRY...",
  "READY // BEYOND THE CODE",
];

export function AboutPreloader({ onComplete }: AboutPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "revealing" | "done">(
    "loading"
  );
  const completedRef = useRef(false);
  const revealTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerReveal = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;

    setPhase("revealing");
    revealTimerRef.current = window.setTimeout(() => {
      setPhase("done");
      onCompleteRef.current?.();
    }, 660);
  }, []);

  useEffect(() => {
    if (completedRef.current) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 1100;

    const tick = (now: number) => {
      if (completedRef.current) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.min(100, Math.round(eased * 100));
      setProgress(nextVal);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        triggerReveal();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [triggerReveal]);

  if (phase === "done") return null;

  const statusIdx = Math.min(
    ARCHIVE_LINES.length - 1,
    Math.floor((progress / 100) * (ARCHIVE_LINES.length - 1))
  );

  const formattedCounter = progress.toString().padStart(2, "0");

  return (
    <div
      data-about-preloader="true"
      aria-label="Entering Beyond the Code"
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#06070A] px-6 py-8 md:px-12 md:py-10 select-none"
      style={{
        clipPath:
          phase === "revealing"
            ? "inset(0 0 100% 0)"
            : "inset(0 0 0% 0)",
        transition: "clip-path 0.66s cubic-bezier(0.76, 0, 0.24, 1)",
      }}
    >
      {/* Subtle obsidian architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(214,180,140,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(214,180,140,0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Ambient radial copper warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(200, 155, 110, 0.08) 0%, transparent 60%)",
        }}
      />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-zinc-400">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-3.5 w-3.5 text-[#D6B48C]" />
          <span className="text-[#F4F1EA] font-medium">
            ENTERING // BEYOND THE CODE
          </span>
        </div>
        <span className="hidden sm:inline text-zinc-500">
          CHAPTER 02 · LIFE ARCHIVE
        </span>
      </div>

      {/* Center Kinetic Counter */}
      <div className="relative z-10 my-auto flex flex-col items-start justify-center">
        <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#D6B48C]">
          <span>AYUSH SHETTY</span>
          <span className="text-zinc-600">/</span>
          <span className="font-serif italic normal-case tracking-normal text-base text-[#F4F1EA]/90">
            Beyond the Code
          </span>
        </div>

        <div className="flex items-baseline gap-4">
          <span className="font-display text-[22vw] font-extrabold leading-[0.85] tracking-[-0.05em] text-[#F4F1EA] tabular-nums sm:text-[15vw] md:text-[11rem]">
            {formattedCounter}
          </span>
          <span className="font-serif italic text-3xl text-[#D6B48C] md:text-5xl">
            %
          </span>
        </div>

        <div className="mt-8 w-full max-w-xl">
          <div className="h-[1px] w-full overflow-hidden bg-white/[0.08]">
            <div
              className="h-full bg-[#D6B48C] transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-zinc-400">
            <span>{ARCHIVE_LINES[statusIdx]}</span>
            <span className="text-[#D6B48C]">[{formattedCounter}/100]</span>
          </div>
        </div>
      </div>

      {/* Bottom Strip */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <span className="font-mono text-[10.5px] tracking-[0.18em] text-zinc-500">
          12.9716° N · BENGALURU · COASTAL KARNATAKA
        </span>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClickHarmonic();
            triggerReveal();
          }}
          className="rounded-full border border-white/[0.12] bg-[#0B0D14]/80 px-4 py-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C] cursor-pointer"
        >
          SKIP
        </button>
      </div>
    </div>
  );
}
