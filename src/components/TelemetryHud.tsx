"use client";

import { useEffect, useState } from "react";
import {
  Volume2,
  VolumeX,
  Command,
  Activity,
  Sparkles,
  Navigation,
  Copy,
  Check,
  ArrowUpRight,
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
  { id: "#act-01", code: "01", label: "LIQUID CHROME HERO" },
  { id: "#act-02", code: "02", label: "CRAFT & OBSESSION" },
  { id: "#act-03", code: "03", label: "PROJECT VAULT" },
  { id: "#act-04", code: "04", label: "PHYSICS SKILL ARENA" },
  { id: "#act-05", code: "05", label: "CONTACT PIT-WALL" },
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
  const [fps, setFps] = useState<number>(60);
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

  // Live FPS telemetry meter
  useEffect(() => {
    let frames = 0;
    let lastSample = performance.now();
    let rafId = 0;

    const sample = (now: number) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 500) {
        const measured = Math.round((frames * 1000) / elapsed);
        setFps(Math.min(144, Math.max(1, measured)));
        frames = 0;
        lastSample = now;
      }
      rafId = window.requestAnimationFrame(sample);
    };

    rafId = window.requestAnimationFrame(sample);
    return () => window.cancelAnimationFrame(rafId);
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
        {/* Top-Left Identity & Bengaluru IST Clock */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-[#07080A]/70 px-3.5 py-2 backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: currentTheme.accentHex }}
          />
          <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-zinc-100">
            AYU.OS
          </span>
          <span className="hidden sm:inline text-zinc-600">/</span>
          <span className="hidden sm:inline font-mono text-[11px] tracking-[0.14em] text-zinc-400">
            BLR {istTime} IST
          </span>
        </div>

        {/* Top-Right Telemetry Controls: FPS + Shader Switcher + Sound + Cmd+K */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* FPS Readout */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07080A]/70 px-3 py-2 font-mono text-[11px] tracking-[0.14em] text-zinc-300 backdrop-blur-md">
            <Activity className="h-3 w-3 text-[#CCFF00]" />
            <span className="tabular-nums">{fps} FPS</span>
          </div>

          {/* Shader Mode Switcher Pill */}
          <div
            className="flex items-center gap-1 rounded-full border border-white/10 bg-[#07080A]/75 p-1 backdrop-blur-md"
            role="group"
            aria-label="Shader theme switcher"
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
                  title={cfg.label}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] transition-all cursor-pointer ${
                    isActive
                      ? "bg-white/12 text-white font-semibold"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-transform"
                    style={{
                      backgroundColor: cfg.accentHex,
                      transform: isActive ? "scale(1.25)" : "scale(0.9)",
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
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07080A]/75 px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-200 backdrop-blur-md transition-colors hover:border-[#CCFF00]/50 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#CCFF00]" />
            )}
            <span className="hidden sm:inline">
              {muted ? "MUTED" : "AUDIO"}
            </span>
          </button>

          {/* Cmd+K Trigger */}
          <button
            type="button"
            data-cursor="OPEN"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setCmdOpen((prev) => !prev);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07080A]/75 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-200 backdrop-blur-md transition-colors hover:border-[#CCFF00]/60 hover:text-[#CCFF00] cursor-pointer"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
        </div>
      </header>

      {/* Quick Telemetry Command Modal (Cmd+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 sm:pt-24 backdrop-blur-sm overflow-y-auto pb-12"
          onClick={() => setCmdOpen(false)}
        >
          <div
            data-lenis-prevent
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0C0E13]/95 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#CCFF00]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AYU.OS // TELEMETRY CONSOLE</span>
              </div>
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="font-mono text-[10px] tracking-[0.16em] text-zinc-400 hover:text-white cursor-pointer"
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
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-zinc-200 transition-colors hover:border-[#CCFF00]/60 hover:bg-[#CCFF00]/10 hover:text-white cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[#CCFF00]">{act.code}</span>
                      <span>{act.label}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                  </button>
                ))}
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
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 font-mono text-[11px] tracking-[0.12em] text-zinc-200 transition-colors hover:border-[#CCFF00]/60 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {muted ? (
                      <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#CCFF00]" />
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
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 font-mono text-[11px] tracking-[0.12em] text-zinc-200 transition-colors hover:border-[#CCFF00]/60 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {emailCopied ? (
                      <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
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

            {/* Shader Switcher */}
            <div className="mt-4 space-y-2">
              <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                SWITCH SHADER PIPELINE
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
                          ? "border-[#CCFF00]/70 bg-[#CCFF00]/10 text-white"
                          : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25"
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

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.14em] text-zinc-500">
              <span>AUDIO ENGINE: {muted ? "MUTED" : "ACTIVE"}</span>
              <span>BLR {istTime} IST // {fps} FPS</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
