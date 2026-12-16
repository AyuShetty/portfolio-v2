"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { audioEngine } from "@/lib/audio";

interface ScrollNextPortalProps {
  href: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  accentColor?: string;
}

const DWELL_DURATION_MS = 3500;

export function ScrollNextPortal({
  href,
  eyebrow,
  title,
  subtitle,
  ctaLabel = "OPEN NEXT",
  accentColor = "#C89B6E",
}: ScrollNextPortalProps) {
  const router = useRouter();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [charge, setCharge] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const triggeredRef = useRef(false);
  const atBottomRef = useRef(false);
  const dismissedRef = useRef(false);

  useEffect(() => {
    dismissedRef.current = dismissed;
  }, [dismissed]);

  useEffect(() => {
    triggeredRef.current = false;
    atBottomRef.current = false;

    let rafId = 0;
    let lastTime = performance.now();

    const triggerNav = () => {
      if (triggeredRef.current || dismissedRef.current) return;
      triggeredRef.current = true;
      audioEngine.playModeSwitchSweep();
      router.push(href);
    };

    const tickDwell = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - lastTime));
      lastTime = now;

      if (atBottomRef.current && !dismissedRef.current && !triggeredRef.current) {
        setCharge((prev) => {
          const next = Math.min(100, prev + (dt / DWELL_DURATION_MS) * 100);
          if (next >= 100) {
            window.requestAnimationFrame(triggerNav);
          }
          return next;
        });
        rafId = window.requestAnimationFrame(tickDwell);
      } else {
        rafId = 0;
      }
    };

    const startDwell = () => {
      if (!rafId && atBottomRef.current && !dismissedRef.current) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tickDwell);
      }
    };

    const checkBottom = () => {
      const doc = document.documentElement;
      const nearBottom =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 28;
      atBottomRef.current = nearBottom;
      if (!nearBottom) {
        setCharge(0);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startDwell();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (triggeredRef.current || dismissedRef.current) return;
      checkBottom();
      if (!atBottomRef.current) return;

      if (e.deltaY > 6) {
        setCharge((prev) => {
          const next = Math.min(
            100,
            prev + Math.min(8, Math.max(3, e.deltaY * 0.06))
          );
          if (next >= 100) {
            window.requestAnimationFrame(triggerNav);
          }
          return next;
        });
      } else if (e.deltaY < -6) {
        setCharge(0);
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (triggeredRef.current || dismissedRef.current) return;
      checkBottom();
      if (!atBottomRef.current) return;
      const currentY = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - currentY;
      if (dy > 24) {
        setCharge((prev) => {
          const next = Math.min(100, prev + 9);
          if (next >= 100) {
            window.requestAnimationFrame(triggerNav);
          }
          return next;
        });
        touchStartY = currentY;
      }
    };

    checkBottom();
    window.addEventListener("scroll", checkBottom, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", checkBottom);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [href, router]);

  return (
    <div ref={sentinelRef} className="space-y-3">
      <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
        <span>
          {dismissed
            ? "AUTO-ADVANCE PAUSED"
            : charge > 0
              ? `ADVANCING ${Math.round(charge)}%`
              : "HOLD AT BOTTOM OR KEEP SCROLLING TO CONTINUE"}
        </span>
        <span className="tabular-nums" style={{ color: accentColor }}>
          {Math.round(charge)}%
        </span>
      </div>

      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{ width: `${charge}%`, backgroundColor: accentColor }}
        />
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border bg-[#111114]/90 p-6 transition-all sm:p-8"
        style={{
          borderColor: `${accentColor}55`,
          backgroundImage: `radial-gradient(circle at 100% 0%, ${accentColor}18, transparent 55%)`,
        }}
      >
        <Link
          href={href}
          data-cursor="NEXT"
          onClick={() => audioEngine.playClickHarmonic()}
          className="group min-w-0 flex-1"
        >
          <div
            className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.2em]"
            style={{ color: accentColor }}
          >
            <span>{eyebrow}</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[#F4F1EA] group-hover:opacity-90 sm:text-4xl">
            {title}
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
        </Link>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            data-cursor="STAY"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setDismissed((prev) => !prev);
              setCharge(0);
            }}
            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            {dismissed ? "RESUME" : "STAY"}
          </button>
          <Link
            href={href}
            data-cursor="NEXT"
            onClick={() => audioEngine.playClickHarmonic()}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#09090B] transition-opacity hover:opacity-90"
            style={{ backgroundColor: accentColor }}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
