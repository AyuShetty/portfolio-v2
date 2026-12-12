"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Cpu,
  Disc3,
  HeartHandshake,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

/**
 * Flip to `true` once `public/video/about-planet.webm` and `public/video/about-planet.mp4`
 * are placed in `public/video/`. Kept `false` right now to avoid 404 network requests.
 */
const ENABLE_ABOUT_VIDEO = false;

type HotspotId = "systems" | "curiosity" | "craft" | "grounded";

interface HotspotChapter {
  id: HotspotId;
  code: string;
  shortLabel: string;
  propLabel: string;
  title: string;
  serifAccent: string;
  summary: string;
  highlights: string[];
  tags: string[];
  /** Percentage coordinates mapped to the 16:9 poster canvas */
  x: number;
  y: number;
  accentHex: string;
  icon: "cpu" | "compass" | "disc" | "heart";
}

const HOTSPOTS: HotspotChapter[] = [
  {
    id: "systems",
    code: "01 // SYSTEMS & AI",
    shortLabel: "Systems & AI",
    propLabel: "Laptop & Holograms",
    title: "Full-Stack & Local AI",
    serifAccent: "Orchestration",
    summary:
      "Building full-stack products, local AI agent orchestration, and real-time WebGL interfaces.",
    highlights: [
      "Ex-Software Intern at Avarch LLC shipping React, Next.js & REST APIs",
      "InterTalk & Mission Control multi-agent CDP + MCP coordination bus",
      "DieCast Engine (C# / ASP.NET Core / SQL Server) & EIPsInsight v2.0",
    ],
    tags: ["Next.js", "TypeScript", "Python", "MCP / CDP", "WebGL2"],
    x: 36,
    y: 26,
    accentHex: "#5EEAD4",
    icon: "cpu",
  },
  {
    id: "curiosity",
    code: "02 // CURIOSITY",
    shortLabel: "Curiosity",
    propLabel: "Telescope & Drone",
    title: "Always Exploring",
    serifAccent: "New Frontiers",
    summary:
      "Constantly exploring new architectures, 3D shaders, autonomous workflows, and Web3 protocols.",
    highlights: [
      "Custom GLSL simplex displacement & physics-driven digital instruments",
      "Deep research into Ethereum EIP standards & Devcon builder ecosystems",
      "Autonomous browser workflows, local models, and late-night experiments",
    ],
    tags: ["GLSL Shaders", "Three.js", "Web3 / EIPs", "Autonomous Agents"],
    x: 19.5,
    y: 29,
    accentHex: "#D6B48C",
    icon: "compass",
  },
  {
    id: "craft",
    code: "03 // RHYTHM & CRAFT",
    shortLabel: "Rhythm & Craft",
    propLabel: "Synth & Vinyls",
    title: "Obsessing Over",
    serifAccent: "Tactile Detail",
    summary:
      "Late-night shipping, sound design, tactile micro-interactions, and obsessing over the details most people skip.",
    highlights: [
      "Web Audio harmonic micro-synths tuned to every hover and mode switch",
      "Deterministic 60 FPS motion budgets with Lenis scroll & GSAP",
      "Analog synths, vinyl loops, photography, and zero corporate fluff",
    ],
    tags: ["Web Audio", "GSAP", "Micro-Interactions", "Sound Design"],
    x: 20,
    y: 50,
    accentHex: "#C89B6E",
    icon: "disc",
  },
  {
    id: "grounded",
    code: "04 // STAYING GROUNDED",
    shortLabel: "Staying Grounded",
    propLabel: "Fox & Meadow",
    title: "Human-First",
    serifAccent: "Engineering",
    summary:
      "Leading COPE NMAMIT, mentoring kids at Diya Ghar, and building tech that actually feels human.",
    highlights: [
      "Led campus builders and peer engineering sessions at COPE NMAMIT",
      "Volunteered mentoring children with Diya Ghar in Bengaluru",
      "Keeping curiosity warm, ego small, and software genuinely helpful",
    ],
    tags: ["COPE NMAMIT", "Diya Ghar", "Mentorship", "Bengaluru"],
    x: 26.5,
    y: 41.5,
    accentHex: "#F59E0B",
    icon: "heart",
  },
];

