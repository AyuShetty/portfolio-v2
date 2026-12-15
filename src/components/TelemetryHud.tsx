"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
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
  Mail,
  FileDown,
  Send,
  Sun,
  Moon,
  X,
} from "lucide-react";
import {
  SHADER_THEMES,
  SHADER_THEME_ORDER,
  type AmbientTone,
  type ShaderThemeId,
} from "@/lib/themes";
import { audioEngine } from "@/lib/audio";
import { trackEvent } from "@/lib/analytics";
import { scrollToSection } from "@/components/SmoothScroll";

interface TelemetryHudProps {
  activeTheme: ShaderThemeId;
  onThemeChange: (theme: ShaderThemeId) => void;
  ambientTone?: AmbientTone;
  onAmbientToneToggle?: () => void;
}

const ACT_ROUTES = [
  { id: "#act-01", code: "01", label: "LIQUID TITANIUM HERO" },
  { id: "#act-02", code: "02", label: "CRAFT & OBSESSION" },
  { id: "#act-03", code: "03", label: "PROJECT VAULT" },
  { id: "#act-04", code: "04", label: "ATELIER TERMINAL" },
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
  ambientTone = "night",
  onAmbientToneToggle,
}: TelemetryHudProps) {
  const [istTime, setIstTime] = useState<string>("--:--:--");
  const [muted, setMuted] = useState<boolean>(true);
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [pingOpen, setPingOpen] = useState<boolean>(false);
  const [emailCopied, setEmailCopied] = useState<boolean>(false);
  const pingBtnRef = useRef<HTMLButtonElement>(null);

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

  // Cmd+K / Ctrl+K and Esc shortcut listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        audioEngine.playClickHarmonic();
        setPingOpen(false);
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setPingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handlePingMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const el = pingBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.25;
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.25;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handlePingLeave = () => {
    if (pingBtnRef.current) {
      pingBtnRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  const currentTheme = SHADER_THEMES[activeTheme];

  const handleSelectTheme = (themeId: ShaderThemeId) => {
    if (themeId === activeTheme) return;
    onThemeChange(themeId);
    audioEngine.playModeSwitchSweep();
    trackEvent("shader_mode_switch", { mode: themeId });
  };

  const handleToggleSound = () => {
    const nextMuted = audioEngine.toggleMute();
    trackEvent("sound_toggle", { enabled: !nextMuted });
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

        {/* Calm Material Mode + Ambient Tone + Sound + PING + Cmd+K */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {/* IST Ambient Tone Toggle (DAY / NIGHT) */}
          {onAmbientToneToggle && (
            <button
              type="button"
              data-cursor="AMBIENT"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => {
                audioEngine.playClickHarmonic();
                onAmbientToneToggle();
              }}
              title={`IST Ambient Tone: ${ambientTone.toUpperCase()} (click to toggle)`}
              aria-label={`Toggle ambient tone (currently ${ambientTone})`}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
            >
              {ambientTone === "day" ? (
                <Sun className="h-3 w-3 text-[#D6B48C]" />
              ) : (
                <Moon className="h-3 w-3 text-zinc-400" />
              )}
              <span>{ambientTone === "day" ? "DAY" : "NIGHT"}</span>
            </button>
          )}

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
              <Volume2 className="h-3.5 w-3.5 text-[#D6B48C] animate-pulse" />
            )}
            <span className="hidden sm:inline">
              {muted ? "MUTED" : "SOUND"}
            </span>
          </button>

          {/* Magnetic PING Quick-Connect Button */}
          <button
            ref={pingBtnRef}
            type="button"
            data-cursor="PING"
            onMouseMove={handlePingMove}
            onMouseLeave={handlePingLeave}
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => {
              audioEngine.playClickHarmonic();
              setCmdOpen(false);
              const nextOpen = !pingOpen;
              setPingOpen(nextOpen);
              if (nextOpen) {
                trackEvent("ping_modal_open");
              }
            }}
            aria-label="Open Quick-Connect Modal"
            className="flex items-center gap-1.5 rounded-full border border-[#D6B48C]/45 bg-[#D6B48C]/15 px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F4F1EA] backdrop-blur-md transition-[transform,border-color,background-color] duration-200 ease-out hover:border-[#D6B48C] hover:bg-[#D6B48C]/25 cursor-pointer will-change-transform"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D6B48C] animate-pulse" />
            <span>PING</span>
          </button>

          {/* Cmd+K Trigger */}
          <button
            type="button"
            data-cursor="INDEX"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setPingOpen(false);
              setCmdOpen((prev) => !prev);
            }}
            className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>
        </div>
      </header>

      {/* Quick-Connect Modal (PING) */}
      {pingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick-Connect Modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/82 px-4 py-8 backdrop-blur-md"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setPingOpen(false);
          }}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#D6B48C]/35 bg-[#111114] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#D6B48C]">
                <Send className="h-3.5 w-3.5" />
                <span>DIRECT COMMS // QUICK-CONNECT</span>
              </div>
              <button
                type="button"
                data-cursor="CLOSE"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setPingOpen(false);
                }}
                aria-label="Close Quick-Connect Modal"
                className="flex items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-zinc-400 hover:border-[#D6B48C] hover:text-[#F4F1EA] cursor-pointer"
              >
                <span>ESC</span>
                <X className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-5 space-y-1.5">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#F4F1EA]">
                AYUSH N{" "}
                <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  Shetty
                </span>
              </h2>
              <p className="font-mono text-[11px] tracking-[0.1em] text-zinc-400">
                BENGALURU, IN ({istTime} IST) // AVAILABLE FOR FULL-TIME ROLES
              </p>
            </div>

            {/* Primary Email Actions */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                data-cursor="COPY"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={handleCopyEmail}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#F4F1EA] px-4 py-3 font-mono text-[11px] font-bold tracking-[0.14em] text-[#09090B] transition-colors hover:bg-[#D6B48C] cursor-pointer"
              >
                {emailCopied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{emailCopied ? "COPIED EMAIL" : "COPY EMAIL"}</span>
              </button>

              <a
                href="mailto:ayush.avarch@gmail.com"
                data-cursor="MAIL"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center justify-center gap-2 rounded-2xl border border-[#D6B48C]/45 bg-[#D6B48C]/12 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:bg-[#D6B48C]/20"
              >
                <Mail className="h-3.5 w-3.5 text-[#D6B48C]" />
                <span>OPEN MAILTO</span>
              </a>
            </div>

            <div className="mt-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2 text-center font-mono text-[11px] tracking-[0.12em] text-zinc-300 select-all">
              ayush.avarch@gmail.com
            </div>

            {/* Social & Resume Links */}
            <div className="mt-5 space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <a
                  href="https://github.com/AyuShetty"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C]"
                >
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href="https://linkedin.com/in/ayushetty"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C]"
                >
                  <span>LINKEDIN</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href="https://x.com/AyuShettyEth"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C]"
                >
                  <span>X</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

              <a
                href="/Ayush-N-Shetty-Resume.pdf"
                download="Ayush-N-Shetty-Resume.pdf"
                data-cursor="RESUME"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex w-full items-center justify-between rounded-2xl border border-[#C89B6E]/40 bg-[#C89B6E]/10 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:bg-[#D6B48C]/20"
              >
                <span className="flex items-center gap-2">
                  <FileDown className="h-4 w-4 text-[#D6B48C]" />
                  <span>DOWNLOAD RESUME PDF</span>
                </span>
                <span className="text-[10px] text-[#D6B48C]">PDF</span>
              </a>
            </div>
          </div>
        </div>
      )}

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
                    <span>OPEN /about — BEYOND THE CODE</span>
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
