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
  const triggeredRef = useRef(false);
  const atBottomRef = useRef(false);

  useEffect(() => {
    triggeredRef.current = false;
    atBottomRef.current = false;

    const triggerNav = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      audioEngine.playModeSwitchSweep();
      router.push(href);
    };

    const checkBottom = () => {
      const doc = document.documentElement;
      const nearBottom =
        window.scrollY + window.innerHeight >= doc.scrollHeight - 28;
      atBottomRef.current = nearBottom;
      if (!nearBottom) {
        setCharge(0);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (triggeredRef.current) return;
      checkBottom();
      if (!atBottomRef.current) return;

      if (e.deltaY > 4) {
        setCharge((prev) => {
          const next = Math.min(100, prev + Math.min(34, Math.max(14, e.deltaY * 0.25)));
          if (next >= 100) {
            window.requestAnimationFrame(triggerNav);
          }
          return next;
        });
      } else if (e.deltaY < -4) {
        setCharge(0);
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (triggeredRef.current) return;
      checkBottom();
      if (!atBottomRef.current) return;
      const currentY = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - currentY;
      if (dy > 18) {
        setCharge((prev) => {
          const next = Math.min(100, prev + 28);
          if (next >= 100) {
            window.requestAnimationFrame(triggerNav);
          }
          return next;
        });
        touchStartY = currentY;
      }
    };

    window.addEventListener("scroll", checkBottom, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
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
          {charge > 0
            ? "KEEP SCROLLING DOWN TO ENTER..."
            : "SCROLL PAST BOTTOM OR CLICK TO CONTINUE"}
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

      <Link
        href={href}
        data-cursor="NEXT"
        onClick={() => audioEngine.playClickHarmonic()}
        className="group block rounded-3xl border bg-[#111114]/90 p-6 transition-all sm:p-8"
        style={{
          borderColor: `${accentColor}55`,
          backgroundImage: `radial-gradient(circle at 100% 0%, ${accentColor}18, transparent 55%)`,
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em]"
          style={{ color: accentColor }}
        >
          <span>{eyebrow}</span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold text-[#09090B] transition-transform group-hover:translate-x-1"
            style={{ backgroundColor: accentColor }}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
        <h3 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-tight text-[#F4F1EA] group-hover:text-[#D6B48C] sm:text-4xl">
          {title}
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
      </Link>
    </div>
  );
}