interface FireflyParticle {
  /** Base normalized position (0..1) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  depth: number;
  kind: "firefly" | "stardust" | "bokeh";
}

function createParticles(count: number): FireflyParticle[] {
  const particles: FireflyParticle[] = [];
  for (let i = 0; i < count; i++) {
    const roll = i % 10;
    const kind: FireflyParticle["kind"] =
      roll < 5 ? "firefly" : roll < 8 ? "stardust" : "bokeh";

    // Concentrate fireflies & bokeh around the left-half globe & warm clouds
    const x =
      kind === "stardust"
        ? Math.random()
        : 0.04 + Math.random() * 0.54;
    const y =
      kind === "stardust"
        ? Math.random() * 0.65
        : 0.14 + Math.random() * 0.76;

    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * (kind === "stardust" ? 0.008 : 0.016),
      vy:
        kind === "firefly"
          ? -0.006 - Math.random() * 0.012
          : (Math.random() - 0.5) * 0.008,
      radius:
        kind === "bokeh"
          ? 6 + Math.random() * 11
          : kind === "firefly"
            ? 1.5 + Math.random() * 2.2
            : 0.8 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.0,
      depth: kind === "bokeh" ? 1.5 : kind === "firefly" ? 1.15 : 0.65,
      kind,
    });
  }
  return particles;
}

function renderChapterIcon(icon: HotspotChapter["icon"], color: string) {
  const props = { className: "h-3.5 w-3.5", style: { color } };
  switch (icon) {
    case "cpu":
      return <Cpu {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "disc":
      return <Disc3 {...props} />;
    case "heart":
      return <HeartHandshake {...props} />;
  }
}

interface AboutWorldProps {
  standalone?: boolean;
}

export function AboutWorld({ standalone = false }: AboutWorldProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const desktopWorldRef = useRef<HTMLDivElement>(null);
  const desktopHotspotsRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeId, setActiveId] = useState<HotspotId | null>(null);
  const [hoveredId, setHoveredId] = useState<HotspotId | null>(null);
  const [muted, setMuted] = useState<boolean>(true);
  const [coverBox, setCoverBox] = useState<{
    width: number;
    height: number;
    left: number;
    top: number;
  } | null>(null);

  const targetPointerRef = useRef({ x: 0, y: 0 });
  const currentPointerRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(true);

  useEffect(() => {
    return audioEngine.subscribe(setMuted);
  }, []);

  // Keep desktop 16:9 world box proportionally locked so hotspots never drift off props
  useEffect(() => {
    const stage = desktopStageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const targetRatio = 16 / 9;
      let width = rect.width;
      let height = width / targetRatio;

      if (height < rect.height) {
        height = rect.height;
        width = height * targetRatio;
      }

      // Bias horizontal crop toward the open right twilight sky so the left globe stays intact
      const overflowX = Math.max(0, width - rect.width);
      const overflowY = Math.max(0, height - rect.height);
      const left = -overflowX * 0.22;
      const top = -overflowY * 0.5;

      setCoverBox({ width, height, left, top });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // RAF-damped 2.5D depth parallax + ambient firefly/stardust canvas paused when offscreen
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const particles = createParticles(48);
    let rafId = 0;
    let lastTime = performance.now();
    let canvasW = 0;
    let canvasH = 0;
    let dpr = 1;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasW = Math.round(rect.width);
      canvasH = Math.round(rect.height);
      canvas.width = Math.round(canvasW * dpr);
      canvas.height = Math.round(canvasH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const canvasObserver = new ResizeObserver(syncCanvasSize);
    canvasObserver.observe(canvas);

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (!prefersReducedMotion) {
        currentPointerRef.current.x +=
          (targetPointerRef.current.x - currentPointerRef.current.x) * 0.085;
        currentPointerRef.current.y +=
          (targetPointerRef.current.y - currentPointerRef.current.y) * 0.085;
      }

      const cx = currentPointerRef.current.x;
      const cy = currentPointerRef.current.y;

      // Apply 2.5D transform directly via DOM refs (zero React re-renders)
      const nextTransform = prefersReducedMotion
        ? "scale(1.03)"
        : `scale(1.06) translate3d(${(-cx * 26).toFixed(2)}px, ${(-cy * 18).toFixed(2)}px, 0) rotateX(${(cy * 4.2).toFixed(3)}deg) rotateY(${(-cx * 5.2).toFixed(3)}deg)`;

      if (desktopWorldRef.current) {
        desktopWorldRef.current.style.transform = nextTransform;
      }
      if (desktopHotspotsRef.current) {
        desktopHotspotsRef.current.style.transform = nextTransform;
      }

      // Draw ambient fireflies, hologram pulse & stardust
      if (canvasW > 0 && canvasH > 0) {
        ctx.clearRect(0, 0, canvasW, canvasH);

        // 1. Subtle cyan hologram glow pulse near the laptop (~36%, 24%)
        const holoX = canvasW * 0.36 - cx * 34;
        const holoY = canvasH * 0.23 - cy * 22;
        const holoPulse = 0.24 + 0.14 * Math.sin(t * 2.1);
        const holoRadius = Math.max(48, canvasW * 0.065);
        const holoGrad = ctx.createRadialGradient(
          holoX,
          holoY,
          0,
          holoX,
          holoY,
          holoRadius
        );
        holoGrad.addColorStop(0, `rgba(94, 234, 212, ${holoPulse.toFixed(3)})`);
        holoGrad.addColorStop(
          0.45,
          `rgba(56, 189, 248, ${(holoPulse * 0.45).toFixed(3)})`
        );
        holoGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = holoGrad;
        ctx.beginPath();
        ctx.arc(holoX, holoY, holoRadius, 0, Math.PI * 2);
        ctx.fill();

        // 2. Drifting fireflies, stardust, and deep-parallax warm bokeh
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReducedMotion) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            if (p.kind === "firefly") {
              p.x += Math.sin(t * 0.9 + p.phase) * 0.004 * dt;
              if (p.y < 0.08) p.y = 0.88;
              if (p.x < 0.02) p.x = 0.56;
              if (p.x > 0.58) p.x = 0.04;
            } else {
              if (p.x < 0) p.x += 1;
              if (p.x > 1) p.x -= 1;
              if (p.y < 0) p.y += 1;
              if (p.y > 1) p.y -= 1;
            }
          }

          const px = p.x * canvasW - cx * 46 * p.depth;
          const py = p.y * canvasH - cy * 32 * p.depth;
          const flicker =
            0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * p.speed + p.phase));

          if (p.kind === "bokeh") {
            const g = ctx.createRadialGradient(px, py, 0, px, py, p.radius);
            g.addColorStop(
              0,
              `rgba(214, 180, 140, ${(0.18 * flicker).toFixed(3)})`
            );
            g.addColorStop(
              0.6,
              `rgba(200, 155, 110, ${(0.07 * flicker).toFixed(3)})`
            );
            g.addColorStop(1, "rgba(200, 155, 110, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === "firefly") {
            const haloR = p.radius * 4.4;
            const g = ctx.createRadialGradient(px, py, 0, px, py, haloR);
            g.addColorStop(
              0,
              `rgba(255, 226, 138, ${(0.9 * flicker).toFixed(3)})`
            );
            g.addColorStop(
              0.35,
              `rgba(245, 184, 78, ${(0.42 * flicker).toFixed(3)})`
            );
            g.addColorStop(1, "rgba(245, 184, 78, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, haloR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 248, 220, ${(0.95 * flicker).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, p.radius * 0.72, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(244, 241, 234, ${(0.38 * flicker).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (isVisibleRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisibleRef.current && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        if (isVisibleRef.current) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      canvasObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    targetPointerRef.current.x = nx;
    targetPointerRef.current.y = ny;
  };

  const handlePointerLeave = () => {
    targetPointerRef.current.x = 0;
    targetPointerRef.current.y = 0;
  };

  const handleSelectHotspot = (id: HotspotId, toggleOff = false) => {
    audioEngine.playClickHarmonic();
    setActiveId((prev) => (toggleOff && prev === id ? null : id));
  };

  const handleHoverHotspot = (id: HotspotId | null) => {
    setHoveredId(id);
    if (id) {
      audioEngine.playHoverTick();
      setActiveId(id);
    }
  };

  const activeChapter = HOTSPOTS.find((h) => h.id === activeId) ?? null;

  const renderPlanetMedia = () => {
    if (ENABLE_ABOUT_VIDEO) {
      return (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/images/about-planet-poster.webp"
          className="h-full w-full object-cover select-none"
        >
          <source src="/video/about-planet.webm" type="video/webm" />
          <source src="/video/about-planet.mp4" type="video/mp4" />
        </video>
      );
    }

    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/images/about-planet-poster.webp"
        alt="Ayush Shetty floating miniature world with laptop holograms, telescope, drone, synth, vinyls, and fox"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover object-[28%_45%] md:object-center select-none"
      />
    );
  };

  const renderHotspotPins = (compact = false) => (
    <div className="pointer-events-none absolute inset-0 z-20">
      {HOTSPOTS.map((spot) => {
        const isActive = activeId === spot.id;
        const isHovered = hoveredId === spot.id;
        const highlighted = isActive || isHovered;

        return (
          <button
            key={spot.id}
            type="button"
            data-cursor="INSPECT"
            aria-label={`${spot.code}: ${spot.propLabel}`}
            aria-pressed={isActive}
            onMouseEnter={() => handleHoverHotspot(spot.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => handleHoverHotspot(spot.id)}
            onClick={() => handleSelectHotspot(spot.id, true)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 focus:outline-none cursor-pointer"
          >
            {/* Outer breathing pulse ring */}
            <span
              className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                compact ? "h-5 w-5" : "h-7 w-7"
              } ${
                highlighted ? "scale-125 opacity-95" : "animate-ping opacity-55"
              }`}
              style={{
                border: `1.5px solid ${spot.accentHex}`,
                backgroundColor: highlighted
                  ? `${spot.accentHex}28`
                  : "transparent",
              }}
            />

            {/* Precision beacon core */}
            <span
              className={`relative flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                compact ? "h-4 w-4" : "h-6 w-6"
              } ${
                highlighted
                  ? "scale-115 bg-[#09090B]/95 shadow-[0_0_24px_rgba(214,180,140,0.55)]"
                  : "bg-[#09090B]/80 shadow-[0_0_14px_rgba(0,0,0,0.85)] group-hover:scale-110"
              }`}
              style={{
                borderColor: highlighted
                  ? spot.accentHex
                  : `${spot.accentHex}AA`,
              }}
            >
              <span
                className={`${compact ? "h-1.5 w-1.5" : "h-2 w-2"} rounded-full transition-transform duration-300 group-hover:scale-125`}
                style={{ backgroundColor: spot.accentHex }}
              />
            </span>

            {/* Floating micro-label on desktop hover/active */}
            {!compact && (
              <span
                className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#09090B]/90 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#F4F1EA] backdrop-blur-md transition-all duration-200 ${
                  highlighted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                }`}
              >
                <span style={{ color: spot.accentHex }}>
                  {spot.code.slice(0, 2)}
                </span>{" "}
                {spot.propLabel.toUpperCase()}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-hidden border-t border-white/[0.06] bg-[#09090B] text-[#F4F1EA]"
    >
      {/* Standalone top bar when rendered at /about */}
      {standalone && (
        <header className="relative z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/85 px-4 py-3.5 backdrop-blur-md md:fixed md:inset-x-0 md:top-0 md:border-b-0 md:bg-transparent md:px-8 md:py-6 md:backdrop-blur-none">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              data-cursor="BACK"
              onClick={() => audioEngine.playClickHarmonic()}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#09090B]/80 px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA] backdrop-blur-md transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C89B6E]" />
              <span>ATELIER // HOME</span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-400 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
              ABOUT WORLD
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/#act-03"
              data-cursor="WORK"
              onClick={() => audioEngine.playClickHarmonic()}
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA]"
            >
              <span>PROJECTS</span>
              <ArrowUpRight className="h-3 w-3 text-[#C89B6E]" />
            </Link>
            <button
              type="button"
              data-cursor={muted ? "UNMUTE" : "MUTE"}
              onClick={() => audioEngine.toggle()}
              aria-label={muted ? "Enable sound" : "Mute sound"}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#D6B48C]" />
              )}
              <span className="hidden sm:inline">
                {muted ? "MUTED" : "SOUND"}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* ====================================================================
          DESKTOP STAGE (>= 768px): Full-bleed 2.5D planet + right editorial panel
      ==================================================================== */}
      <div
        ref={desktopStageRef}
        className={`relative hidden w-full overflow-hidden md:flex md:items-center md:justify-end ${
          standalone ? "md:min-h-screen" : "md:min-h-[760px] lg:min-h-[860px]"
        }`}
        style={{ perspective: "1200px" }}
      >
        {/* Locked 16:9 parallax container for planet artwork */}
        <div
          ref={desktopWorldRef}
          style={
            coverBox
              ? {
                  width: `${coverBox.width}px`,
                  height: `${coverBox.height}px`,
                  left: `${coverBox.left}px`,
                  top: `${coverBox.top}px`,
                  willChange: "transform",
                  transformStyle: "preserve-3d",
                }
              : {
                  inset: 0,
                  willChange: "transform",
                  transformStyle: "preserve-3d",
                }
          }
          className="absolute z-0 origin-center"
        >
          {renderPlanetMedia()}
        </div>

        {/* Live Firefly, Hologram Pulse & Stardust 2D Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Smooth left-to-right dark gradient scrim + top/bottom obsidian blend */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "linear-gradient(90deg, rgba(9,9,11,0.06) 0%, rgba(9,9,11,0.10) 44%, rgba(9,9,11,0.72) 60%, rgba(9,9,11,0.92) 78%, rgba(9,9,11,0.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#09090B] via-[#09090B]/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#09090B] via-[#09090B]/50 to-transparent"
        />

        {/* Synced 2.5D Hotspot Beacons Layer above scrim */}
        <div
          ref={desktopHotspotsRef}
          style={
            coverBox
              ? {
                  width: `${coverBox.width}px`,
                  height: `${coverBox.height}px`,
                  left: `${coverBox.left}px`,
                  top: `${coverBox.top}px`,
                  willChange: "transform",
                  transformStyle: "preserve-3d",
                }
              : {
                  inset: 0,
                  willChange: "transform",
                  transformStyle: "preserve-3d",
                }
          }
          className="pointer-events-none absolute z-20 origin-center"
        >
          {renderHotspotPins(false)}
        </div>

        {/* Right-Side Editorial Story Panel (Open Right 45% Twilight Sky) */}
        <div className="relative z-30 w-full max-w-[46%] py-16 pr-8 pl-4 lg:max-w-[44%] lg:pr-14 xl:pr-20">
          <StoryPanel
            activeChapter={activeChapter}
            activeId={activeId}
            onSelect={(id) =>
              id === null
                ? (audioEngine.playClickHarmonic(), setActiveId(null))
                : handleSelectHotspot(id, false)
            }
          />
        </div>
      </div>

      {/* ====================================================================
          MOBILE STACKED LAYOUT (< 768px): Aspect-video globe above story panel
      ==================================================================== */}
      <div className="flex flex-col md:hidden">
        <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
          {renderPlanetMedia()}
          {renderHotspotPins(true)}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#09090B] to-transparent"
          />
        </div>

        <div className="relative z-20 -mt-4 px-5 pb-12 pt-2">
          <StoryPanel
            activeChapter={activeChapter}
            activeId={activeId}
            onSelect={(id) =>
              id === null
                ? (audioEngine.playClickHarmonic(), setActiveId(null))
                : handleSelectHotspot(id, false)
            }
            mobile
          />
        </div>
      </div>
    </section>
  );
}

