"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cpu, Globe, Layers, Terminal, Zap } from "lucide-react";
import { audioEngine } from "@/lib/audio";

gsap.registerPlugin(ScrollTrigger);

interface ObsessionChapter {
  index: string;
  code: string;
  title: string;
  heading: string;
  summary: string;
  accentHex: string;
  glowRgba: string;
  coords: string;
  telemetryTag: string;
  signals: { label: string; detail: string }[];
  tags: string[];
  icon: "shader" | "ai" | "fullstack" | "community";
}

const CHAPTERS: ObsessionChapter[] = [
  {
    index: "01",
    code: "01 // REAL-TIME SYSTEMS & SHADERS",
    title: "REAL-TIME SYSTEMS & SHADERS",
    heading: "ENGINEERING ZERO-LATENCY DIGITAL INSTRUMENTS.",
    summary:
      "Obsessed with tactile 60fps interfaces where WebGL2 shaders, physics, and Web Audio respond within a single frame. Every surface behaves like a precision motorsport cockpit rather than a static document.",
    accentHex: "#CCFF00",
    glowRgba: "rgba(204, 255, 0, 0.14)",
    coords: "12.9716° N // 77.5946° E // 60FPS LOCK",
    telemetryTag: "GLSL SIMPLEX + LENIS + GSAP",
    signals: [
      {
        label: "GPU PIPELINES",
        detail: "Custom GLSL vertex displacement, Fresnel iridescence, and dynamic shader theme switching.",
      },
      {
        label: "FRAME BUDGET",
        detail: "Deterministic 16.6ms budgets with RAF-damped scroll velocity skew and Web Audio micro-synths.",
      },
      {
        label: "SPATIAL INTERACTION",
        detail: "3D dome galleries, magnetic cursors, and rigid-body UI physics playgrounds.",
      },
    ],
    tags: ["Three.js", "GLSL", "React Three Fiber", "GSAP", "Lenis", "Web Audio"],
    icon: "shader",
  },
  {
    index: "02",
    code: "02 // AUTONOMOUS AI INFRASTRUCTURE",
    title: "AUTONOMOUS AI INFRASTRUCTURE",
    heading: "AGENTS THAT COORDINATE, REASON, AND SEE IN REAL TIME.",
    summary:
      "Building local-first multi-agent systems, textbook-grounded AI tutors, and real-time computer vision pipelines that share persistent SQLite memory graphs and collaborate across Model Context Protocol buses.",
    accentHex: "#38BDF8",
    glowRgba: "rgba(56, 189, 248, 0.15)",
    coords: "MCP SSE :8001 // MEDIAPIPE CV // WAL SYNC",
    telemetryTag: "LOCAL LLMS + MEDIAPIPE + RAG",
    signals: [
      {
        label: "INTERTALK & LOCAL AI",
        detail: "FastAPI + Next.js + MCP SSE coordination bus linking autonomous agents with a persistent memory graph.",
      },
      {
        label: "COMPUTER VISION & BIOMETRICS",
        detail: "AirGesture MediaPipe touchless hand tracking and Facial-Keygen real-time geometric key derivation.",
      },
      {
        label: "CUSTOMISED AI TUTORS",
        detail: "Textbook-grounded 3rd-year MBBS (RGUHS CBME) adaptive study companion with Postgres and Telegram sync.",
      },
    ],
    tags: ["Python", "FastAPI", "MediaPipe CV", "MCP SSE", "Docker", "PostgreSQL"],
    icon: "ai",
  },
  {
    index: "03",
    code: "03 // FULL-STACK SPEED & PRECISION",
    title: "FULL-STACK SPEED & PRECISION",
    heading: "SHIPPED PRODUCTION ARCHITECTURE FROM SCHEMA TO EDGE.",
    summary:
      "Full-time product engineering experience shipping React, Next.js, C# ASP.NET Core, and PostgreSQL platforms under real user load. Strict schemas, clean RBAC boundaries, and zero-fluff API contracts.",
    accentHex: "#F59E0B",
    glowRgba: "rgba(245, 158, 11, 0.15)",
    coords: "NEXT 16 // ASP.NET CORE // POSTGRESQL",
    telemetryTag: "AVARCH LLC + DIECAST + SANKALPA",
    signals: [
      {
        label: "AVARCH LLC & EIPSINSIGHT",
        detail: "Shipped production Next.js governance analytics and REST data pipelines backed by Ethereum ESP.",
      },
      {
        label: "RELATIONAL COMMERCE",
        detail: "DieCast HotWheels Market built on C#, ASP.NET Core MVC, EF Core, and SQL Server.",
      },
      {
        label: "CIVIC & ONCHAIN RAILS",
        detail: "Sankalpa BDA Gunjuru RBAC portal and AgenTip x402 USDC settlement on Base L2.",
      },
    ],
    tags: ["TypeScript", "Next.js", "C# / .NET", "PostgreSQL", "SQL Server", "x402"],
    icon: "fullstack",
  },
  {
    index: "04",
    code: "04 // HUMAN CRAFT & COMMUNITY",
    title: "HUMAN CRAFT & COMMUNITY",
    heading: "OPEN PROTOCOLS, TECHNICAL WRITING, AND MENTORSHIP.",
    summary:
      "Technology only counts when people can understand and wield it. From publishing 250+ protocol deep-dives at EtherWorld to mentoring children with Diya Ghar and organizing Web3 builder sprints.",
    accentHex: "#FB7185",
    glowRgba: "rgba(251, 113, 133, 0.15)",
    coords: "250+ ARTICLES // ETH.ED // DIYA GHAR",
    telemetryTag: "ETHERWORLD + METAQUBE + MENTORSHIP",
    signals: [
      {
        label: "ETHERWORLD AUTHOR",
        detail: "Published 250+ technical explainers demystifying Ethereum EIPs, consensus, and protocol upgrades.",
      },
      {
        label: "DIYA GHAR MENTORSHIP",
        detail: "Worked directly with students on foundational learning, curiosity, and community support.",
      },
      {
        label: "ECOSYSTEM & CONFERENCES",
        detail: "Showed up across ETHMumbai, IBW25, and Devcon India, connecting builders, writers, and developer communities.",
      },
    ],
    tags: ["250+ Articles", "Ethereum ESP", "Eth.Ed", "Open Source", "Community"],
    icon: "community",
  },
];

