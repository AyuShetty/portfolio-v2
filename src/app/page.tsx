"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileDown, Info, Layers, X } from "lucide-react";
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
  SHADER_THEME_ORDER,
  SHADER_THEMES,
  type ShaderThemeId,
} from "@/lib/themes";
import { audioEngine } from "@/lib/audio";

export default function HomePage() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [shaderTheme, setShaderTheme] = useState<ShaderThemeId>("titanium");
  const [intentOpen, setIntentOpen] = useState(false);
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
  const pageBg = themeCfg.canvasBgHex;
  const vignetteEdge = isAlabaster
    ? "rgba(18, 17, 16, 0.72)"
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
      />

      <main
        data-shader-theme={shaderTheme}
        className="relative text-[#F4F1EA] transition-colors duration-700"
        style={{ backgroundColor: pageBg }}
      >
        {/* ACT 01 // THE LIQUID TITANIUM HERO STAGE */}
        <section
          id="act-01"
          ref={heroContainerRef}
          className="relative flex h-screen min-h-[640px] w-full flex-col justify-between overflow-hidden px-5 pb-6 pt-20 md:px-10 md:pb-8 md:pt-24"
        >
          {/* Ambient Architectural Grid, Theme Glow & Radial Vignette */}
          <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-45" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              background: themeCfg.ambientGlow,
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

          {/* Top Minimal Telemetry Row */}
          <div className="pointer-events-none relative z-20 flex flex-wrap items-center justify-between gap-4">
            <div className="hero-reveal opacity-0 pointer-events-auto relative flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/75 px-3.5 py-1 backdrop-blur-md">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: themeCfg.accentHex }}
                />
                <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-300">
                  AYUSH SHETTY // V2
                </span>
              </div>

              <button
                type="button"
                data-cursor="INTENT"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setIntentOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#111114]/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#D6B48C] backdrop-blur-md transition-colors hover:border-[#C89B6E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <Info className="h-3 w-3" />
                <span>WHY THIS FORM</span>
              </button>

              {intentOpen && (
                <div
                  role="dialog"
                  aria-label="Sculpture design intent"
                  className="absolute left-0 top-10 z-30 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[#C89B6E]/40 bg-[#0D0D11]/95 p-4 font-mono shadow-2xl backdrop-blur-md sm:w-96"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 text-[10px] tracking-[0.18em] text-[#D6B48C]">
                    <span>OBJECT INTENT // PHILOSOPHY</span>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClickHarmonic();
                        setIntentOpen(false);
                      }}
                      aria-label="Close intent panel"
                      className="text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5 text-[11px] leading-relaxed">
                    <div>
                      <span className="font-bold text-[#F4F1EA]">
                        01. SPHERICAL SHELL
                      </span>
                      <p className="text-zinc-400">
                        Analytical thinking &amp; structural clarity: holding complex systems together under real-world constraints.
                      </p>
                    </div>
                    <div>
                      <span className="font-bold text-[#F4F1EA]">
                        02. FLUID DEFORMATION
                      </span>
                      <p className="text-zinc-400">
                        Adaptability in motion: reshaping in real time to new stacks, domains, and feedback without breaking form.
                      </p>
                    </div>
                    <div>
                      <span className="font-bold text-[#F4F1EA]">
                        03. ORBITAL RING &amp; FIELD
                      </span>
                      <p className="text-zinc-400">
                        Closed-loop iteration &amp; curiosity: shipping, measuring, and refining with intent.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="hero-reveal opacity-0 hidden md:flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/80 px-3 py-1.5 font-mono backdrop-blur-md">
              <span className="text-[10px] tracking-[0.16em] text-[#F4F1EA]">
                {themeCfg.label}
              </span>
              <div className="flex items-center gap-1.5 border-l border-white/10 pl-2">
                {SHADER_THEME_ORDER.map((id) => {
                  const cfg = SHADER_THEMES[id];
                  const active = id === shaderTheme;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-cursor="FINISH"
                      aria-label={`Switch sculpture finish to ${cfg.label}`}
                      onClick={() => {
                        audioEngine.playClickHarmonic();
                        setShaderTheme(id);
                      }}
                      className={`pointer-events-auto h-3 w-3 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? "scale-125 border-white"
                          : "border-white/30 opacity-60 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: cfg.accentHex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Center-Lower Editorial Kinetic Headline */}
          <div className="pointer-events-none relative z-10 my-auto flex flex-col justify-end pt-6 md:pt-10">
            <h1 className="hero-reveal opacity-0 select-none leading-[0.84]">
              <span className="block font-display text-[15vw] font-extrabold uppercase tracking-[-0.045em] text-[#F4F1EA] drop-shadow-[0_12px_40px_rgba(0,0,0,0.75)] sm:text-[13vw] md:text-[10.5vw]">
                AYUSH
              </span>
              <span className="-mt-2 block font-serif text-[16.5vw] italic font-normal tracking-[-0.02em] text-[#D6B48C] sm:text-[14vw] md:-mt-3 md:text-[11.2vw]">
                Shetty
              </span>
            </h1>

            <p className="hero-reveal opacity-0 mt-3 max-w-xl font-serif italic text-lg leading-snug text-[#F4F1EA]/90 sm:text-xl md:mt-4 md:text-2xl">
              AI Systems, Full-Stack &amp; Web3 Engineer.
            </p>

            {/* Minimal Above-the-Fold Action Pills */}
            <div className="hero-reveal opacity-0 pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/projects"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#F4F1EA]"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>PROJECTS</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="/Ayush-N-Shetty-Resume.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="RESUME"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114]/85 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-zinc-300 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
              >
                <FileDown className="h-3.5 w-3.5 text-[#D6B48C]" />
                <span>RESUME</span>
              </a>
            </div>
          </div>

          {/* Bottom Bar & Scroll Indicator */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-3.5">
            <div className="hero-reveal opacity-0 flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-zinc-400">
              <span className="text-[#F4F1EA]">BENGALURU · UTC+05:30</span>
              <span className="text-zinc-700">/</span>
              <a
                href="https://v1.ayushetty.me"
                target="_blank"
                rel="noreferrer"
                className="text-[#D6B48C] underline-offset-4 hover:underline"
              >
                V1 ARCHIVE
              </a>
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
              <span className="text-zinc-700">/</span>
              <a
                href="https://instagram.com/ayushetty.eth"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center gap-1 text-zinc-400 transition-colors hover:text-[#D6B48C]"
              >
                <span>IG</span>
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
