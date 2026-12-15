"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, ArrowUpRight } from "lucide-react";
import { audioEngine } from "@/lib/audio";

const HOME_PRELOADER_SEEN_KEY = "ayu_home_preloader_seen";

interface PreloaderProps {
  onRevealStart?: () => void;
  onComplete: () => void;
}

const BOOT_DURATION_MS = 1400;
const FINISH_RAMP_MS = 220;
const READINESS_SAFETY_CAP_MS = 3500;

const TELEMETRY_LINES = [
  "ALLOCATING WEBGL2 STAGE...",
  "COMPILING LIQUID TITANIUM SHADERS...",
  "CALIBRATING FRESNEL STUDIO LIGHTING...",
  "SYNCING ARCHITECTURAL MOTION BUS...",
  "ATELIER READY // ENTER",
];

const EQ_BARS = [
  { duration: "0.78s", delay: "0.00s", baseScale: 0.55 },
  { duration: "0.94s", delay: "0.12s", baseScale: 0.85 },
  { duration: "0.72s", delay: "0.24s", baseScale: 0.65 },
  { duration: "1.06s", delay: "0.08s", baseScale: 1.0 },
  { duration: "0.84s", delay: "0.31s", baseScale: 0.72 },
  { duration: "0.92s", delay: "0.18s", baseScale: 0.92 },
  { duration: "0.76s", delay: "0.42s", baseScale: 0.62 },
  { duration: "1.02s", delay: "0.15s", baseScale: 0.96 },
  { duration: "0.88s", delay: "0.27s", baseScale: 0.78 },
  { duration: "0.74s", delay: "0.05s", baseScale: 0.58 },
  { duration: "0.98s", delay: "0.36s", baseScale: 0.88 },
  { duration: "0.82s", delay: "0.21s", baseScale: 0.68 },
];

const ASTROLABE_TICKS = Array.from({ length: 36 }, (_, idx) => {
  const angle = (idx * 10 * Math.PI) / 180;
  const isMajor = idx % 3 === 0;
  const rInner = isMajor ? 244 : 250;
  const rOuter = 258;
  return {
    id: idx,
    isMajor,
    x1: (300 + Math.cos(angle) * rInner).toFixed(2),
    y1: (300 + Math.sin(angle) * rInner).toFixed(2),
    x2: (300 + Math.cos(angle) * rOuter).toFixed(2),
    y2: (300 + Math.sin(angle) * rOuter).toFixed(2),
  };
});

