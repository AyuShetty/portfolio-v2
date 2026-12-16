"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Disc3,
  Flame,
  Gauge,
  Globe,
  HeartHandshake,
  Layers,
  MapPin,
  Pause,
  Play,
  Radio,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { audioEngine, type VinylMood } from "@/lib/audio";
import { trackEvent } from "@/lib/analytics";
import { ScrollNextPortal } from "@/components/ScrollNextPortal";

interface VinylTrack {
  id: VinylMood;
  title: string;
  vibe: string;
  bpm: string;
  duration: string;
  accent: string;
}

const VINYL_TRACKS: VinylTrack[] = [
  {
    id: "lofi",
    title: "Late-Night Lo-Fi",
    vibe: "Warm Rhodes, Tape Hiss & Rain",
    bpm: "84 BPM",
    duration: "03:42",
    accent: "#D6B48C",
  },
  {
    id: "synth",
    title: "Midnight Synth",
    vibe: "Analog Juno Pad & Sub Pulse",
    bpm: "108 BPM",
    duration: "04:18",
    accent: "#C89B6E",
  },
  {
    id: "rain",
    title: "Acoustic Rain",
    vibe: "Coastal Monsoon & Fingerpicked Harp",
    bpm: "72 BPM",
    duration: "03:56",
    accent: "#E4D3BA",
  },
];

interface DiecastFocus {
  id: string;
  tab: string;
  headline: string;
  detail: string;
  specs: { label: string; value: string }[];
}

const DIECAST_FOCUSES: DiecastFocus[] = [
  {
    id: "gt3",
    tab: "GT3 LIVERIES",
    headline: "Endurance Silhouettes in 1:64 Metal",
    detail:
      "Drawn to clean racing liveries, widebody aero lines, and classic Gulf and Martini heritage palettes perched along the desk shelf.",
    specs: [
      { label: "SCALE", value: "1:64 DIE-CAST" },
      { label: "FAVORITE ERA", value: "GROUP C & GT3" },
    ],
  },
  {
    id: "jdm",
    tab: "JDM CLASSICS",
    headline: "90s Street Icons & Real Riders",
    detail:
      "Chasing sharp Nissan, Porsche, and Honda castings with metal bases, crisp tampos, and obsessive miniature wheel fitment.",
    specs: [
      { label: "CHASSIS", value: "ZAMAC / RUBBER" },
      { label: "BUILT FOR IT", value: "C# MARKETPLACE" },
    ],
  },
  {
    id: "pitwall",
    tab: "PIT WALL",
    headline: "Sunday Formula Strategy & Pace",
    detail:
      "Every weekend orbits telemetry deltas, undercut windows, tire degradation, and split-second racecraft calls under pressure.",
    specs: [
      { label: "RITUAL", value: "LIGHTS OUT SUN" },
      { label: "MINDSET", value: "ZERO LATENCY" },
    ],
  },
];

const LANGUAGES = ["English", "Tulu", "Kannada", "Hindi"];

const OBSESSIONS = [
  "35mm Street Portraits",
  "1:64 HotWheels Shelf",
  "Analog Synths",
  "Filter Coffee Past Midnight",
  "Formula Motorsport",
  "Editorial Typography",
];

interface LightboxPhoto {
  src: string;
  title: string;
  location: string;
  caption: string;
}

