"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Hand,
  MonitorPlay,
  PauseCircle,
  RotateCcw,
  Sliders,
  Sparkles,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface AirGestureSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type GestureId = "pinch" | "palm" | "swipe" | "fist";

interface GestureConfig {
  id: GestureId;
  name: string;
  trigger: string;
  osHook: string;
  description: string;
  landmarks: [number, number][];
}

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

const GESTURES: GestureConfig[] = [
  {
    id: "pinch",
    name: "Pinch",
    trigger: "THUMB TIP (4) ↔ INDEX TIP (8) < 0.04",
    osHook: "LEFT CLICK / HIGHLIGHT SLIDE FOCUS",
    description:
      "Pinch-threshold hysteresis triggers an immediate laser spotlight & element click on the active slide.",
    landmarks: [
      [110, 190], [82, 168], [68, 142], [78, 114], [98, 96],
      [96, 126], [96, 98], [98, 92], [100, 96],
      [114, 122], [118, 86], [120, 62], [122, 42],
      [132, 126], [138, 94], [142, 72], [144, 54],
      [148, 136], [156, 112], [162, 96], [166, 82],
    ],
  },
  {
    id: "palm",
    name: "Open Palm",
    trigger: "ALL 5 FINGERS EXTENDED",
    osHook: "FREEZE CURSOR / PAUSE TRACKING",
    description:
      "Locks cursor displacement instantly so the lecturer can gesture naturally while speaking.",
    landmarks: [
      [110, 192], [78, 170], [56, 146], [42, 122], [30, 100],
      [90, 122], [84, 88], [80, 60], [76, 36],
      [110, 118], [110, 80], [110, 48], [110, 24],
      [130, 122], [136, 86], [142, 58], [146, 34],
      [148, 134], [160, 106], [170, 84], [178, 66],
    ],
  },
  {
    id: "swipe",
    name: "Swipe Right",
    trigger: "VELOCITY ΔX > +0.18 / FRAME WINDOW",
    osHook: "KEY_RIGHT → ADVANCE LECTURE SLIDE",
    description:
      "Dispatches a deterministic right-arrow OS event to advance the classroom presentation deck.",
    landmarks: [
      [88, 188], [68, 162], [60, 136], [64, 112], [72, 92],
      [100, 122], [118, 92], [138, 70], [158, 54],
      [116, 126], [136, 98], [156, 78], [176, 62],
      [130, 134], [148, 110], [166, 92], [182, 78],
      [142, 146], [158, 126], [172, 110], [184, 98],
    ],
  },
  {
    id: "fist",
    name: "Fist",
    trigger: "FINGERTIPS (8,12,16,20) FOLDED TO PALM",
    osHook: "RESET DECK → SLIDE 01 / IDLE",
    description:
      "Zeroes active highlights, unfreezes tracking, and resets the lecture deck back to Slide 01.",
    landmarks: [
      [110, 188], [82, 168], [72, 144], [84, 128], [102, 124],
      [92, 132], [92, 114], [94, 134], [94, 148],
      [110, 128], [110, 110], [110, 134], [110, 150],
      [128, 132], [128, 114], [126, 136], [126, 150],
      [144, 140], [144, 124], [140, 142], [138, 154],
    ],
  },
];

interface LectureSlide {
  num: string;
  title: string;
  subtitle: string;
  bulletPoints: string[];
  highlightCallout: string;
}