function SectorIcon({ kind, color }: { kind: ObsessionChapter["icon"]; color: string }) {
  const props = { className: "h-4 w-4", style: { color } };
  if (kind === "shader") return <Zap {...props} />;
  if (kind === "ai") return <Cpu {...props} />;
  if (kind === "fullstack") return <Layers {...props} />;
  return <Globe {...props} />;
}

export function CraftSectors() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinViewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastIdxRef = useRef(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = pinViewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const getScrollDistance = () =>
        Math.max(1, track.scrollWidth - window.innerWidth);
      const getPinDistance = () =>
        Math.max(1, Math.round(getScrollDistance() * 0.72));

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: viewport,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          end: () => `+=${getPinDistance()}`,
          onUpdate: (self) => {
            scrollTriggerRef.current = self;
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.width = `${Math.max(8, Math.round(p * 100))}%`;
            }
            const idx = Math.min(
              CHAPTERS.length - 1,
              Math.floor(p * CHAPTERS.length * 0.999)
            );
            if (idx !== lastIdxRef.current) {
              lastIdxRef.current = idx;
              setActiveIndex(idx);
            }
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger ?? null;

      // Subtle parallax scale on giant background numerals
      gsap.utils.toArray<HTMLElement>(".sector-numeral").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 8, opacity: 0.08 },
          {
            yPercent: -8,
            opacity: 0.16,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });

      return () => {
        scrollTriggerRef.current = null;
      };
    });

    mm.add("(max-width: 767px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".sector-card");
      cards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
            if (progressBarRef.current) {
              progressBarRef.current.style.width = `${Math.round(((idx + 1) / CHAPTERS.length) * 100)}%`;
            }
          },
          onEnterBack: () => {
            lastIdxRef.current = idx;
            setActiveIndex(idx);
            if (progressBarRef.current) {
              progressBarRef.current.style.width = `${Math.round(((idx + 1) / CHAPTERS.length) * 100)}%`;
            }
          },
        });
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  const handleJumpChapter = (idx: number) => {
    audioEngine.playClickHarmonic();
    const st = scrollTriggerRef.current;
    if (st) {
      const targetScroll =
        st.start + (st.end - st.start) * (idx / (CHAPTERS.length - 1));
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
      return;
    }
    const card = document.getElementById(`sector-card-${idx}`);
    card?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const activeChapter = CHAPTERS[activeIndex] ?? CHAPTERS[0];

  return (
    <section
      id="act-02"
      ref={sectionRef}
      className="relative border-t border-white/[0.08] bg-[#09090B] text-[#F4F1EA]"
    >
      <div
        ref={pinViewportRef}
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden py-20 md:h-screen md:py-0"
      >
        {/* Dynamic Viewport Accent Glow Transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
          style={{
            background: `radial-gradient(circle at 65% 45%, ${activeChapter.glowRgba} 0%, rgba(9, 9, 11, 0.85) 55%, #09090B 100%)`,
          }}
        />
        <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-30" />

        {/* Top Telemetry Bar & Live Progress Rail */}
        <div className="relative z-20 mx-auto w-full px-5 pt-2 md:px-10 md:pt-24">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-zinc-400">
                <Terminal
                  className="h-3.5 w-3.5 transition-colors duration-500"
                  style={{ color: activeChapter.accentHex }}
                />
                <span>ACT 02 // CRAFT &amp; OBSESSION</span>
              </div>
              <div className="font-mono text-[11px] tracking-[0.16em] text-zinc-300">
                {activeChapter.coords}
              </div>
            </div>

            {/* Interactive Chapter Switcher Pills (no backdrop-blur for Safari GPU perf) */}
            <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114]/95 p-1">
              {CHAPTERS.map((chap, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={chap.index}
                    type="button"
                    data-cursor="JUMP"
                    onMouseEnter={() => audioEngine.playHoverTick()}
                    onClick={() => handleJumpChapter(idx)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.16em] transition-all cursor-pointer ${
                      isActive
                        ? "bg-white/12 text-white font-bold"
                        : "text-zinc-500 hover:text-zinc-200"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full transition-transform duration-300"
                      style={{
                        backgroundColor: chap.accentHex,
                        transform: isActive ? "scale(1.3)" : "scale(0.85)",
                      }}
                    />
                    <span>{chap.index}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Progress Rail */}
          <div className="mt-3 flex items-center gap-3">
            <div className="h-[2px] flex-1 overflow-hidden bg-white/10">
              <div
                ref={progressBarRef}
                className="h-full transition-[background-color] duration-150 ease-out"
                style={{
                  width: "8%",
                  backgroundColor: activeChapter.accentHex,
                }}
              />
            </div>
            <span className="font-mono text-[10px] tabular-nums tracking-[0.18em] text-zinc-400">
              SECTOR {activeChapter.index} / 04
            </span>
          </div>
        </div>

        {/* Horizontal Scrubbed Track (Desktop) / Vertical Stack (Mobile) */}
        <div
          ref={trackRef}
          className="relative z-10 mt-8 flex flex-col gap-8 px-5 md:mt-0 md:flex-row md:items-center md:gap-12 md:px-10 md:will-change-transform"
        >
          {CHAPTERS.map((chap, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <article
                id={`sector-card-${idx}`}
                key={chap.index}
                data-cursor="INSPECT"
                onMouseEnter={() => audioEngine.playHoverTick()}
                className="sector-card group relative flex w-full shrink-0 flex-col justify-between overflow-hidden rounded-3xl border bg-[#111114]/85 p-6 backdrop-blur-md transition-colors duration-500 md:h-[62vh] md:min-h-[450px] md:w-[74vw] lg:w-[66vw] md:p-10"
                style={{
                  borderColor: isCurrent
                    ? `${chap.accentHex}45`
                    : "rgba(255,255,255,0.08)",
                }}
              >
                {/* Huge Kinetic Background Numeral */}
                <div
                  aria-hidden="true"
                  className="sector-numeral pointer-events-none absolute -bottom-8 right-4 select-none font-serif italic text-[36vw] font-normal leading-none tracking-[-0.04em] md:text-[21rem]"
                  style={{ color: chap.accentHex, opacity: 0.09 }}
                >
                  {chap.index}
                </div>

                {/* Top Card Telemetry */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#09090B]/60 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-zinc-200">
                    <SectorIcon kind={chap.icon} color={chap.accentHex} />
                    <span>{chap.code}</span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                    {chap.telemetryTag}
                  </span>
                </div>

                {/* Center Editorial Headline & Breakdown */}
                <div className="relative z-10 my-6 grid gap-6 md:grid-cols-12 md:items-end">
                  <div className="space-y-4 md:col-span-7">
                    <h2 className="font-display text-2xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl md:text-5xl">
                      {chap.heading}
                    </h2>
                    <p className="max-w-xl text-sm leading-relaxed text-zinc-300 md:text-base">
                      {chap.summary}
                    </p>
                  </div>

                  {/* Telemetry Signal Specs */}
                  <div className="space-y-2.5 md:col-span-5">
                    {chap.signals.map((sig) => (
                      <div
                        key={sig.label}
                        className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 transition-colors duration-300 group-hover:border-white/15"
                      >
                        <div
                          className="font-mono text-[10px] font-bold tracking-[0.18em]"
                          style={{ color: chap.accentHex }}
                        >
                          {sig.label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                          {sig.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Stack Tags */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {chap.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span
                    className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                    style={{ color: chap.accentHex }}
                  >
                    TELEMETRY LOCKED // {chap.index}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Horizontal Scroll Hint */}
        <div className="relative z-20 hidden items-center justify-between px-10 pb-6 font-mono text-[10px] tracking-[0.2em] text-zinc-500 md:flex">
          <span>PINNED HORIZONTAL STAGE // SCROLL TO TRAVERSE SECTORS</span>
          <span>ACTIVE PALETTE :: {activeChapter.accentHex}</span>
        </div>
      </div>
    </section>
  );
}