function getBengaluruIst(): string {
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

function playSubtleNeedleClick() {
  audioEngine.playClickHarmonic();
  audioEngine.playNeedleClick();
}

export function AboutEditorial() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [activeDiecast, setActiveDiecast] = useState(0);
  const [istTime, setIstTime] = useState("--:--:--");
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);
  const clockInitializedRef = useRef(false);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((isMuted) => {
      if (isMuted) {
        setIsSpinning(false);
      }
    });
    return () => {
      unsubscribe();
      audioEngine.stopVinylTrack();
      if (!audioEngine.isMuted()) {
        audioEngine.startAmbientSoundtrack();
      }
    };
  }, []);

  useEffect(() => {
    const updateClock = () => setIstTime(getBengaluruIst());
    if (!clockInitializedRef.current) {
      clockInitializedRef.current = true;
      window.requestAnimationFrame(updateClock);
    }
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhoto]);

  const currentTrack = VINYL_TRACKS[activeTrackIndex];
  const currentDiecast = DIECAST_FOCUSES[activeDiecast];

  const handleToggleVinyl = () => {
    if (isSpinning) {
      audioEngine.playClickHarmonic();
      audioEngine.stopVinylTrack();
      setIsSpinning(false);
    } else {
      audioEngine.startVinylTrack(currentTrack.id);
      playSubtleNeedleClick();
      setIsSpinning(true);
      trackEvent("vinyl_play", { track: currentTrack.title });
    }
  };

  const handleSelectTrack = (idx: number) => {
    const nextTrack = VINYL_TRACKS[idx];
    setActiveTrackIndex(idx);
    setIsSpinning(true);
    audioEngine.startVinylTrack(nextTrack.id);
    playSubtleNeedleClick();
    trackEvent("vinyl_play", { track: nextTrack.title });
  };

  return (
    <div className="relative bg-[#06070A] text-[#F4F1EA]">
      {/* Subtle architectural divider */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D6B48C]/35 to-transparent" />
      </div>

      {/* ACT 02 // OFF THE CLOCK INTERACTIVE PERSONAL BOARD */}
      <section
        id="act-02"
        data-analytics-section="about-editorial"
        className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.24em] text-[#D6B48C]">
              <Radio className="h-3.5 w-3.5" />
              <span>ACT 02 // OFF THE CLOCK</span>
            </div>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              SOUND, SPEED &amp;{" "}
              <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Daily Telemetry
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            When the terminal closes and the city quiets down, everything shifts
            into analog warmth, 1:64 scale liveries, and late-night Bengaluru air.
          </p>
        </div>

        {/* 3-Card Interactive Bento Board */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Card 1: Interactive Spinning Vinyl */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0D14] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8 lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(214,180,140,0.55), transparent 70%)",
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                <Disc3 className="h-3.5 w-3.5" />
                <span>TURNTABLE // 33 RPM</span>
              </div>
              <button
                type="button"
                data-cursor={isSpinning ? "PAUSE" : "SPIN"}
                onClick={handleToggleVinyl}
                aria-label={isSpinning ? "Pause vinyl" : "Spin vinyl"}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B48C]/40 bg-[#D6B48C]/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#D6B48C] transition-colors hover:bg-[#D6B48C] hover:text-[#09090B] cursor-pointer"
              >
                {isSpinning ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                <span>{isSpinning ? "SPINNING" : "PAUSED"}</span>
              </button>
            </div>

            {/* Realistic CSS Vinyl Platter + Articulated Tonearm */}
            <div className="relative my-7 flex items-center justify-center py-2">
              <button
                type="button"
                data-cursor={isSpinning ? "PAUSE" : "PLAY"}
                onClick={handleToggleVinyl}
                aria-label="Toggle vinyl playback"
                className="group relative flex h-56 w-56 items-center justify-center rounded-full border border-white/[0.08] bg-[#06070A] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)] cursor-pointer focus:outline-none sm:h-64 sm:w-64"
              >
                {/* Spinning Disc */}
                <div
                  className="relative flex h-full w-full items-center justify-center rounded-full border border-white/[0.1]"
                  style={{
                    background: [
                      "radial-gradient(circle at 50% 50%, rgba(214,180,140,0.12) 0%, transparent 48%)",
                      "repeating-radial-gradient(circle at 50% 50%, #090A0F 0px, #090A0F 2px, #131621 3px, #090A0F 4px)",
                    ].join(", "),
                    animation: "spin 5.5s linear infinite",
                    animationPlayState: isSpinning ? "running" : "paused",
                  }}
                >
                  {/* Specular vinyl sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full opacity-40"
                    style={{
                      background:
                        "conic-gradient(from 40deg, transparent 0deg, rgba(244,241,234,0.22) 26deg, transparent 58deg, transparent 180deg, rgba(214,180,140,0.18) 210deg, transparent 245deg)",
                    }}
                  />

                  {/* Brushed Copper Center Label */}
                  <div
                    className="relative flex h-20 w-20 flex-col items-center justify-center rounded-full border border-[#09090B]/50 text-center shadow-inner sm:h-24 sm:w-24"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 30%, #E7C9A4 0%, #C89B6E 58%, #8F643A 100%)",
                    }}
                  >
                    <span className="font-mono text-[7px] font-bold tracking-[0.22em] text-[#09090B]/80">
                      AYU.FM
                    </span>
                    <span className="mt-0.5 max-w-[74px] truncate font-serif italic text-[11px] leading-tight text-[#09090B]">
                      {currentTrack.title}
                    </span>
                    <span className="mt-0.5 font-mono text-[6.5px] tracking-[0.18em] text-[#09090B]/70">
                      33 RPM
                    </span>
                    {/* Spindle hole */}
                    <span className="mt-1 h-2.5 w-2.5 rounded-full border border-[#09090B]/40 bg-[#06070A]" />
                  </div>
                </div>

                {/* Articulated Metallic Tonearm */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 top-3 z-20 origin-top-right transition-transform duration-700 ease-out"
                  style={{
                    transform: isSpinning ? "rotate(14deg)" : "rotate(-14deg)",
                  }}
                >
                  <div className="relative h-28 w-10">
                    {/* Pivot base */}
                    <div className="absolute right-0 top-0 h-7 w-7 rounded-full border border-white/20 bg-gradient-to-br from-zinc-300 to-zinc-700 shadow-lg" />
                    {/* Arm shaft */}
                    <div className="absolute right-3 top-4 h-24 w-1 origin-top rotate-[18deg] rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow" />
                    {/* Cartridge head */}
                    <div className="absolute bottom-0 left-1 h-4 w-2.5 rotate-[18deg] rounded-sm border border-[#D6B48C]/60 bg-[#17181E]" />
                  </div>
                </div>
              </button>
            </div>

            {/* Active Track Info & Vibe Switcher */}
            <div className="relative z-10 space-y-3 border-t border-white/[0.08] pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <div className="font-serif italic text-xl text-[#F4F1EA]">
                    {currentTrack.title}
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.12em] text-zinc-400">
                    {currentTrack.vibe}
                  </div>
                </div>
                <div className="text-right font-mono text-[10px] tracking-[0.16em] text-[#D6B48C]">
                  <div>{currentTrack.bpm}</div>
                  <div className="text-zinc-500">{currentTrack.duration}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {VINYL_TRACKS.map((track, idx) => {
                  const active = idx === activeTrackIndex;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      data-cursor="TRACK"
                      onClick={() => handleSelectTrack(idx)}
                      className={`rounded-full border px-3 py-1 font-mono text-[9.5px] tracking-[0.14em] transition-colors cursor-pointer ${
                        active
                          ? "border-[#D6B48C] bg-[#D6B48C] text-[#09090B] font-semibold"
                          : "border-white/[0.12] bg-white/[0.03] text-zinc-300 hover:border-[#D6B48C]/50 hover:text-[#D6B48C]"
                      }`}
                    >
                      {track.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: DieCast 1:64 + Personal DNA Telemetry */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* Card 2: DieCast 1:64 & Motorsport Corner */}
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0D14] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                  <Gauge className="h-3.5 w-3.5" />
                  <span>DIECAST 1:64 &amp; MOTORSPORT CORNER</span>
                </div>
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                  THE SHELF ARCHIVE
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {DIECAST_FOCUSES.map((item, idx) => {
                  const active = idx === activeDiecast;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-cursor="SPEC"
                      onClick={() => {
                        audioEngine.playClickHarmonic();
                        setActiveDiecast(idx);
                      }}
                      className={`rounded-full border px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] transition-colors cursor-pointer ${
                        active
                          ? "border-[#D6B48C] bg-[#D6B48C]/15 text-[#D6B48C]"
                          : "border-white/[0.1] text-zinc-400 hover:text-[#F4F1EA]"
                      }`}
                    >
                      {item.tab}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-8">
                  <h3 className="font-display text-2xl font-extrabold uppercase leading-tight tracking-tight text-[#F4F1EA]">
                    {currentDiecast.headline}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {currentDiecast.detail}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:col-span-4 sm:grid-cols-1">
                  {currentDiecast.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#06070A]/80 px-3.5 py-2.5 font-mono"
                    >
                      <div className="text-[8.5px] tracking-[0.18em] text-zinc-500">
                        {spec.label}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold tracking-[0.08em] text-[#D6B48C]">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card 3: Personal DNA Telemetry */}
            <div className="relative flex-1 overflow-hidden rounded-3xl border border-[#D6B48C]/25 bg-[#120E0B] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>PERSONAL DNA TELEMETRY</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B48C]/30 bg-[#06070A]/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F4F1EA]">
                  <Clock className="h-3 w-3 text-[#D6B48C]" />
                  <span>BLR {istTime} IST</span>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#06070A]/65 p-4">
                  <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] text-zinc-500">
                    <Globe className="h-3.5 w-3.5 text-[#C89B6E]" />
                    <span>SPOKEN LANGUAGES</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {LANGUAGES.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-full border border-[#D6B48C]/30 bg-[#D6B48C]/10 px-3 py-1 font-mono text-[10.5px] tracking-[0.1em] text-[#F4F1EA]"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 font-mono text-[10px] tracking-[0.1em] text-zinc-400">
                    Coastal roots in Karkala &amp; Udupi, daily pulse in Bengaluru.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#06070A]/65 p-4">
                  <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.18em] text-zinc-500">
                    <Flame className="h-3.5 w-3.5 text-[#C89B6E]" />
                    <span>CURRENT OBSESSIONS</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {OBSESSIONS.map((obs) => (
                      <span
                        key={obs}
                        className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] tracking-[0.08em] text-zinc-300"
                      >
                        {obs}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 03 // PEOPLE & MOMENTS EDITORIAL MAGAZINE SPREAD */}
      <section
        id="act-03"
        data-analytics-section="about-chapters"
        className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24"
      >
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 border-t border-white/[0.08] pt-14">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.24em] text-[#D6B48C]">
              <Users className="h-3.5 w-3.5" />
              <span>ACT 03 // PEOPLE &amp; MOMENTS</span>
            </div>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              ROOMS, ROOTS &amp;{" "}
              <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Shared Chapters
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            The best parts of the last few years happened away from screens:
            student circles in Nitte, classrooms in Bengaluru, and conference
            halls across Mumbai and Bengaluru.
          </p>
        </div>

        <div className="space-y-16 md:space-y-24">
          {/* Spread 1: COPE NMAMIT + Convocation */}
          <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3">
                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/hackathon-studio.jpeg",
                      title: "COPE NMAMIT Exhibition",
                      location: "NMAMIT, Nitte",
                      caption:
                        "Inside the COPE NMAMIT exhibition room, hanging student notes, origami cranes, and Echoes of Hope stories.",
                    });
                  }}
                  className="group relative col-span-7 h-72 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] sm:h-96 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hackathon-studio.jpeg"
                    alt="COPE NMAMIT Echoes of Hope mental health exhibition"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#D6B48C]">
                    NITTE · COPE EXHIBITION
                  </span>
                </button>

                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/life-08.webp",
                      title: "Family Convocation",
                      location: "NMAMIT, Nitte",
                      caption:
                        "Standing beside family with the graduation folder under the Nitte banner.",
                    });
                  }}
                  className="group relative col-span-5 mt-8 h-64 overflow-hidden rounded-2xl border border-[#D6B48C]/35 bg-[#0B0D14] sm:h-88 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/life-08.webp"
                    alt="Ayush Shetty graduation with parents at NMAMIT Nitte"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#F4F1EA]">
                    CONVOCATION
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#D6B48C]">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>CHAPTER 01 // STUDENT MENTAL WELLNESS</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#F4F1EA] sm:text-4xl">
                COPE NMAMIT{" "}
                <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  President &amp; 25+ Volunteers
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                As President and Vice-President of COPE NMAMIT, I helped steward a
                25+ member student mental health organization focused on making hard
                conversations feel safe on campus. We ran awareness drives, open
                listening circles, and creative outreach where students could show up
                as they were without judgment.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.14em]">
                <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 text-[#D6B48C]">
                  25+ MEMBER TEAM
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  SAFE LISTENING CIRCLES
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  2024–2025
                </span>
              </div>
            </div>
          </article>

          {/* Spread 2: Diya Ghar (Asymmetric Ivory Accent) */}
          <article className="grid items-center gap-8 rounded-3xl border border-[#D6B48C]/25 bg-[#EFEAE0] p-6 text-[#09090B] sm:p-10 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#8E6134]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>CHAPTER 02 // GRASSROOTS EDUCATION</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#09090B] sm:text-4xl">
                Diya Ghar{" "}
                <span className="block font-serif italic font-normal normal-case tracking-normal text-[#8E6134]">
                  Classroom Presence
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-zinc-800 sm:text-base">
                Mentoring children at Diya Ghar in Bengaluru reset how I think
                about impact. Between reading circles, classroom games, and helping
                educators day to day, the kids reminded me that patience, warmth,
                and simply showing up matter far more than loud headlines.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.14em]">
                <span className="rounded-full border border-[#8E6134]/35 bg-[#8E6134]/10 px-3 py-1 text-[#8E6134]">
                  CHILD MENTORSHIP
                </span>
                <span className="rounded-full border border-[#09090B]/15 px-3 py-1 text-zinc-700">
                  STORYTELLING CIRCLES
                </span>
                <span className="rounded-full border border-[#09090B]/15 px-3 py-1 text-zinc-700">
                  BENGALURU
                </span>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#09090B]/12 bg-[#E5DEC9]/70 p-5 sm:col-span-2">
                  <div className="font-mono text-[9.5px] tracking-[0.2em] text-[#8E6134]">
                    FIELD NOTES // BENGALURU · 2024
                  </div>
                  <p className="mt-2 font-serif italic text-lg leading-snug text-[#09090B]">
                    &ldquo;Patience and presence in the classroom matter far more
                    than loud headlines.&rdquo;
                  </p>
                </div>
                <div className="rounded-2xl border border-[#09090B]/12 bg-white/50 p-4">
                  <div className="font-mono text-[9px] tracking-[0.18em] text-[#8E6134]">
                    01 // READING CIRCLES
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">
                    Guided young learners through interactive storytelling,
                    foundational literacy, and playful classroom games.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#09090B]/12 bg-white/50 p-4">
                  <div className="font-mono text-[9px] tracking-[0.18em] text-[#8E6134]">
                    02 // EDUCATOR SUPPORT
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">
                    Backed local teachers with steady, everyday classroom energy
                    and hands-on student mentoring.
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Spread 3: 10+ Campus Clubs */}
          <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3">
                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/blockchain-club.jpeg",
                      title: "NMAMIT Campus Collective",
                      location: "NMAMIT, Nitte",
                      caption:
                        "Golden-hour group frame on the campus lawn with fellow student organizers and club friends.",
                    });
                  }}
                  className="group relative col-span-12 h-56 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] sm:h-64 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/blockchain-club.jpeg"
                    alt="NMAMIT student club session"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#D6B48C]">
                    GDG · CSI · RACHANA · VISTA
                  </span>
                </button>

                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/life-03.webp",
                      title: "Convocation Courtyard",
                      location: "NMAMIT, Nitte",
                      caption:
                        "Four years of building clubs, friendships, and campus energy in Nitte.",
                    });
                  }}
                  className="group relative col-span-6 h-48 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/life-03.webp"
                    alt="NMAMIT graduation courtyard"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                  />
                </button>

                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/builder-cohort.jpeg",
                      title: "Campus Stage & Street Play",
                      location: "NMAMIT, Nitte",
                      caption:
                        "Mic in hand hosting a campus performance with the street-play crew and crowd on the steps.",
                    });
                  }}
                  className="group relative col-span-6 h-48 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/builder-cohort.jpeg"
                    alt="Hosting campus street-play performance at NMAMIT Nitte"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
                  />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#D6B48C]">
                <Layers className="h-3.5 w-3.5" />
                <span>CHAPTER 03 // 10+ CAMPUS CLUBS</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#F4F1EA] sm:text-4xl">
                Creative Direction{" "}
                <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  Across Campus
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                Across GDG, CSI, Club Rachana, Vista, and 10+ campus collectives,
                I worked on stage visuals, photography coverage, branding, and
                community programming. Helping freshmen and seniors ship fests and
                workshops side by side taught me how great teams move together.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.14em]">
                <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 text-[#D6B48C]">
                  10+ COLLECTIVES
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  STAGE VISUALS &amp; MEDIA
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  2022–2026
                </span>
              </div>
            </div>
          </article>

          {/* Spread 4: Conferences & Builder Community */}
          <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#D6B48C]">
                <MapPin className="h-3.5 w-3.5" />
                <span>CHAPTER 04 // CONFERENCES &amp; STAGES</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#F4F1EA] sm:text-4xl">
                ETHMumbai, IBW25{" "}
                <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  &amp; Devcon India
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                From ETHMumbai hackathon halls and India Blockchain Week side
                events in Bengaluru to Devcon India dispatches and 250+ published
                articles, community work keeps the human layer front and center.
                Turn a crowded room of strangers into collaborators, and half the
                work is already done.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.14em]">
                <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 text-[#D6B48C]">
                  ETHMUMBAI &amp; IBW25
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  DEVCON INDIA
                </span>
                <span className="rounded-full border border-white/[0.1] px-3 py-1 text-zinc-300">
                  250+ PUBLISHED ARTICLES
                </span>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="grid grid-cols-12 gap-3">
                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/ethglobal-stage.jpg",
                      title: "ETHMumbai Hackathon Floor",
                      location: "Mumbai, India",
                      caption:
                        "Full tables and laptops open across the ETHMumbai hackathon hall before the morning sprint.",
                    });
                  }}
                  className="group relative col-span-7 h-60 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] sm:h-72 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ethglobal-stage.jpg"
                    alt="ETHMumbai hackathon hall in Mumbai"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#D6B48C]">
                    ETHMUMBAI
                  </span>
                </button>

                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/devcon-india.jpeg",
                      title: "Devcon VIII India",
                      location: "India",
                      caption:
                        "Stopping by the Devcon VIII India backdrop between conference sessions and meetups.",
                    });
                  }}
                  className="group relative col-span-5 h-60 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] sm:h-72 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/devcon-india.jpeg"
                    alt="Devcon VIII India conference backdrop"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#F4F1EA]">
                    DEVCON INDIA
                  </span>
                </button>

                <button
                  type="button"
                  data-cursor="VIEW"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setLightboxPhoto({
                      src: "/images/ethmumbai-team.jpg",
                      title: "IBW25 Side Event",
                      location: "Bengaluru, India",
                      caption:
                        "Catching up with builders and friends during India Blockchain Week side events in Bengaluru.",
                    });
                  }}
                  className="group relative col-span-12 h-44 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D14] sm:h-52 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ethmumbai-team.jpg"
                    alt="Builders meetup at IBW25 in Bengaluru"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-[#06070A]/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#D6B48C]">
                    IBW25 · BENGALURU
                  </span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ACT 04 // MINIMAL CLOSING FOOTER */}
      <footer
        id="act-04"
        data-analytics-section="about-footer"
        className="relative border-t border-white/[0.08] bg-[#050608] px-5 py-20 sm:px-8 md:py-24"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div>
            <div className="font-mono text-[10px] tracking-[0.24em] text-[#D6B48C]">
              ACT 04 // END OF ARCHIVE
            </div>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl">
              STILL CURIOUS,{" "}
              <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Always Building.
              </span>
            </h2>
            <div className="mt-6 flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.16em] text-zinc-400">
              <a
                href="https://github.com/ayushetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="GITHUB"
                className="transition-colors hover:text-[#D6B48C]"
              >
                GITHUB
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="https://linkedin.com/in/ayushetty"
                target="_blank"
                rel="noreferrer"
                data-cursor="LINKEDIN"
                className="transition-colors hover:text-[#D6B48C]"
              >
                LINKEDIN
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="https://x.com/AyuShettyEth"
                target="_blank"
                rel="noreferrer"
                data-cursor="X"
                className="transition-colors hover:text-[#D6B48C]"
              >
                X.COM
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="https://instagram.com/ayushetty.eth"
                target="_blank"
                rel="noreferrer"
                data-cursor="INSTAGRAM"
                className="transition-colors hover:text-[#D6B48C]"
              >
                INSTAGRAM
              </a>
              <span className="text-zinc-700">/</span>
              <a
                href="mailto:ayush.avarch@gmail.com"
                data-cursor="EMAIL"
                className="transition-colors hover:text-[#D6B48C]"
              >
                AYUSH.AVARCH@GMAIL.COM
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              data-cursor="HOME"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => audioEngine.playClickHarmonic()}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#0C0E14] px-5 py-3.5 font-mono text-xs tracking-[0.18em] text-zinc-300 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
            >
              <span>MAIN WORLD</span>
            </Link>
            <Link
              href="/projects"
              data-cursor="NEXT"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => audioEngine.playClickHarmonic()}
              className="group inline-flex items-center gap-3 rounded-full border border-[#D6B48C]/55 bg-[#D6B48C]/10 px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#F4F1EA] shadow-[0_16px_44px_rgba(200,155,110,0.16)] transition-all hover:bg-[#D6B48C] hover:text-[#09090B]"
            >
              <span>NEXT // PROJECTS SHOWCASE</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-white/[0.08] pt-8">
          <ScrollNextPortal
            href="/projects"
            eyebrow="NEXT CHAPTER // PROJECTS SHOWCASE"
            title="Shipped Artifacts & Active Builds"
            subtitle="Explore interactive engineering case studies from Job Apply Pilot and Facial-Keygen to Avarch LLC, AgenTip, CityOS, and TraceGrid."
            ctaLabel="ENTER SHOWCASE"
          />
        </div>
      </footer>

      {/* Editorial Spread Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070A]/92 px-4 py-8 backdrop-blur-sm"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.title}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0D1018] shadow-[0_32px_96px_rgba(0,0,0,0.9)]"
          >
            <div className="relative h-[56vh] min-h-[300px] w-full bg-[#06070A] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                decoding="async"
                className="h-full w-full object-contain"
              />
              <button
                type="button"
                data-cursor="CLOSE"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
                className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#06070A]/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-200 hover:border-[#D6B48C] cursor-pointer"
              >
                <span>ESC</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] px-6 py-4">
              <div>
                <h4 className="font-serif italic text-2xl text-[#F4F1EA]">
                  {lightboxPhoto.title}
                </h4>
                <p className="mt-1 text-sm text-zinc-400">
                  {lightboxPhoto.caption}
                </p>
              </div>
              <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#D6B48C]">
                {lightboxPhoto.location}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