const LECTURE_SLIDES: LectureSlide[] = [
  {
    num: "SLIDE 01 / 04",
    title: "Touchless Classroom HCI",
    subtitle: "Why tether a professor to a laptop podium?",
    bulletPoints: [
      "Standard 720p lecture-hall webcam — zero IR sensors or clickers",
      "Walk freely across the whiteboard while controlling slides mid-air",
      "Deterministic keyboard & pointer dispatch via Python + PyAutoGUI",
    ],
    highlightCallout: "ORIGIN: Built directly on a lecturer's classroom request.",
  },
  {
    num: "SLIDE 02 / 04",
    title: "21-Keypoint Hand Topology",
    subtitle: "MediaPipe 3D skeletal inference at 30+ FPS",
    bulletPoints: [
      "Extracts 21 (x, y, z) landmarks per frame via OpenCV + MediaPipe",
      "Computes normalized Euclidean pinch & curl ratios invariant to depth",
      "Separates intentional gesture windows from natural speaking motion",
    ],
    highlightCallout: "KEYPOINT 4 + 8: Sub-frame thumb-to-index distance lock.",
  },
  {
    num: "SLIDE 03 / 04",
    title: "EMA Coordinate Smoothing",
    subtitle: "Eliminating webcam micro-jitter in real time",
    bulletPoints: [
      "Applies S_t = alpha * X_t + (1 - alpha) * S_(t-1) per coordinate",
      "Suppresses high-frequency sensor noise without sluggish cursor lag",
      "Hysteresis band prevents accidental double-clicks on pinch release",
    ],
    highlightCallout: "STABILITY: 68% reduction in pointer micro-jitter.",
  },
  {
    num: "SLIDE 04 / 04",
    title: "Deterministic OS Bridge",
    subtitle: "Zero hardware overhead. Instant classroom setup.",
    bulletPoints: [
      "Maps Pinch -> Click, Open Palm -> Freeze, Swipe -> Next Slide",
      "Fist gesture cleanly resets state machine to idle without false fires",
      "Runs locally in Python with sub-33ms end-to-end frame latency",
    ],
    highlightCallout: "DEPLOYED: Plug webcam, run script, teach untethered.",
  },
];

const SMOOTHING_PRESETS = [
  { id: "ultra", label: "α = 0.15 ULTRA-SMOOTH", alpha: 0.15, jitterDrop: "84%", lag: "18ms" },
  { id: "balanced", label: "α = 0.30 BALANCED", alpha: 0.3, jitterDrop: "68%", lag: "11ms" },
  { id: "snappy", label: "α = 0.65 SNAPPY", alpha: 0.65, jitterDrop: "36%", lag: "4ms" },
];

const RAW_SIGNAL = [42, 28, 56, 30, 64, 38, 70, 44, 58, 32, 66, 48, 54, 40];

function computeEma(values: number[], alpha: number): number[] {
  const result: number[] = [];
  let prev = values[0];
  for (const val of values) {
    prev = alpha * val + (1 - alpha) * prev;
    result.push(Math.round(prev * 10) / 10);
  }
  return result;
}

