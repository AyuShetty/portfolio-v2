"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight, Terminal } from "lucide-react";
import { Preloader } from "@/components/Preloader";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll, scrollToSection } from "@/components/SmoothScroll";
import { TelemetryHud } from "@/components/TelemetryHud";
import { HeroCanvas } from "@/components/HeroCanvas";
import { CraftSectors } from "@/components/CraftSectors";
import { ProjectVault } from "@/components/ProjectVault";
import { AtelierTerminal } from "@/components/AtelierTerminal";
import { SkillPlayground } from "@/components/SkillPlayground";
import { ContactPitWall } from "@/components/ContactPitWall";
import {
  getIstAmbientTone,
  SHADER_THEMES,
  type AmbientTone,
  type ShaderThemeId,
} from "@/lib/themes";
import { audioEngine } from "@/lib/audio";

export default function HomePage() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [shaderTheme, setShaderTheme] = useState<ShaderThemeId>("titanium");
  const [ambientTone, setAmbientTone] = useState<AmbientTone>("night");
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const heroAnimatedRef = useRef(false);

  const runHeroReveal = useCallback(() => {
    if (heroAnimatedRef.current || !heroContainerRef.current) return;
    heroAnimatedRef.current = true;

    const targets = heroContainerRef.current.querySelectorAll(".hero-reveal");
    if (targets.length === 0) return;

    gsap.fromTo(
      targets,
      { y: 38, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.075,
        ease: "power4.out",
      }
    );
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    runHeroReveal();
  }, [runHeroReveal]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setAmbientTone(getIstAmbientTone());
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Throttled passive scroll listener modulating Web Audio low-pass filter
  useEffect(() => {
    let rafPending = false;
    const updateDepth = () => {
      rafPending = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const normalized = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      audioEngine.setScrollDepth(normalized);
    };
    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(updateDepth);
    };
    updateDepth();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const themeCfg = SHADER_THEMES[shaderTheme];
  const isAlabaster = shaderTheme === "alabaster";
  const isDay = ambientTone === "day";
  const pageBg = isAlabaster
    ? themeCfg.canvasBgHex
    : isDay && shaderTheme === "titanium"
      ? "#0D0D10"
      : isDay && shaderTheme === "obsidian"
        ? "#0E0D0C"
        : themeCfg.canvasBgHex;
  const vignetteEdge = isAlabaster
    ? "rgba(18, 17, 16, 0.72)"
    : isDay
      ? "rgba(13, 13, 16, 0.72)"
      : "rgba(9, 9, 11, 0.72)";

  return (
    <SmoothScroll>
      {!preloaderDone && (
        <Preloader
          onRevealStart={runHeroReveal}
          onComplete={handlePreloaderComplete}
        />
      )}
      <MagneticCursor />
      <TelemetryHud
        activeTheme={shaderTheme}
        onThemeChange={setShaderTheme}
        ambientTone={ambientTone}
        onAmbientToneToggle={() =>
          setAmbientTone((prev) => (prev === "day" ? "night" : "day"))
        }
      />

      <main
        data-ambient-tone={ambientTone}
        data-shader-theme={shaderTheme}
        className="relative text-[#F4F1EA] transition-colors duration-700"
        style={{ backgroundColor: pageBg }}
      >
        {/* ACT 01 // THE LIQUID TITANIUM HERO STAGE */}
        <section
          id="act-01"
          ref={heroContainerRef}
          className="relative flex h-screen min-h-[680px] w-full flex-col justify-between overflow-hidden px-5 pb-7 pt-24 md:px-10 md:pb-10 md:pt-28"
        >
          {/* Ambient Architectural Grid, Theme Glow & Radial Vignette */}
          <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-45" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              background: isDay && !isAlabaster
                ? "radial-gradient(ellipse 72% 56% at 50% 42%, rgba(214, 180, 140, 0.065) 0%, transparent 74%)"
                : themeCfg.ambientGlow,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle at 50% 48%, transparent 18%, ${vignetteEdge} 72%, ${pageBg} 100%)`,
            }}
          />

          {/* Interactive Custom GLSL WebGL Sculpture */}
          <HeroCanvas theme={shaderTheme} />

          {/* Top Editorial Telemetry Row */}
          <div className="pointer-events-none relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="hero-reveal opacity-0 space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/75 px-3.5 py-1 backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: themeCfg.accentHex }}
                />
                <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-300">
                  CRAFT &amp; OBSESSION // ATELIER EDITION
                </span>
              </div>
              <p className="max-w-xs font-mono text-[11px] leading-relaxed tracking-[0.12em] text-zinc-400">
                FULL-STACK PRODUCT ENGINEER &amp; AI / WEB3 SYSTEMS BUILDER.{" "}
                <span className="font-serif italic text-sm tracking-normal text-[#F4F1EA]/90">
                  Zero-latency digital instruments.
                </span>
              </p>
            </div>

            <div className="hero-reveal opacity-0 hidden md:flex flex-col items-end font-mono text-[11px] tracking-[0.16em] text-zinc-400">
              <span className="text-[#F4F1EA]">
                FINISH :: {themeCfg.label}
              </span>
              <span className="text-zinc-500">
                {themeCfg.subtitle}
              </span>
            </div>
          </div>

          {/* Center-Lower Editorial Kinetic Headline */}
          <div className="pointer-events-none relative z-10 my-auto flex flex-col justify-end pt-10 md:pt-16">
            <div className="hero-reveal opacity-0 mb-2 flex items-center gap-3 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C] md:mb-3">
              <Terminal className="h-3.5 w-3.5" />
              <span>ACT 01 // ARCHITECT PROFILE</span>
            </div>

            <h1 className="hero-reveal opacity-0 select-none leading-[0.84]">
              <span className="block font-display text-[15.5vw] font-extrabold uppercase tracking-[-0.045em] text-[#F4F1EA] drop-shadow-[0_12px_40px_rgba(0,0,0,0.75)] sm:text-[13.5vw] md:text-[10.8vw]">
                AYUSH
              </span>
              <span className="-mt-2 block font-serif text-[17vw] italic font-normal tracking-[-0.02em] text-[#D6B48C] sm:text-[14.5vw] md:-mt-4 md:text-[11.5vw]">
                Shetty
              </span>
            </h1>

            <p className="hero-reveal opacity-0 mt-4 max-w-2xl font-serif italic text-lg leading-snug text-[#F4F1EA]/90 sm:text-xl md:mt-5 md:text-2xl">
              Engineering zero-latency AI systems, resilient infrastructure, and tactile web architecture.
            </p>
          </div>

          {/* Bottom Bar & Scroll Indicator */}
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-white/[0.08] pt-4">
            <div className="hero-reveal opacity-0 pointer-events-none space-y-1 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              <div className="text-[#F4F1EA]">
                BASE :: BENGALURU, INDIA (UTC+05:30)
              </div>
              <div className="text-zinc-500">
                PORTFOLIO V2 // V1 ARCHIVE AT{" "}
                <a
                  href="https://v1.ayushetty.me"
                  target="_blank"
                  rel="noreferrer"
                  className="pointer-events-auto text-[#D6B48C] underline-offset-4 hover:underline"
                >
                  V1.AYUSHETTY.ME
                </a>
              </div>
            </div>

            <button
              type="button"
              data-cursor="SCROLL"
              onClick={() => {
                audioEngine.playClickHarmonic();
                scrollToSection("#act-02");
              }}
              className="hero-reveal opacity-0 group flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#111114]/75 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA] backdrop-blur-md transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C] cursor-pointer"
            >
              <span>SCROLL TO ENTER</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C89B6E]" />
            </button>

            <div className="hero-reveal opacity-0 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em]">
              <a
                href="https://github.com/AyuShetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-1 text-zinc-400 transition-colors hover:text-[#D6B48C]"
              >
                <span>GITHUB</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="https://linkedin.com/in/ayushetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-1 text-zinc-400 transition-colors hover:text-[#D6B48C]"
              >
                <span>LINKEDIN</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="https://x.com/AyuShettyEth"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-1 text-zinc-400 transition-colors hover:text-[#D6B48C]"
              >
                <span>X</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>

        {/* ACT 02 // PINNED HORIZONTAL CRAFT & OBSESSION SECTORS */}
        <CraftSectors />

        {/* ACT 03 // VELOCITY-WARPED PROJECT VAULT & CASE STUDY DRAWER */}
        <ProjectVault />

        {/* ACT 04 // INTERACTIVE ATELIER SYSTEMS TERMINAL */}
        <AtelierTerminal />

        {/* ACT 05 // INTERACTIVE PHYSICS SKILL ARENA */}
        <SkillPlayground />

        {/* ACT 06 // KINETIC VELOCITY MARQUEE & MAGNETIC CONTACT ATELIER */}
        <ContactPitWall />
      </main>
    </SmoothScroll>
  );
}
