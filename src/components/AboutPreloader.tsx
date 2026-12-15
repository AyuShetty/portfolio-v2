"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/audio";

const ABOUT_PRELOADER_SEEN_KEY = "ayu_about_preloader_seen";

interface AboutPreloaderProps {
  onComplete?: () => void;
}

const PHOTO_SOURCES = [
  "/images/ayush-portrait.jpeg",
  "/images/ethglobal-stage.jpg",
  "/images/ethmumbai-team.jpg",
  "/images/devcon-india.jpeg",
  "/images/hackathon-studio.jpeg",
  "/images/diya-ghar.jpeg",
  "/images/bengaluru-night.jpeg",
  "/images/campus-portrait.jpeg",
  "/images/golden-portrait.jpeg",
  "/images/monochrome-study.jpeg",
  "/images/life-01.webp",
  "/images/life-02.webp",
  "/images/life-03.webp",
  "/images/life-04.webp",
  "/images/life-05.webp",
  "/images/life-06.webp",
  "/images/life-07.webp",
  "/images/life-08.webp",
  "/images/life-09.webp",
  "/images/life-10.webp",
  "/images/life-11.webp",
  "/images/life-12.webp",
  "/images/life-13.webp",
  "/images/ethglobal-booth.jpg",
  "/images/ethmumbai-duo.jpg",
  "/images/conference-hall.jpeg",
  "/images/tech-summit-trio.jpeg",
  "/images/studio-coworking.jpeg",
  "/images/blockchain-club.jpeg",
  "/images/builder-cohort.jpeg",
  "/images/eth-neon-night.jpeg",
  "/images/engineering-trio.jpeg",
  "/images/pizza-connections.jpeg",
  "/images/team-meetup.jpeg",
  "/images/tech-collective.jpeg",
  "/images/about-planet-poster.webp",
] as const;

// GitHub-style luxury intensity tiers (obsidian -> burnished copper -> champagne gold)
const INTENSITY_TIERS = [
  { bg: "#1E1B18", border: "rgba(214, 180, 140, 0.14)" },
  { bg: "#5A4431", border: "rgba(214, 180, 140, 0.28)" },
  { bg: "#9E7550", border: "rgba(214, 180, 140, 0.42)" },
  { bg: "#D6B48C", border: "rgba(244, 241, 234, 0.55)" },
] as const;

// Deterministic mask for 60 cells (12x5 desktop, first 40 = 8x5 mobile):
// 1 = real life photo (24 in [0..39] + 12 in [40..59] = 36 photos)
// 0 = luxury copper/obsidian intensity tile (16 in [0..39] + 8 in [40..59] = 24 tiles)
const CELL_KIND_MASK = [
  1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1,
  0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0,
  1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1,
  0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0,
  1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1,
] as const;

interface MosaicCell {
  id: number;
  isDesktopOnly: boolean;
  kind: "photo" | "tier";
  src?: string;
  tierBg?: string;
  tierBorder?: string;
  igniteAt: number;
}

const MOSAIC_CELLS: MosaicCell[] = (() => {
  let photoCursor = 0;
  let tierCursor = 0;

  return CELL_KIND_MASK.map((isPhoto, index) => {
    const row = Math.floor(index / 12);
    const col = index % 12;
    // Smooth diagonal wave from top-left to bottom-right with subtle deterministic jitter
    const diagonalProgress = (col / 11) * 0.58 + (row / 4) * 0.3;
    const organicJitter = ((index * 17 + row * 7) % 11) * 0.009;
    const igniteAt = Math.min(95, Math.max(2, Math.round((diagonalProgress + organicJitter) * 100)));

    if (isPhoto === 1 && photoCursor < PHOTO_SOURCES.length) {
      const src = PHOTO_SOURCES[photoCursor++];
      return {
        id: index,
        isDesktopOnly: index >= 40,
        kind: "photo",
        src,
        igniteAt,
      };
    }

    const tierIndex = (tierCursor * 3 + row + col) % INTENSITY_TIERS.length;
    tierCursor++;
    const tier = INTENSITY_TIERS[tierIndex];

    return {
      id: index,
      isDesktopOnly: index >= 40,
      kind: "tier",
      tierBg: tier.bg,
      tierBorder: tier.border,
      igniteAt,
    };
  });
})();

const WAVE_DURATION_MS = 1250;
const FINISH_RAMP_MS = 180;
const READINESS_SAFETY_CAP_MS = 3500;
const HOLD_BEFORE_EXIT_MS = 140;
const EXIT_DURATION_MS = 420;