export function AirGestureSite({ project, theme }: AirGestureSiteProps) {
  const [activeGesture, setActiveGesture] = useState<GestureId>("swipe");
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [spotlightActive, setSpotlightActive] = useState<boolean>(false);
  const [smoothingIdx, setSmoothingIdx] = useState<number>(1);

  const currentGesture =
    GESTURES.find((g) => g.id === activeGesture) ?? GESTURES[0];
  const currentSlide = LECTURE_SLIDES[slideIndex];
  const preset = SMOOTHING_PRESETS[smoothingIdx];
  const emaSignal = computeEma(RAW_SIGNAL, preset.alpha);

  const rawPoints = RAW_SIGNAL.map(
    (y, idx) => `${idx * 24 + 10},${90 - y}`
  ).join(" ");
  const emaPoints = emaSignal
    .map((y, idx) => `${idx * 24 + 10},${90 - y}`)
    .join(" ");

  const triggerGesture = (id: GestureId) => {
    audioEngine.playClickHarmonic();
    setActiveGesture(id);

    if (id === "pinch") {
      setIsPaused(false);
      setSpotlightActive((prev) => !prev);
    } else if (id === "palm") {
      setIsPaused(true);
    } else if (id === "swipe") {
      setIsPaused(false);
      setSlideIndex((prev) => (prev + 1) % LECTURE_SLIDES.length);
    } else if (id === "fist") {
      setIsPaused(false);
      setSpotlightActive(false);
      setSlideIndex(0);
    }
  };

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border"
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.text,
      }}
    >
      {/* Spatial Telemetry Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          backgroundImage: theme.gridPattern,
          backgroundSize: theme.gridSize,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.ambientGradient }}
      />

      <div className="relative z-10 space-y-12 p-6 sm:p-10 lg:p-12">
        {/* ------------------------------------------------------------------ */}
        {/* 1. KINETIC SPATIAL HARDWARE LAUNCH HERO                            */}
        {/* ------------------------------------------------------------------ */}
        <header
          className="border-b pb-10"
          style={{ borderColor: theme.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em]">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.accent,
              }}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{`SPATIAL HCI LAUNCH // ${project.year}`}</span>
            </span>

            <div className="flex flex-wrap gap-2">
              {project.metrics.map((metric) => (
                <span
                  key={metric.label}
                  className="rounded-full border px-3 py-1"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.secondary,
                  }}
                >
                  {`${metric.label}: ${metric.value}`}
                </span>
              ))}
            </div>
          </div>

          <h2 className="mt-7 font-display text-5xl font-extrabold uppercase leading-[0.86] tracking-[-0.045em] sm:text-7xl lg:text-[5.5rem]">
            <span className="block" style={{ color: theme.text }}>
              ZERO HARDWARE.
            </span>
            <span className="block" style={{ color: theme.accent }}>
              PURE MOTION.
            </span>
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <p
              className="max-w-2xl text-base leading-relaxed sm:text-lg lg:col-span-7"
              style={{ color: theme.secondary }}
            >
              {project.tagline}
            </p>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              {project.liveUrl &&
                (project.liveUrl.startsWith("/") ? (
                  <Link
                    href={project.liveUrl}
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#070B05] transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>LIVE SHOWCASE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#070B05] transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>LIVE DEMO</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="OPEN"
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] transition-colors hover:text-white"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                    color: theme.secondary,
                  }}
                >
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>SOURCE REPO</span>
                </a>
              )}
            </div>
          </div>
        </header>

        {/* ------------------------------------------------------------------ */}
        {/* 2. BUILT ON A LECTURER'S REQUEST CALLOUT                           */}
        {/* ------------------------------------------------------------------ */}
        <section
          className="grid grid-cols-1 gap-6 rounded-3xl border p-6 sm:p-8 lg:grid-cols-12"
          style={{
            borderColor: theme.accent,
            backgroundColor: theme.surface,
          }}
        >
          <div className="space-y-3 lg:col-span-7">
            <div
              className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              <GraduationCap className="h-4 w-4" />
              <span>ORIGIN STORY · BUILT ON A LECTURER&apos;S REQUEST</span>
            </div>
            <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
              Built on a Lecturer&apos;s Request
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
              {project.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
            <div
              className="rounded-2xl border p-4"
              style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
            >
              <div className="font-mono text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                BEFORE AIRGESTURE
              </div>
              <div className="mt-1.5 font-display text-base font-bold" style={{ color: theme.text }}>
                Tethered to Podium
              </div>
              <p className="mt-1 text-xs" style={{ color: theme.muted }}>
                Walking back to the laptop keyboard just to advance slides or point at diagrams.
              </p>
            </div>
            <div
              className="rounded-2xl border p-4"
              style={{ borderColor: theme.accent, backgroundColor: `${theme.accent}14` }}
            >
              <div className="font-mono text-[9px] tracking-[0.18em]" style={{ color: theme.accent }}>
                WITH AIRGESTURE
              </div>
              <div className="mt-1.5 font-display text-base font-bold" style={{ color: theme.text }}>
                30+ FPS Webcam Control
              </div>
              <p className="mt-1 text-xs" style={{ color: theme.secondary }}>
                Standard webcam tracks 21 3D hand landmarks for click, pause, and slide control.
              </p>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 3. INTERACTIVE 21-LANDMARK CONTROLLER + 4-SLIDE LECTURE DECK       */}
        {/* ------------------------------------------------------------------ */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                <Hand className="h-3.5 w-3.5" />
                <span>INTERACTIVE LAB · 21-LANDMARK CONTROLLER</span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight">
                Trigger a Hand Gesture to Drive the Lecture Deck
              </h3>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span
                className="rounded-full border px-3 py-1"
                style={{
                  borderColor: isPaused ? "#FACC15" : theme.accent,
                  backgroundColor: theme.surface,
                  color: isPaused ? "#FACC15" : theme.accent,
                }}
              >
                {isPaused ? "CURSOR FROZEN (PALM)" : "TRACKING LIVE · 30 FPS"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Gesture Trigger Pad + 21-Keypoint Skeleton */}
            <div
              className="space-y-4 rounded-3xl border p-5 sm:p-6 lg:col-span-5"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="grid grid-cols-2 gap-2.5">
                {GESTURES.map((g) => {
                  const active = activeGesture === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      data-cursor="GESTURE"
                      onClick={() => triggerGesture(g.id)}
                      className="rounded-2xl border p-3.5 text-left transition-all cursor-pointer"
                      style={{
                        borderColor: active ? theme.accent : theme.border,
                        backgroundColor: active ? `${theme.accent}20` : theme.surfaceAlt,
                      }}
                    >
                      <div
                        className="font-display text-sm font-extrabold uppercase"
                        style={{ color: active ? theme.accent : theme.text }}
                      >
                        {g.name}
                      </div>
                      <div className="mt-1 font-mono text-[9px] leading-tight" style={{ color: theme.muted }}>
                        {g.osHook}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 21-Landmark MediaPipe SVG Rig */}
              <div
                className="relative flex flex-col items-center rounded-2xl border p-4"
                style={{ borderColor: theme.border, backgroundColor: "#040703" }}
              >
                <div className="flex w-full items-center justify-between font-mono text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                  <span>MEDIAPIPE 21-KEYPOINT SKELETON</span>
                  <span style={{ color: theme.accent }}>{currentGesture.name.toUpperCase()}</span>
                </div>

                <svg
                  viewBox="0 0 220 210"
                  className="my-2 h-48 w-48"
                  role="img"
                  aria-label={`21-landmark skeleton for ${currentGesture.name}`}
                >
                  {HAND_CONNECTIONS.map(([a, b]) => {
                    const p1 = currentGesture.landmarks[a];
                    const p2 = currentGesture.landmarks[b];
                    return (
                      <line
                        key={`${a}-${b}`}
                        x1={p1[0]}
                        y1={p1[1]}
                        x2={p2[0]}
                        y2={p2[1]}
                        stroke={theme.accent}
                        strokeWidth="2.5"
                        strokeOpacity="0.65"
                        className="transition-all duration-300"
                      />
                    );
                  })}
                  {currentGesture.landmarks.map(([cx, cy], idx) => {
                    const isPinchTip =
                      activeGesture === "pinch" && (idx === 4 || idx === 8);
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r={isPinchTip ? 5.5 : idx === 0 ? 5 : 3.5}
                        fill={isPinchTip ? "#FFFFFF" : theme.accent}
                        stroke="#070B05"
                        strokeWidth="1.2"
                        className="transition-all duration-300"
                      />
                    );
                  })}
                </svg>

                <div
                  className="w-full rounded-xl border p-3 font-mono text-[10px]"
                  style={{ borderColor: theme.border, backgroundColor: theme.surface }}
                >
                  <div style={{ color: theme.accent }}>{currentGesture.trigger}</div>
                  <div className="mt-1 text-zinc-400">{currentGesture.description}</div>
                </div>
              </div>
            </div>

            {/* Live Embedded 4-Slide Lecture Presentation Deck */}
            <div
              className="flex flex-col justify-between rounded-3xl border p-5 sm:p-7 lg:col-span-7"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5" style={{ borderColor: theme.border }}>
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]" style={{ color: theme.accent }}>
                    <MonitorPlay className="h-4 w-4" />
                    <span>PROJECTED LECTURE DECK</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {LECTURE_SLIDES.map((s, idx) => (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => {
                          audioEngine.playClickHarmonic();
                          setSlideIndex(idx);
                        }}
                        className="h-2.5 w-6 rounded-full transition-all cursor-pointer"
                        aria-label={`Go to slide ${idx + 1}`}
                        style={{
                          backgroundColor:
                            idx === slideIndex ? theme.accent : "rgba(255,255,255,0.14)",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Slide Stage */}
                <div
                  className="relative mt-5 min-h-[290px] rounded-2xl border p-6 sm:p-8"
                  style={{
                    borderColor: spotlightActive ? theme.accent : theme.border,
                    backgroundColor: "#050803",
                    boxShadow: spotlightActive
                      ? `0 0 36px ${theme.accent}24`
                      : "none",
                  }}
                >
                  {isPaused && (
                    <div
                      className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.16em]"
                      style={{
                        borderColor: "#FACC15",
                        backgroundColor: "rgba(250, 204, 21, 0.12)",
                        color: "#FACC15",
                      }}
                    >
                      <PauseCircle className="h-3.5 w-3.5" />
                      <span>OPEN PALM DETECTED · POINTER FROZEN</span>
                    </div>
                  )}

                  <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                    {currentSlide.num}
                  </div>
                  <h4 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl" style={{ color: theme.text }}>
                    {currentSlide.title}
                  </h4>
                  <p className="mt-1 font-serif text-lg italic" style={{ color: theme.secondary }}>
                    {currentSlide.subtitle}
                  </p>

                  <ul className="mt-5 space-y-3">
                    {currentSlide.bulletPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                        <span style={{ color: theme.text }}>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className="mt-6 rounded-xl border px-4 py-3 font-mono text-xs transition-all"
                    style={{
                      borderColor: spotlightActive ? theme.accent : theme.border,
                      backgroundColor: spotlightActive ? `${theme.accent}24` : theme.surfaceAlt,
                      color: spotlightActive ? theme.text : theme.secondary,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
                      <span>{currentSlide.highlightCallout}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deck Controls Hint Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px]" style={{ color: theme.muted }}>
                <span>
                  Swipe Right advances slides · Pinch toggles highlight · Palm freezes · Fist resets
                </span>
                <button
                  type="button"
                  onClick={() => triggerGesture("fist")}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors hover:text-white cursor-pointer"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt, color: theme.secondary }}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>RESET DECK</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 4. EMA SMOOTHING BREAKDOWN                                         */}
        {/* ------------------------------------------------------------------ */}
        <section
          className="grid grid-cols-1 gap-6 rounded-3xl border p-6 sm:p-8 lg:grid-cols-12"
          style={{ borderColor: theme.border, backgroundColor: theme.surface }}
        >
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
              <Sliders className="h-3.5 w-3.5" />
              <span>SIGNAL PROCESSING · EMA SMOOTHING</span>
            </div>
            <h3 className="font-display text-2xl font-extrabold uppercase">
              Zero Micro-Jitter Pointer Pipeline
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
              Raw webcam landmark estimates oscillate frame-to-frame. AirGesture filters every coordinate through an Exponential Moving Average before dispatching OS cursor moves.
            </p>

            <div
              className="rounded-xl border p-3.5 font-mono text-xs"
              style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt, color: theme.secondary }}
            >
              S_t = α · X_t + (1 - α) · S_(t-1)
            </div>

            <div className="flex flex-wrap gap-2">
              {SMOOTHING_PRESETS.map((item, idx) => {
                const active = idx === smoothingIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setSmoothingIdx(idx);
                    }}
                    className="rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? theme.accent : theme.surfaceAlt,
                      color: active ? "#070B05" : theme.secondary,
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="flex flex-col justify-between rounded-2xl border p-5 lg:col-span-7"
            style={{ borderColor: theme.border, backgroundColor: "#040703" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <span className="inline-block h-0.5 w-4 border-t border-dashed border-zinc-400" />
                  RAW MEDIAPIPE X_t
                </span>
                <span className="flex items-center gap-1.5" style={{ color: theme.accent }}>
                  <span className="inline-block h-0.5 w-4" style={{ backgroundColor: theme.accent }} />
                  EMA FILTERED S_t
                </span>
              </div>
              <span style={{ color: theme.secondary }}>
                {`JITTER -${preset.jitterDrop} · LAG ${preset.lag}`}
              </span>
            </div>

            <svg viewBox="0 0 340 100" className="my-4 h-36 w-full" role="img" aria-label="EMA Smoothing Curve">
              <line x1="10" y1="50" x2="330" y2="50" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <polyline
                fill="none"
                stroke="#71717A"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                points={rawPoints}
              />
              <polyline
                fill="none"
                stroke={theme.accent}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={emaPoints}
              />
            </svg>

            <div className="grid grid-cols-4 gap-2">
              {project.archFlow.map((stage, idx) => (
                <div
                  key={stage}
                  className="rounded-xl border p-2.5 font-mono text-[10px]"
                  style={{ borderColor: theme.border, backgroundColor: theme.surface }}
                >
                  <div style={{ color: theme.accent }}>{`0${idx + 1}`}</div>
                  <div className="mt-0.5 truncate" style={{ color: theme.text }}>
                    {stage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 5. SCREENSHOT PREVIEW                                              */}
        {/* ------------------------------------------------------------------ */}
        {project.image && (
          <section
            className="overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div
              className="flex items-center justify-between gap-3 border-b px-4 py-3 font-mono text-[10px] tracking-[0.16em]"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span style={{ color: theme.secondary }}>AIRGESTURE RUNTIME CAPTURE</span>
              </div>
              <span style={{ color: theme.muted }}>OPENCV + MEDIAPIPE HANDS</span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/60">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} computer vision preview`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 6. STACK FOOTER                                                    */}
        {/* ------------------------------------------------------------------ */}
        <footer
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-6"
          style={{ borderColor: theme.border }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Cpu className="mr-1 h-4 w-4" style={{ color: theme.accent }} />
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.12em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.secondary,
                }}
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="font-mono text-[10px] tracking-[0.16em]" style={{ color: theme.muted }}>
            {project.telemetryProof.measuredImpact}
          </div>
        </footer>
      </div>
    </div>
  );
}
