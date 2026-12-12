"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Volume2,
  VolumeX,
  Command,
  Sparkles,
  Navigation,
  Copy,
  Check,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import {
  SHADER_THEMES,
  SHADER_THEME_ORDER,
  type ShaderThemeId,
} from "@/lib/themes";
import { audioEngine } from "@/lib/audio";
import { scrollToSection } from "@/components/SmoothScroll";

interface TelemetryHudProps {
  activeTheme: ShaderThemeId;
  onThemeChange: (theme: ShaderThemeId) => void;
}

const ACT_ROUTES = [
  { id: "#act-01", code: "01", label: "LIQUID TITANIUM HERO" },
  { id: "#about", code: "AB", label: "ABOUT AYUSH // WORLD" },
  { id: "#act-02", code: "02", label: "CRAFT & OBSESSION" },
  { id: "#act-03", code: "03", label: "PROJECT VAULT" },
  { id: "#act-04", code: "04", label: "3D DOME GALLERY" },
  { id: "#act-05", code: "05", label: "PHYSICS SKILL ARENA" },
  { id: "#act-06", code: "06", label: "CONTACT ATELIER" },
];

function getBengaluruTime(): string {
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

export function TelemetryHud({
  activeTheme,
  onThemeChange,
}: TelemetryHudProps) {
  const [istTime, setIstTime] = useState<string>("--:--:--");
  const [muted, setMuted] = useState<boolean>(true);
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [emailCopied, setEmailCopied] = useState<boolean>(false);

  // Sync sound state from audioEngine
  useEffect(() => {
    return audioEngine.subscribe(setMuted);
  }, []);

  // Live Bengaluru IST clock
  useEffect(() => {
    const updateClock = () => setIstTime(getBengaluruTime());
    const rafId = window.requestAnimationFrame(updateClock);
    const interval = window.setInterval(updateClock, 1000);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(interval);
    };
  }, []);

  // Cmd+K / Ctrl+K shortcut listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        audioEngine.playClickHarmonic();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentTheme = SHADER_THEMES[activeTheme];

  const handleSelectTheme = (themeId: ShaderThemeId) => {
    if (themeId === activeTheme) return;
    onThemeChange(themeId);
    audioEngine.playModeSwitchSweep();
  };

  const handleToggleSound = () => {
    audioEngine.toggle();
  };

  const handleJumpAct = (target: string) => {
    audioEngine.playClickHarmonic();
    setCmdOpen(false);
    scrollToSection(target);
  };

  const handleCopyEmail = async () => {
    audioEngine.playClickHarmonic();
    try {
      await navigator.clipboard.writeText("ayush.avarch@gmail.com");
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      window.location.href = "mailto:ayush.avarch@gmail.com";
    }
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-4 md:px-8 md:py-6">
        {/* Minimal Identity, Live Bengaluru IST & About Route */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-4 py-2 backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
              style={{ backgroundColor: currentTheme.accentHex }}
            />
            <span className="font-serif italic text-sm tracking-normal text-[#F4F1EA]">
              Ayush Shetty
            </span>
            <span className="hidden sm:inline text-zinc-700">·</span>
            <span className="hidden sm:inline font-mono text-[10px] tracking-[0.16em] text-zinc-400 tabular-nums">
              {istTime} IST
            </span>
          </div>

          <Link
            href="/about"
            data-cursor="ABOUT"
            onClick={() => audioEngine.playClickHarmonic()}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#D6B48C]"
          >
            <Globe className="h-3 w-3 text-[#C89B6E]" />
            <span>ABOUT</span>
          </Link>
        </div>

        {/* Calm Material Mode + Sound + Cmd+K */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Material Mode Switcher */}
          <div
            className="flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 p-1 backdrop-blur-md"
            role="group"
            aria-label="Material shader mode"
          >
            {SHADER_THEME_ORDER.map((id) => {
              const cfg = SHADER_THEMES[id];
              const isActive = id === activeTheme;
              return (
                <button
                  key={id}
                  type="button"
                  data-cursor="MODE"
                  onClick={() => handleSelectTheme(id)}
                  title={`${cfg.label} — ${cfg.subtitle}`}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] transition-all cursor-pointer ${
                    isActive
                      ? "bg-white/[0.1] text-[#F4F1EA] font-medium"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-transform"
                    style={{
                      backgroundColor: cfg.accentHex,
                      transform: isActive ? "scale(1.2)" : "scale(0.85)",
                    }}
                  />
                  <span className="hidden md:inline">{cfg.label}</span>
                  <span className="md:hidden">{cfg.shortCode}</span>
                </button>
              );
            })}
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            data-cursor={muted ? "UNMUTE" : "MUTE"}
            onClick={handleToggleSound}
            aria-label={muted ? "Enable sound" : "Mute sound"}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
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

          {/* Cmd+K Trigger */}
          <button
            type="button"
            data-cursor="INDEX"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setCmdOpen((prev) => !prev);
            }}
            className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
        </div>
      </header>

      {/* Architectural Command Console (Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#09090B]/80 px-4 pt-16 sm:pt-24 backdrop-blur-md overflow-y-auto pb-12"
          onClick={() => setCmdOpen(false)}
        >
          <div
            data-lenis-prevent
            className="w-full max-w-xl rounded-2xl border border-white/[0.08] bg-[#111114]/95 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#D6B48C]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ATELIER // NAVIGATION CONSOLE</span>
              </div>
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 hover:text-[#F4F1EA] cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Jump to Act */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                <Navigation className="h-3 w-3" />
                <span>JUMP TO STAGE ACT</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {ACT_ROUTES.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onMouseEnter={() => audioEngine.playHoverTick()}
                    onClick={() => handleJumpAct(act.id)}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-zinc-300 transition-colors hover:border-[#D6B48C]/50 hover:bg-[#D6B48C]/10 hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[#C89B6E]">{act.code}</span>
                      <span>{act.label}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                  </button>
                ))}
                <Link
                  href="/about"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setCmdOpen(false);
                  }}
                  className="flex items-center justify-between rounded-xl border border-[#C89B6E]/35 bg-[#C89B6E]/10 px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:bg-[#C89B6E]/20"
                >
                  <span className="flex items-center gap-2">
                    <Globe className="h-3.5 w-3.5 text-[#D6B48C]" />
                    <span>OPEN /about WORLD</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#D6B48C]" />
                </Link>
              </div>
            </div>

            {/* Quick System Actions: Sound + Copy Email */}
            <div className="mt-4 space-y-2">
              <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                SYSTEM &amp; DIRECT COMMS
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={handleToggleSound}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 font-mono text-[11px] tracking-[0.12em] text-zinc-200 transition-colors hover:border-[#D6B48C]/50 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {muted ? (
                      <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#D6B48C]" />
                    )}
                    <span>{muted ? "ENABLE AUDIO SYNTH" : "MUTE AUDIO SYNTH"}</span>
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {muted ? "OFF" : "ON"}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={handleCopyEmail}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 font-mono text-[11px] tracking-[0.12em] text-zinc-200 transition-colors hover:border-[#D6B48C]/50 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {emailCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#D6B48C]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                    <span>
                      {emailCopied ? "COPIED EMAIL" : "COPY EMAIL"}
                    </span>
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    ayush.avarch
                  </span>
                </button>
              </div>
            </div>

            {/* Material Mode Switcher */}
            <div className="mt-4 space-y-2">
              <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                SWITCH MATERIAL FINISH
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SHADER_THEME_ORDER.map((id) => {
                  const cfg = SHADER_THEMES[id];
                  const active = id === activeTheme;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        handleSelectTheme(id);
                        setCmdOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 font-mono text-[11px] tracking-[0.12em] transition-colors cursor-pointer ${
                        active
                          ? "border-[#D6B48C]/60 bg-[#D6B48C]/10 text-[#F4F1EA]"
                          : "border-white/[0.08] bg-white/[0.02] text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: cfg.accentHex }}
                        />
                        {cfg.label}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {cfg.shortCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[10px] tracking-[0.14em] text-zinc-500">
              <span>AUDIO: {muted ? "MUTED" : "ACTIVE"}</span>
              <span>BLR {istTime} IST</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