export function AboutPreloader({ onComplete }: AboutPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "revealing" | "done">("loading");
  const completedRef = useRef(false);
  const holdTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerReveal = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;

    try {
      window.sessionStorage.setItem(ABOUT_PRELOADER_SEEN_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted contexts
    }

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    setPhase("revealing");
    revealTimerRef.current = window.setTimeout(() => {
      setPhase("done");
      onCompleteRef.current?.();
    }, EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    if (completedRef.current) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(ABOUT_PRELOADER_SEEN_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      const skipRafId = window.requestAnimationFrame(() => {
        if (completedRef.current) return;
        completedRef.current = true;
        setPhase("done");
        onCompleteRef.current?.();
      });
      return () => {
        window.cancelAnimationFrame(skipRafId);
      };
    }

    let cancelled = false;
    let ready = false;
    let docComplete = document.readyState === "complete";
    let fontsComplete = false;
    let imagesComplete = false;

    const markReadyIfDone = () => {
      if (docComplete && fontsComplete && imagesComplete) {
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

    Promise.all(
      PHOTO_SOURCES.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            let settled = false;
            const settle = () => {
              if (settled) return;
              settled = true;
              resolve();
            };
            img.onload = settle;
            img.onerror = settle;
            img.src = src;
            if (img.complete) settle();
          })
      )
    ).then(() => {
      if (cancelled) return;
      imagesComplete = true;
      markReadyIfDone();
    });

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
      const t = Math.min(1, elapsed / WAVE_DURATION_MS);
      // Smooth diagonal wave progression across the 1.25s sweep
      const eased = 1 - Math.pow(1 - t, 1.35);

      if (t < 1 || !ready) {
        // Hold around 94% until document, fonts, and mosaic images are ready (or safety cap expires)
        const nextProgress = Math.min(94, Math.round(eased * 94));
        if (nextProgress > displayedProgress) {
          displayedProgress = nextProgress;
          setProgress(nextProgress);
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (finishStart === null) {
        finishStart = now;
        finishFrom = Math.min(94, displayedProgress);
      }

      const finishT = Math.min(1, (now - finishStart) / FINISH_RAMP_MS);
      const nextProgress = Math.min(
        100,
        Math.round(finishFrom + (100 - finishFrom) * (1 - Math.pow(1 - finishT, 2)))
      );
      if (nextProgress !== displayedProgress) {
        displayedProgress = nextProgress;
        setProgress(nextProgress);
      }

      if (finishT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        holdTimerRef.current = window.setTimeout(() => {
          triggerReveal();
        }, HOLD_BEFORE_EXIT_MS);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", onWindowLoad);
      window.clearTimeout(safetyCapTimer);
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [triggerReveal]);

  if (phase === "done") return null;

  const isRevealing = phase === "revealing";
  const formattedProgress = String(progress).padStart(2, "0");

  return (
    <div
      data-about-preloader="life-contribution-matrix"
      aria-label="Entering Beyond the Code"
      className={`fixed inset-0 z-[70] flex flex-col justify-between overflow-hidden bg-[#06070A] px-5 py-7 md:px-12 md:py-10 select-none ${
        isRevealing ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{
        opacity: isRevealing ? 0 : 1,
        transition: `opacity ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        willChange: "opacity",
      }}
    >
      {/* Subtle obsidian copper vignette (pure gradient, zero backdrop-blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(200, 155, 110, 0.08) 0%, rgba(6, 7, 10, 0.96) 68%)",
        }}
      />

      {/* Top Micro-Label & Live Counter */}
      <div className="relative z-10 flex items-center justify-between gap-4 font-mono text-[10.5px] tracking-[0.22em] text-zinc-400">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
          <span className="font-medium text-[#F4F1EA]">
            LIFE GRAPH // 37 MOMENTS INDEXED
          </span>
        </div>
        <span
          data-about-progress-counter="true"
          className="tabular-nums text-[#D6B48C]"
        >
          {formattedProgress}%
        </span>
      </div>

      {/* Center Life Contribution Matrix + Editorial Title */}
      <div
        className="relative z-10 my-auto flex flex-col items-center justify-center"
        style={{
          transform: isRevealing ? "scale(1.16)" : "scale(1)",
          opacity: isRevealing ? 0 : 1,
          transition: `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          willChange: "transform, opacity",
        }}
      >
        {/* Matrix Frame */}
        <div className="rounded-lg border border-white/[0.07] bg-[#0A0B0F]/90 p-3 sm:p-4 shadow-2xl">
          <div
            data-about-mosaic-grid="true"
            className="grid grid-cols-8 sm:grid-cols-12 gap-1.5"
          >
            {MOSAIC_CELLS.map((cell) => {
              const ignited = progress >= cell.igniteAt;
              return (
                <div
                  key={cell.id}
                  data-mosaic-cell={cell.kind}
                  data-ignited={ignited ? "true" : "false"}
                  className={`relative h-7 w-7 sm:h-8 sm:w-8 md:h-9 md:w-9 overflow-hidden rounded-[4px] bg-[#121318] ${
                    cell.isDesktopOnly ? "hidden sm:block" : "block"
                  }`}
                  style={{
                    border: ignited
                      ? `1px solid ${
                          cell.kind === "photo"
                            ? "rgba(214, 180, 140, 0.34)"
                            : cell.tierBorder
                        }`
                      : "1px solid rgba(255, 255, 255, 0.06)",
                    transition: "border-color 220ms ease-out",
                  }}
                >
                  {cell.kind === "photo" && cell.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cell.src}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover"
                      style={{
                        opacity: ignited ? 1 : 0,
                        transform: ignited ? "scale(1)" : "scale(0.6)",
                        transition:
                          "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out",
                        willChange: "transform, opacity",
                      }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="block h-full w-full rounded-[3px]"
                      style={{
                        backgroundColor: cell.tierBg,
                        opacity: ignited ? 1 : 0,
                        transform: ignited ? "scale(1)" : "scale(0.6)",
                        transition:
                          "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out",
                        willChange: "transform, opacity",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Editorial Title & GitHub-Style Legend */}
        <div className="mt-7 flex flex-col items-center text-center">
          <h1
            className="font-serif italic text-[12vw] sm:text-[8.5vw] md:text-[4.75rem] lg:text-[5.5rem] font-normal leading-[0.94] tracking-[-0.02em] text-[#F4F1EA]"
            style={{
              textShadow: "0 8px 28px rgba(6, 7, 10, 0.9)",
            }}
          >
            Beyond the Code
          </h1>

          <div className="mt-3.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-zinc-500">
            <span>Less</span>
            <span className="flex items-center gap-1" aria-hidden="true">
              {INTENSITY_TIERS.map((tier) => (
                <span
                  key={tier.bg}
                  className="block h-2.5 w-2.5 rounded-[2px]"
                  style={{
                    backgroundColor: tier.bg,
                    border: `1px solid ${tier.border}`,
                  }}
                />
              ))}
            </span>
            <span>More</span>
          </div>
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
