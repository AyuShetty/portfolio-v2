"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Radio,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";
import { scrollToSection } from "@/components/SmoothScroll";

function getBengaluruClock(): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--:--";
  }
}

interface MagneticItemProps {
  children: ReactNode;
  className?: string;
}

function MagneticButtonWrap({ children, className = "" }: MagneticItemProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.24;
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.24;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

const MARQUEE_PHRASE = "LET'S BUILD SOMETHING UNREAL";

export function ContactPitWall() {
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeContainerRef = useRef<HTMLDivElement>(null);

  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState("--:--:--");

  // Live Bengaluru IST clock
  useEffect(() => {
    const update = () => setIstTime(getBengaluruClock());
    const raf = window.requestAnimationFrame(update);
    const id = window.setInterval(update, 1000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  // Kinetic velocity-reactive infinite marquee
  useEffect(() => {
    let offsetPct = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let currentSkew = 0;
    let direction = -1;
    let rafId = 0;

    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = nextY - lastScrollY;
      lastScrollY = nextY;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1;
        scrollBoost = Math.min(2.2, scrollBoost + Math.abs(delta) * 0.015);
      }
    };

    const tick = () => {
      scrollBoost *= 0.92;
      const speed = 0.038 + scrollBoost * 0.11;
      offsetPct += speed * direction;

      if (offsetPct <= -50) offsetPct += 50;
      if (offsetPct > 0) offsetPct -= 50;

      const targetSkew = direction * Math.min(10, scrollBoost * 4.2);
      currentSkew += (targetSkew - currentSkew) * 0.14;

      if (marqueeTrackRef.current) {
        marqueeTrackRef.current.style.transform = `translate3d(${offsetPct.toFixed(
          3
        )}%, 0, 0)`;
      }
      if (marqueeContainerRef.current) {
        marqueeContainerRef.current.style.transform = `skewX(${currentSkew.toFixed(
          2
        )}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCopyEmail = async () => {
    audioEngine.playClickHarmonic();
    try {
      await navigator.clipboard.writeText("ayush.avarch@gmail.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = "mailto:ayush.avarch@gmail.com";
    }
  };

  return (
    <footer
      id="act-06"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#09090B] pt-20 pb-10 text-[#F4F1EA] md:pt-28"
    >
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-80"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(200, 155, 110, 0.1) 0%, transparent 65%)",
        }}
      />

      {/* High-Contrast Warm Ivory / Alabaster Editorial Marquee */}
      <div className="relative z-10 overflow-hidden border-y border-white/[0.08] bg-[#F4F1EA] py-6 text-[#09090B] md:py-10">
        <div ref={marqueeContainerRef} className="will-change-transform">
          <div
            ref={marqueeTrackRef}
            className="flex w-max items-center whitespace-nowrap will-change-transform select-none"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex items-center">
                <span
                  className={`text-[11vw] leading-none sm:text-[8.5vw] md:text-[6.8vw] ${
                    idx % 2 === 0
                      ? "font-display font-extrabold uppercase tracking-[-0.04em] text-[#09090B]"
                      : "font-serif italic font-normal tracking-[-0.02em] text-[#6E5338]"
                  }`}
                >
                  {MARQUEE_PHRASE}
                </span>
                <span className="mx-6 font-mono text-xl font-bold text-[#C89B6E] md:mx-10 md:text-3xl">
                  {"//"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Contact Atelier */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 pt-16 md:px-10 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          {/* Left: Availability & Status */}
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D6B48C]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>ATELIER ONLINE // AVAILABLE FOR FULL-TIME ROLES</span>
            </div>

            <h2 className="font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl md:text-5xl">
              READY TO SHIP AT{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Zero Latency.
              </span>
            </h2>

            <p className="max-w-lg text-sm leading-relaxed text-zinc-400 md:text-base">
              2026 B.Tech ISE graduate (NMAMIT), ex-Avarch LLC full-time product
              engineering intern. Looking for high-ownership Full-Stack,
              Backend, and AI Systems engineering teams.
            </p>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.16em] text-zinc-400">
              <span>BASE :: BENGALURU, IN</span>
              <span className="text-zinc-700">{"//"}</span>
              <span className="text-[#F4F1EA] tabular-nums">
                IST {istTime}
              </span>
              <span className="text-zinc-700">{"//"}</span>
              <span>REMOTE / HYBRID / RELOCATE</span>
            </div>
          </div>

          {/* Right: Magnetic CTA Matrix */}
          <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
            <MagneticButtonWrap>
              <button
                type="button"
                data-cursor="COPY"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={handleCopyEmail}
                className="flex items-center gap-2.5 rounded-full bg-[#F4F1EA] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-[#09090B] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#D6B48C] cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>
                  {copied ? "COPIED // AYUSH.AVARCH@GMAIL.COM" : "COPY EMAIL"}
                </span>
              </button>
            </MagneticButtonWrap>

            <MagneticButtonWrap>
              <a
                href="https://github.com/AyuShetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/90 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-zinc-200 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
              >
                <span>GITHUB</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </MagneticButtonWrap>

            <MagneticButtonWrap>
              <a
                href="https://linkedin.com/in/ayushetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/90 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-zinc-200 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
              >
                <span>LINKEDIN</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </MagneticButtonWrap>

            <MagneticButtonWrap>
              <a
                href="https://x.com/AyuShettyEth"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/90 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-zinc-200 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
              >
                <span>X</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </MagneticButtonWrap>

            <MagneticButtonWrap>
              <a
                href="/Ayush-N-Shetty-Resume.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="RESUME"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-2 rounded-full border border-[#C89B6E]/40 bg-[#C89B6E]/10 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:bg-[#D6B48C]/20"
              >
                <FileText className="h-3.5 w-3.5 text-[#D6B48C]" />
                <span>RESUME</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </MagneticButtonWrap>
          </div>
        </div>

        {/* Copied Email Toast */}
        {copied && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full border border-[#D6B48C]/60 bg-[#111114]/95 px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D6B48C] shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            <Check className="h-3.5 w-3.5" />
            <span>COPIED TO CLIPBOARD // ayush.avarch@gmail.com</span>
          </div>
        )}

        {/* Footer Strip */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 font-mono text-[10px] tracking-[0.18em] text-zinc-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#F4F1EA]">ATELIER // EDITION 02</span>
            <span>{"//"}</span>
            <span>AYUSH N SHETTY</span>
            <span>{"//"}</span>
            <span>NEXT.JS 16 + THREE.JS + GLSL + GSAP + LENIS</span>
          </div>

          <button
            type="button"
            data-cursor="TOP"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => {
              audioEngine.playClickHarmonic();
              scrollToSection("#act-01");
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-zinc-300 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C] cursor-pointer"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="h-3 w-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