export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "revealing" | "done">(
    "loading"
  );
  const completedRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
  }, [onRevealStart]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerReveal = useCallback((withSound: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;

    try {
      window.sessionStorage.setItem(HOME_PRELOADER_SEEN_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted contexts
    }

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
    onRevealStartRef.current?.();
    revealTimerRef.current = window.setTimeout(() => {
      setPhase("done");
      onCompleteRef.current();
    }, 780);
  }, []);

  useEffect(() => {
    if (completedRef.current) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(HOME_PRELOADER_SEEN_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      const skipRafId = window.requestAnimationFrame(() => {
        if (completedRef.current) return;
        completedRef.current = true;
        setPhase("done");
        onRevealStartRef.current?.();
        onCompleteRef.current();
      });
      return () => {
        window.cancelAnimationFrame(skipRafId);
      };
    }

    let cancelled = false;
    let ready = false;
    let docComplete = document.readyState === "complete";
    let fontsComplete = false;

    const markReadyIfDone = () => {
      if (docComplete && fontsComplete) {
        ready = true;
      }
    };

    const onWindowLoad = () => {
      docComplete = true;
      markReadyIfDone();
    };

    if (!docComplete) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (cancelled) return;
          fontsComplete = true;
          markReadyIfDone();
        })
        .catch(() => {
          if (cancelled) return;
          fontsComplete = true;
          markReadyIfDone();
        });
    } else {
      fontsComplete = true;
      markReadyIfDone();
    }

    const safetyCapTimer = window.setTimeout(() => {
      ready = true;
    }, READINESS_SAFETY_CAP_MS);

    let rafId = 0;
    const start = performance.now();
    let displayedProgress = 0;
    let finishStart: number | null = null;
    let finishFrom = 94;

    const tick = (now: number) => {
      if (completedRef.current || cancelled) return;
      const elapsed = now - start;
      const t = Math.min(1, elapsed / BOOT_DURATION_MS);
      // Fast-out telemetry easing curve
      const eased = 1 - Math.pow(1 - t, 3);

      if (t < 1 || !ready) {
        // Hold visual progress around 92-96% until both boot sweep and real page/fonts are ready
        const holdTarget =
          t < 1
            ? Math.round(eased * 94)
            : Math.min(96, 94 + Math.floor((elapsed - BOOT_DURATION_MS) / 700));
        if (holdTarget > displayedProgress) {
          displayedProgress = holdTarget;
          setProgress(holdTarget);
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (finishStart === null) {
        finishStart = now;
        finishFrom = Math.max(92, Math.min(96, displayedProgress));
      }

      const finishT = Math.min(1, (now - finishStart) / FINISH_RAMP_MS);
      const nextVal = Math.min(
        100,
        Math.round(finishFrom + (100 - finishFrom) * (1 - Math.pow(1 - finishT, 2)))
      );
      if (nextVal !== displayedProgress) {
        displayedProgress = nextVal;
        setProgress(nextVal);
      }

      if (finishT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setPhase("ready");
        autoTimerRef.current = window.setTimeout(() => {
          triggerReveal(false);
        }, 1200);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", onWindowLoad);
      window.clearTimeout(safetyCapTimer);
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
      }
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [triggerReveal]);

  if (phase === "done") return null;

  const isRevealing = phase === "revealing";
  const statusIdx = Math.min(
    TELEMETRY_LINES.length - 1,
    Math.floor((progress / 100) * (TELEMETRY_LINES.length - 1))
  );
  const formattedCounter = progress.toString().padStart(2, "0");
  const fillInsetTop = Math.max(0, 100 - progress);

  return (
    <div
      data-preloader="liquid-titanium-aperture"
      aria-label="Loading AYU.OS portfolio stage"
      className={`fixed inset-0 z-50 overflow-hidden select-none ${
        isRevealing ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Top Obsidian Cinema Shutter */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-[#09090B] border-b border-[#D6B48C]/25"
        style={{
          transform: isRevealing ? "translateY(-100%)" : "translateY(0%)",
          transition: "transform 0.78s cubic-bezier(0.76, 0, 0.24, 1)",
          willChange: "transform",
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 100%, rgba(214, 180, 140, 0.08) 0%, transparent 60%)",
          }}
        />
      </div>

      {/* Bottom Obsidian Cinema Shutter */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-[#09090B] border-t border-white/[0.08]"
        style={{
          transform: isRevealing ? "translateY(100%)" : "translateY(0%)",
          transition: "transform 0.78s cubic-bezier(0.76, 0, 0.24, 1)",
          willChange: "transform",
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(200, 155, 110, 0.07) 0%, transparent 60%)",
          }}
        />
      </div>

      {/* Foreground Stage Content */}
      <div
        className="relative z-10 flex h-full flex-col justify-between px-6 py-8 md:px-12 md:py-10"
        style={{
          opacity: isRevealing ? 0 : 1,
          transform: isRevealing ? "scale(0.97)" : "scale(1)",
          transition:
            "opacity 0.34s ease-out, transform 0.52s cubic-bezier(0.76, 0, 0.24, 1)",
          willChange: "transform, opacity",
        }}
      >
        {/* Architectural Crosshairs & Scanning Copper Horizon Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Vertical & Horizontal Hairline Crosshairs */}
          <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/[0.05]" />
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/[0.05]" />

          {/* Center Reticle Marks */}
          <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 border border-[#D6B48C]/30 rounded-full" />

          {/* Scanning Copper Horizon Line */}
          <div
            className="animate-horizon-scan absolute inset-x-0 top-1/2 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(200, 155, 110, 0.18) 20%, rgba(214, 180, 140, 0.85) 50%, rgba(200, 155, 110, 0.18) 80%, transparent 100%)",
              boxShadow: "0 0 18px rgba(214, 180, 140, 0.35)",
              willChange: "transform, opacity",
            }}
          />

          {/* Rotating Concentric SVG Astrolabe / Orbital Titanium Rings */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              data-preloader-astrolabe="true"
              viewBox="0 0 600 600"
              className="h-[min(86vw,560px)] w-[min(86vw,560px)] opacity-80"
            >
              <defs>
                <linearGradient
                  id="titaniumRingGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="rgba(228,228,231,0.34)" />
                  <stop offset="50%" stopColor="rgba(214,180,140,0.52)" />
                  <stop offset="100%" stopColor="rgba(228,228,231,0.08)" />
                </linearGradient>
              </defs>

              {/* Outer Degree Ring (CW) */}
              <g
                className="animate-astrolabe-cw"
                style={{ transformOrigin: "300px 300px" }}
              >
                <circle
                  cx="300"
                  cy="300"
                  r="258"
                  fill="none"
                  stroke="rgba(228,228,231,0.10)"
                  strokeWidth="1"
                />
                {ASTROLABE_TICKS.map((tick) => (
                  <line
                    key={tick.id}
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke={
                      tick.isMajor
                        ? "rgba(214,180,140,0.45)"
                        : "rgba(244,241,234,0.14)"
                    }
                    strokeWidth={tick.isMajor ? "1.25" : "0.75"}
                  />
                ))}
              </g>

              {/* Orbital Titanium Dashed Ring (CCW) */}
              <g
                className="animate-astrolabe-ccw"
                style={{ transformOrigin: "300px 300px" }}
              >
                <circle
                  cx="300"
                  cy="300"
                  r="212"
                  fill="none"
                  stroke="url(#titaniumRingGrad)"
                  strokeWidth="1"
                  strokeDasharray="84 22 14 22"
                />
                <circle cx="300" cy="88" r="3" fill="#D6B48C" />
                <circle cx="300" cy="512" r="2.2" fill="#E4E4E7" opacity="0.6" />
              </g>

              {/* Copper Aperture Arc Ring (CW) */}
              <g
                className="animate-astrolabe-cw"
                style={{
                  transformOrigin: "300px 300px",
                  animationDuration: "20s",
                }}
              >
                <circle
                  cx="300"
                  cy="300"
                  r="164"
                  fill="none"
                  stroke="rgba(200,155,110,0.28)"
                  strokeWidth="1"
                  strokeDasharray="48 18 6 18"
                />
                <circle cx="464" cy="300" r="2.5" fill="#C89B6E" />
              </g>

              {/* Inner Precision Ring */}
              <circle
                cx="300"
                cy="300"
                r="116"
                fill="none"
                stroke="rgba(244,241,234,0.09)"
                strokeWidth="0.8"
                strokeDasharray="3 7"
              />
            </svg>
          </div>
        </div>

        {/* Top Editorial Header */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[11px] tracking-[0.2em] text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C89B6E] animate-pulse" />
            <span className="text-[#F4F1EA] font-medium">
              AYUSH SHETTY // LIQUID TITANIUM APERTURE
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-zinc-500">
            <span>EDITION 02</span>
            <span>12.9716° N / 77.5946° E</span>
          </div>
        </div>

        {/* Centerpiece: Giant Masked Editorial Typography + Progress Telemetry */}
        <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
          <div className="mb-4 flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.26em] text-[#D6B48C]">
            <span>CRAFT &amp; OBSESSION</span>
            <span className="text-zinc-600">/</span>
            <span className="font-serif italic normal-case tracking-normal text-base text-[#F4F1EA]/90">
              Atelier Stage
            </span>
          </div>

          {/* Masked Dual-Layer Editorial Title (00 -> 100% Rising Metallic Fill) */}
          <div className="relative inline-flex flex-col items-center">
            {/* Ghost Outline Layer */}
            <div aria-hidden="true" className="flex flex-col items-center">
              <span
                className="font-display text-[17vw] sm:text-[13vw] md:text-[8.2rem] lg:text-[9.4rem] font-extrabold uppercase leading-[0.84] tracking-[-0.045em]"
                style={{
                  WebkitTextStroke: "1px rgba(244, 241, 234, 0.22)",
                  color: "rgba(244, 241, 234, 0.03)",
                }}
              >
                AYUSH
              </span>
              <span
                className="-mt-2 md:-mt-4 font-serif italic text-[14vw] sm:text-[10.5vw] md:text-[6.8rem] lg:text-[7.8rem] font-normal leading-[0.88] tracking-[-0.02em]"
                style={{
                  WebkitTextStroke: "1px rgba(214, 180, 140, 0.28)",
                  color: "rgba(214, 180, 140, 0.03)",
                }}
              >
                Shetty
              </span>
            </div>

            {/* Rising Liquid Metallic Fill Layer */}
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center"
              style={{
                clipPath: `inset(${fillInsetTop}% 0 0 0)`,
              }}
            >
              <span
                className="font-display text-[17vw] sm:text-[13vw] md:text-[8.2rem] lg:text-[9.4rem] font-extrabold uppercase leading-[0.84] tracking-[-0.045em] bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #F4F1EA 0%, #E4E4E7 34%, #D6B48C 68%, #F4F1EA 100%)",
                }}
              >
                AYUSH
              </span>
              <span
                className="-mt-2 md:-mt-4 font-serif italic text-[14vw] sm:text-[10.5vw] md:text-[6.8rem] lg:text-[7.8rem] font-normal leading-[0.88] tracking-[-0.02em] bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, #F4F1EA 0%, #D6B48C 48%, #C89B6E 85%, #F4F1EA 100%)",
                }}
              >
                Shetty
              </span>
            </div>
          </div>

          {/* Precision Telemetry & Progress Strip */}
          <div className="mt-7 w-full max-w-md">
            <div className="mb-2.5 flex items-baseline justify-between font-mono text-[11px] tracking-[0.18em]">
              <span className="text-zinc-400 truncate pr-4">
                {TELEMETRY_LINES[statusIdx]}
              </span>
              <span className="shrink-0 text-[#F4F1EA] font-semibold tabular-nums">
                {formattedCounter}
                <span className="text-[#D6B48C]">%</span>
              </span>
            </div>
            <div className="h-[1px] w-full bg-white/[0.1] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C89B6E] via-[#D6B48C] to-[#F4F1EA]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Bar: 12-Bar Micro-Equalizer + Interactive Entry Controls */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <div className="flex items-center gap-4">
            {/* 12-Bar Micro-Equalizer / Telemetry Waveform */}
            <div
              data-equalizer="12-bar"
              aria-hidden="true"
              className="flex h-5 items-end gap-[3px]"
            >
              {EQ_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className="animate-eq-bar block w-[2px] rounded-full"
                  style={{
                    height: `${Math.round(bar.baseScale * 18)}px`,
                    backgroundColor:
                      idx % 3 === 0 ? "#D6B48C" : "rgba(228, 228, 231, 0.55)",
                    animationDuration: bar.duration,
                    animationDelay: bar.delay,
                  }}
                />
              ))}
            </div>

            <div className="font-mono text-[10.5px] tracking-[0.15em] text-zinc-500">
              REAL-TIME WEBGL &amp; ARCHITECTURAL SYSTEMS
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => triggerReveal(false)}
              className="group flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/90 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-white/25 hover:text-[#F4F1EA] cursor-pointer"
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
    </div>
  );
}