interface StoryPanelProps {
  activeChapter: HotspotChapter | null;
  activeId: HotspotId | null;
  onSelect: (id: HotspotId | null) => void;
  mobile?: boolean;
}

function StoryPanel({
  activeChapter,
  activeId,
  onSelect,
  mobile = false,
}: StoryPanelProps) {
  return (
    <div className="space-y-5">
      {/* Eyebrow + Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/80 px-3 py-1 backdrop-blur-md">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: activeChapter?.accentHex ?? "#C89B6E",
            }}
          />
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            {activeChapter ? activeChapter.code : "ABOUT // AYUSH N SHETTY"}
          </span>
        </div>

        <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
          {activeChapter ? activeChapter.propLabel.toUpperCase() : "HOVER OR TAP BEACONS"}
        </span>
      </div>

      {/* Main Editorial Card */}
      <div className="rounded-2xl border border-white/[0.09] bg-[#111114]/78 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-6">
        {activeChapter ? (
          <div key={activeChapter.id} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl lg:text-[2.15rem]">
                  {activeChapter.title}{" "}
                  <span
                    className="font-serif italic font-normal"
                    style={{ color: activeChapter.accentHex }}
                  >
                    {activeChapter.serifAccent}
                  </span>
                </h2>
              </div>
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03]">
                {renderChapterIcon(
                  activeChapter.icon,
                  activeChapter.accentHex
                )}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              {activeChapter.summary}
            </p>

            <ul className="space-y-2 border-t border-white/[0.08] pt-3.5">
              {activeChapter.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: activeChapter.accentHex }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeChapter.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl lg:text-[2.25rem]">
                Builder of{" "}
                <span className="font-serif italic font-normal text-[#D6B48C]">
                  living software.
                </span>
              </h2>
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C89B6E]/30 bg-[#C89B6E]/10">
                <Sparkles className="h-3.5 w-3.5 text-[#D6B48C]" />
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              Bengaluru-based Full-Stack Product Engineer &amp; AI / Web3
              Systems Builder. I craft zero-latency interfaces, autonomous local
              AI workflows, and products that feel human around the edges.
            </p>

            <div className="grid grid-cols-1 gap-2.5 border-t border-white/[0.08] pt-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="font-mono text-[9px] tracking-[0.18em] text-[#C89B6E]">
                  SHIPPED IN PRODUCTION
                </div>
                <div className="mt-1 text-xs leading-snug text-zinc-300">
                  Avarch LLC, EIPsInsight v2.0, DieCast Engine &amp; InterTalk
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="font-mono text-[9px] tracking-[0.18em] text-[#C89B6E]">
                  EXPLORE THIS WORLD
                </div>
                <div className="mt-1 text-xs leading-snug text-zinc-300">
                  {mobile
                    ? "Tap a glowing beacon or topic pill below."
                    : "Hover or click the 4 glowing beacons on the planet."}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Topic Pills (Overview + 01..04) */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="About Ayush world chapters"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeId === null}
          data-cursor="RESET"
          onClick={() => onSelect(null)}
          className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] transition-all cursor-pointer ${
            activeId === null
              ? "border-[#C89B6E]/70 bg-[#C89B6E]/15 text-[#F4F1EA]"
              : "border-white/[0.08] bg-[#111114]/70 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
          }`}
        >
          OVERVIEW
        </button>

        {HOTSPOTS.map((spot) => {
          const selected = activeId === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-cursor="TOPIC"
              onClick={() => onSelect(spot.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.13em] transition-all cursor-pointer ${
                selected
                  ? "border-[#D6B48C]/70 bg-white/[0.1] text-[#F4F1EA]"
                  : "border-white/[0.08] bg-[#111114]/70 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: spot.accentHex }}
              />
              <span>{spot.code.slice(0, 2)}</span>
              <span>{spot.shortLabel.toUpperCase()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
