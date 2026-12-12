"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/audio";

interface AboutPreloaderProps {
  onComplete?: () => void;
}

const FILM_FRAMES = [
  {
    src: "/images/ayush-portrait.jpeg",
    alt: "Ayush Shetty portrait",
    reelCode: "01A",
    location: "BENGALURU // PORTRAIT",
  },
  {
    src: "/images/ethglobal-stage.jpg",
    alt: "ETHGlobal stage",
    reelCode: "02A",
    location: "ETHGLOBAL // STAGE",
  },
  {
    src: "/images/hackathon-studio.jpeg",
    alt: "Hackathon studio build session",
    reelCode: "03A",
    location: "HACKATHON // STUDIO",
  },
  {
    src: "/images/life-02.webp",
    alt: "Life archive memory 02",
    reelCode: "04A",
    location: "COASTAL // TRANSIT",
  },
  {
    src: "/images/life-06.webp",
    alt: "Life archive memory 06",
    reelCode: "05A",
    location: "COHORT // FIELD NOTES",
  },
  {
    src: "/images/life-08.webp",
    alt: "Life archive memory 08",
    reelCode: "06A",
    location: "ATELIER // AFTER HOURS",
  },
  {
    src: "/images/bengaluru-night.jpeg",
    alt: "Bengaluru night skyline",
    reelCode: "07A",
    location: "BENGALURU // NIGHTS",
  },
];

const FRAME_DURATION_MS = 160;
const SPROCKET_TICKS = Array.from({ length: 14 }, (_, idx) => idx);

export function AboutPreloader({ onComplete }: AboutPreloaderProps) {
  const [frameIdx, setFrameIdx] = useState(0);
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
    }, 380);
  }, []);

  useEffect(() => {
    if (completedRef.current) return;

    let rafId = 0;
    const start = performance.now();
    const totalMontageMs = FILM_FRAMES.length * FRAME_DURATION_MS;

    const tick = (now: number) => {
      if (completedRef.current) return;
      const elapsed = now - start;
      const nextIdx = Math.min(
        FILM_FRAMES.length - 1,
        Math.floor(elapsed / FRAME_DURATION_MS)
      );
      setFrameIdx((prev) => (prev === nextIdx ? prev : nextIdx));

      if (elapsed < totalMontageMs) {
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

  const isRevealing = phase === "revealing";
  const activeFrame = FILM_FRAMES[frameIdx];
  const formattedFrame = String(frameIdx + 1).padStart(2, "0");
  const totalFrames = String(FILM_FRAMES.length).padStart(2, "0");

  return (
    <div
      data-about-preloader="35mm-montage"
      aria-label="Entering Beyond the Code"
      className={`fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden bg-[#06070A] px-5 py-7 md:px-12 md:py-10 select-none ${
        isRevealing ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{
        opacity: isRevealing ? 0 : 1,
        transition: "opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "opacity",
      }}
    >
      {/* Subtle obsidian contact-sheet vignette (pure gradient, zero backdrop-blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(200, 155, 110, 0.09) 0%, rgba(6, 7, 10, 0.96) 68%)",
        }}
      />

      {/* Top 35mm Film Strip Metadata Header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[10.5px] tracking-[0.22em] text-zinc-400">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
          <span className="text-[#F4F1EA] font-medium">
            35MM MEMORY REEL // CONTACT SHEET
          </span>
        </div>
        <span className="hidden sm:inline text-zinc-500">
          KODAK PORTRA 400 · 47 VORTEX FRAGMENTS
        </span>
      </div>

      {/* Center 35mm Film-Frame Viewfinder + Editorial Title */}
      <div
        className="relative z-10 my-auto flex flex-col items-center justify-center"
        style={{
          transform: isRevealing ? "scale(1.18)" : "scale(1)",
          opacity: isRevealing ? 0 : 1,
          transition:
            "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform, opacity",
        }}
      >
        {/* Outer 35mm Film Strip Housing */}
        <div className="relative w-[min(88vw,560px)] rounded-sm border border-white/[0.1] bg-[#0B0C10] px-3 py-2.5 shadow-2xl">
          {/* Top Film Sprocket Ticks */}
          <div
            aria-hidden="true"
            className="mb-2 flex items-center justify-between px-1"
          >
            <div className="flex items-center gap-2">
              {SPROCKET_TICKS.map((tick) => (
                <span
                  key={`top-${tick}`}
                  className="block h-2 w-3 rounded-[1px] border border-white/[0.08] bg-[#050608]"
                />
              ))}
            </div>
            <span className="hidden sm:inline font-mono text-[9px] tracking-[0.22em] text-[#C89B6E]/80">
              {activeFrame.reelCode}
            </span>
          </div>

          {/* Centered 35mm Frame Window */}
          <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#08090C]">
            {/* Stacked 7 Preloaded Images (Instant GPU Opacity Flash) */}
            {FILM_FRAMES.map((frame, idx) => {
              const isActive = idx === frameIdx;
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={frame.src}
                  src={frame.src}
                  alt={frame.alt}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? "scale(1)" : "scale(1.03)",
                    transition: "opacity 70ms linear, transform 160ms ease-out",
                    willChange: "opacity, transform",
                  }}
                />
              );
            })}

            {/* Contrast Scrim for Editorial Typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,7,10,0.45) 0%, rgba(6,7,10,0.08) 42%, rgba(6,7,10,0.78) 100%)",
              }}
            />

            {/* Warm Copper Corner Reticles */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-[1.5px] border-t-[1.5px] border-[#D6B48C]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-[1.5px] border-t-[1.5px] border-[#D6B48C]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-[1.5px] border-l-[1.5px] border-[#D6B48C]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-[1.5px] border-r-[1.5px] border-[#D6B48C]"
            />

            {/* Center Viewfinder Crosshair */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <div className="h-5 w-px bg-[#D6B48C]/45 mx-auto" />
              <div className="-mt-[10.5px] h-px w-5 bg-[#D6B48C]/45" />
            </div>

            {/* Top Viewfinder HUD: Live FRAME 01 / 07 Counter */}
            <div className="absolute inset-x-5 top-4 z-10 flex items-center justify-between font-mono text-[10.5px] tracking-[0.2em]">
              <span
                data-about-frame-counter="true"
                className="rounded-sm bg-[#06070A]/85 px-2 py-0.5 text-[#F4F1EA] tabular-nums border border-white/[0.1]"
              >
                FRAME {formattedFrame} / {totalFrames}
              </span>
              <span className="rounded-sm bg-[#06070A]/85 px-2 py-0.5 text-[#D6B48C] border border-[#D6B48C]/25">
                {activeFrame.location}
              </span>
            </div>

            {/* Bottom Frame Telemetry Stamp */}
            <div className="absolute inset-x-5 bottom-3.5 z-10 flex items-center justify-between font-mono text-[9.5px] tracking-[0.22em] text-zinc-300/90">
              <span>SHUTTER 1/250S</span>
              <span>ISO 400 · f/1.8</span>
            </div>
          </div>

          {/* Bottom Film Sprocket Ticks + Contact Progress Strip */}
          <div className="mt-2 flex items-center justify-between px-1">
            <div aria-hidden="true" className="flex items-center gap-2">
              {SPROCKET_TICKS.map((tick) => (
                <span
                  key={`bot-${tick}`}
                  className="block h-2 w-3 rounded-[1px] border border-white/[0.08] bg-[#050608]"
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              {FILM_FRAMES.map((frame, idx) => (
                <span
                  key={frame.reelCode}
                  className="block h-1 w-3 rounded-full transition-colors duration-100"
                  style={{
                    backgroundColor:
                      idx <= frameIdx ? "#D6B48C" : "rgba(255,255,255,0.14)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Giant Editorial Italic Instrument Serif Title */}
        <div className="relative z-20 -mt-5 md:-mt-7 flex flex-col items-center text-center">
          <h1
            className="font-serif italic text-[13vw] sm:text-[9.5vw] md:text-[5.25rem] lg:text-[6.25rem] font-normal leading-[0.9] tracking-[-0.02em] text-[#F4F1EA]"
            style={{
              textShadow: "0 8px 32px rgba(6, 7, 10, 0.95)",
            }}
          >
            Beyond the Code
          </h1>
          <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[0.28em] text-[#D6B48C]">
            AYUSH SHETTY · CHAPTER 02 · LIFE ARCHIVE
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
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
          className="rounded-full border border-white/[0.14] bg-[#0B0D14] px-4 py-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C] cursor-pointer"
        >
          SKIP
        </button>
      </div>
    </div>
  );
}
