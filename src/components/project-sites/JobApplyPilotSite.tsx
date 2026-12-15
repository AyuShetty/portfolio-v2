"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  FolderGit2,
  Gauge,
  Layers,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface JobApplyPilotSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

interface PortalSpec {
  id: string;
  label: string;
  atsEngine: string;
  avgManualMins: number;
  cdpMins: number;
  hookDetail: string;
  verifyTarget: string;
}

const PORTALS: PortalSpec[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    atsEngine: "Easy Apply + External ATS Redirect",
    avgManualMins: 11,
    cdpMins: 0.7,
    hookDetail: "Multi-step modal form hydration & external Greenhouse/Lever handoff",
    verifyTarget: "linkedin.com/jobs-tracker/?stage=applied",
  },
  {
    id: "naukri",
    label: "Naukri",
    atsEngine: "Right-Side Chatbot Drawer",
    avgManualMins: 9,
    cdpMins: 0.6,
    hookDetail: "10s async drawer poll + CTC / notice period / relocation Q&A",
    verifyTarget: "naukri.com/mnjuser/recommendedjobs",
  },
  {
    id: "cutshort",
    label: "Cutshort",
    atsEngine: "Voila Inline Questionnaire",
    avgManualMins: 10,
    cdpMins: 0.5,
    hookDetail: "Apply note dispatch + #tab-awaiting Voila thread completion",
    verifyTarget: "cutshort.io/profile/candidate-conversations",
  },
  {
    id: "wellfound",
    label: "Wellfound",
    atsEngine: "Founder Pitch + Role Filter",
    avgManualMins: 12,
    cdpMins: 0.6,
    hookDetail: "0-2 YOE filter guard + builder-to-builder pitch note injection",
    verifyTarget: "wellfound.com/jobs/applications",
  },
  {
    id: "workday",
    label: "Workday",
    atsEngine: "React Fiber __reactProps",
    avgManualMins: 18,
    cdpMins: 1.1,
    hookDetail: "Native prototype value setter + __reactProps synthetic onBlur/onClick",
    verifyTarget: "myworkdayjobs.com/candidate-home",
  },
];

interface ComparisonRow {
  dimension: string;
  manual: string;
  autopilot: string;
  delta: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    dimension: "Daily Time Footprint",
    manual: "3.5 - 4.5 hrs of repetitive copy-pasting",
    autopilot: "12 mins supervised CDP pilot batch",
    delta: "~92% SAVED",
  },
  {
    dimension: "Form Input Hydration",
    manual: "Manual re-entry across Workday & ATS clones",
    autopilot: "Native prototype setters + React Fiber synthetic events",
    delta: "ZERO DRIFT",
  },
  {
    dimension: "Resume & Truth Sync",
    manual: "Stale PDF uploads & inconsistent CTC fields",
    autopilot: "Single ayush-profile.json truth + CDP DOM.setFileInputFiles",
    delta: "100% EXACT",
  },
  {
    dimension: "Deduplication & Tracking",
    manual: "Spreadsheets & accidental repeat applications",
    autopilot: "SQLite / Mission API seen-check + verified receipt logging",
    delta: "ZERO DUPES",
  },
  {
    dimension: "Anti-Bot Resilience",
    manual: "Headless scripts blocked by Cloudflare / Workday",
    autopilot: "Visible Chrome :9222 session preserving real auth cookies",
    delta: "CLEAN AUTH",
  },
  {
    dimension: "Builder Bandwidth",
    manual: "Burned out before writing a single line of code",
    autopilot: "Hours reclaimed daily to ship products & study systems",
    delta: "+25 HRS/WK",
  },
];

const NARRATIVE_BLOCKS = [
  {
    tag: "01 // WHY I BUILT IT",
    title: "Built out of raw frustration with modern ATS friction",
    body: "Applying to 3 or 5 roles manually yields near-zero signal, yet applying at real volume turns your day into an endless loop of Workday textboxes, Naukri drawers, and Cutshort bots. I built Job Apply Pilot so engineers can stop acting like human form-fillers and spend their best hours engineering real software.",
    icon: Flame,
  },
  {
    tag: "02 // PROBLEM SOLVED",
    title: "Headless bots fail; naive DOM setters get ignored",
    body: "Modern ATS portals aggressively block headless browsers and ignore plain element.value assignments under React and Angular state control. Standard scripts either get flagged at login or silently submit blank fields.",
    icon: ShieldCheck,
  },
  {
    tag: "03 // HOW IT WORKS",
    title: "Visible Chrome CDP + native prototype hooks + strict verification",
    body: "The engine attaches over Chrome DevTools Protocol (port 9222) to an active visible session, loads one JSON truth file, hydrates React/Workday inputs via native prototype descriptors and __reactProps handlers, waits for async drawers, and only logs success after checking the platform's Applied tracker.",
    icon: Cpu,
  },
];

export function JobApplyPilotSite({ project, theme }: JobApplyPilotSiteProps) {
  const [dailyApps, setDailyApps] = useState<number>(35);
  const [minsPerApp, setMinsPerApp] = useState<number>(11);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(6);

  const [armedPortals, setArmedPortals] = useState<string[]>([
    "LinkedIn",
    "Naukri",
    "Cutshort",
    "Workday",
  ]);
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [simStep, setSimStep] = useState<number>(0);

  const calculator = useMemo(() => {
    const manualHoursPerDay = (dailyApps * minsPerApp) / 60;
    const pilotHoursPerDay = (dailyApps * 0.75) / 60;
    const hoursSavedPerDay = Math.max(0.5, manualHoursPerDay - pilotHoursPerDay);
    const hoursSavedPerWeek = hoursSavedPerDay * daysPerWeek;
    const hoursSavedPerMonth = hoursSavedPerWeek * 4.3;
    const buildSprintsGained = Math.floor(hoursSavedPerMonth / 6);
    const efficiencyPct = Math.min(
      97,
      Math.round((hoursSavedPerDay / Math.max(0.1, manualHoursPerDay)) * 100)
    );

    return {
      manualHoursPerDay,
      pilotHoursPerDay,
      hoursSavedPerDay,
      hoursSavedPerWeek,
      hoursSavedPerMonth,
      buildSprintsGained,
      efficiencyPct,
    };
  }, [dailyApps, minsPerApp, daysPerWeek]);

  const activePortalSpecs = useMemo(
    () => PORTALS.filter((p) => armedPortals.includes(p.id) || armedPortals.includes(p.label)),
    [armedPortals]
  );

  const simLogs = useMemo(() => {
    const portalNames =
      activePortalSpecs.length > 0
        ? activePortalSpecs.map((p) => p.label).join(", ")
        : "LinkedIn";
    const firstPortal = activePortalSpecs[0] ?? PORTALS[0];
    const secondPortal = activePortalSpecs[1] ?? PORTALS[1];

    return [
      {
        code: "CDP:ATTACH",
        message: "Connected to visible Chrome :9222 (systemd-run persistent profile)",
        detail: "Session cookies intact // zero headless fingerprint",
      },
      {
        code: "TRUTH:LOAD",
        message: "Hydrated ayush-profile.json + resume PDF via DOM.setFileInputFiles",
        detail: "CTC baseline & 0-2 YOE filter guards armed",
      },
      {
        code: "DEDUP:CHECK",
        message: `Pre-flight SQLite seen-check passed across ${portalNames}`,
        detail: "Skipped 0 duplicates // queued fresh openings",
      },
      {
        code: `DOM:${firstPortal.label.toUpperCase()}`,
        message: `${firstPortal.label}: ${firstPortal.hookDetail}`,
        detail: firstPortal.atsEngine,
      },
      {
        code: `DOM:${secondPortal.label.toUpperCase()}`,
        message: `${secondPortal.label}: ${secondPortal.hookDetail}`,
        detail: secondPortal.atsEngine,
      },
      {
        code: "VERIFY:PASS",
        message: `Confirmed receipts on ${firstPortal.verifyTarget} -> logged to tracker`,
        detail: `${activePortalSpecs.length || 1} portal wave verified`,
      },
    ];
  }, [activePortalSpecs]);

  useEffect(() => {
    if (!simRunning) return;
    if (simStep >= simLogs.length) {
      const finishTimer = window.setTimeout(() => {
        setSimRunning(false);
      }, 700);
      return () => window.clearTimeout(finishTimer);
    }
    const tickTimer = window.setTimeout(() => {
      setSimStep((prev) => prev + 1);
    }, 520);
    return () => window.clearTimeout(tickTimer);
  }, [simRunning, simStep, simLogs.length]);

  const togglePortal = (label: string) => {
    audioEngine.playClickHarmonic();
    setArmedPortals((prev) => {
      if (prev.includes(label)) {
        return prev.length > 1 ? prev.filter((item) => item !== label) : prev;
      }
      return [...prev, label];
    });
  };

  const triggerPilotRun = () => {
    audioEngine.playClickHarmonic();
    setSimStep(0);
    setSimRunning(true);
  };

  const resetPilotRun = () => {
    audioEngine.playClickHarmonic();
    setSimRunning(false);
    setSimStep(0);
  };

  const progressPct =
    simLogs.length > 0 ? Math.min(100, Math.round((simStep / simLogs.length) * 100)) : 0;

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Emerald Terminal Atmospheric Grid & Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80"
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

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 py-10 md:px-10 md:py-14">
        {/* Top SaaS Telemetry Strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 font-mono text-[10px] tracking-[0.18em]"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 font-bold" style={{ color: theme.accent }}>
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ backgroundColor: theme.accent }}
              />
              {theme.motifLabel}
            </span>
            <span className="text-zinc-500">{"//"}</span>
            <span style={{ color: theme.secondary }}>
              {project.featuredBadge ?? "OPEN AUTOMATION LAUNCH"}
            </span>
          </div>
          <div className="flex items-center gap-4 text-zinc-400">
            <span>{`ARTIFACT ${project.index}`}</span>
            <span>{project.year}</span>
            <span
              className="rounded-full border px-2.5 py-0.5 text-[9px] font-bold"
              style={{
                borderColor: `${theme.accent}66`,
                backgroundColor: theme.surfaceAlt,
                color: theme.accent,
              }}
            >
              CDP :9222 READY
            </span>
          </div>
        </div>

        {/* 1. SPLIT HERO WITH GIANT HEADLINE + LIVE HOURS RECLAIMED CALCULATOR */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em]"
              style={{
                borderColor: `${theme.accent}55`,
                backgroundColor: theme.surface,
                color: theme.secondary,
              }}
            >
              <Terminal className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>{project.category}</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] sm:text-6xl lg:text-[4.25rem]">
              <span className="block" style={{ color: theme.text }}>
                STOP GRINDING FORMS.
              </span>
              <span className="block" style={{ color: theme.accent }}>
                SHIP REAL SYSTEMS.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {project.description}
            </p>

            {/* Quick Proof Metric Pills */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border p-3.5 font-mono"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                  }}
                >
                  <div className="text-[9px] tracking-[0.18em] text-zinc-400">
                    {metric.label}
                  </div>
                  <div
                    className="mt-1 text-sm font-bold tracking-[0.06em] sm:text-base"
                    style={{ color: theme.accent }}
                  >
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Hero Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={triggerPilotRun}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono text-[11px] font-bold tracking-[0.16em] transition-transform hover:scale-[1.02] cursor-pointer"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.bg,
                }}
              >
                <Zap className="h-4 w-4" />
                <span>LAUNCH CDP SIMULATOR</span>
              </button>

              {project.liveUrl &&
                (project.liveUrl.startsWith("/") ? (
                  <Link
                    href={project.liveUrl}
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surface,
                      color: theme.secondary,
                    }}
                  >
                    <ExternalLink className="h-4 w-4" style={{ color: theme.accent }} />
                    <span>LIVE SHOWCASE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surface,
                      color: theme.secondary,
                    }}
                  >
                    <ExternalLink className="h-4 w-4" style={{ color: theme.accent }} />
                    <span>LIVE DEPLOYMENT</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}

              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-2 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] transition-colors hover:text-white"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.text,
                  }}
                >
                  <FolderGit2 className="h-4 w-4" style={{ color: theme.accent }} />
                  <span>SOURCE REPO</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Right Hero Panel: Live "Hours Reclaimed" Calculator */}
          <div
            className="rounded-3xl border p-6 shadow-2xl lg:col-span-5"
            style={{
              borderColor: `${theme.accent}55`,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="flex items-center justify-between border-b pb-4"
              style={{ borderColor: theme.border }}
            >
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                <Clock className="h-4 w-4" />
                <span>HOURS RECLAIMED CALCULATOR</span>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em]"
                style={{
                  backgroundColor: `${theme.accent}1A`,
                  color: theme.secondary,
                }}
              >
                {calculator.efficiencyPct}% TIME BACK
              </span>
            </div>

            <div className="mt-5 space-y-5 font-mono">
              {/* Slider 1 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">DAILY APPLICATIONS</span>
                  <span className="font-bold" style={{ color: theme.text }}>
                    {dailyApps} ROLES / DAY
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  step={5}
                  value={dailyApps}
                  onChange={(e) => {
                    audioEngine.playClickHarmonic();
                    setDailyApps(Number(e.target.value));
                  }}
                  aria-label="Daily applications target"
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Slider 2 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">AVG MANUAL MINUTES / ATS</span>
                  <span className="font-bold" style={{ color: theme.text }}>
                    {minsPerApp} MIN / FORM
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={22}
                  step={1}
                  value={minsPerApp}
                  onChange={(e) => {
                    audioEngine.playClickHarmonic();
                    setMinsPerApp(Number(e.target.value));
                  }}
                  aria-label="Average manual minutes per ATS form"
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Day pills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">ACTIVE JOB HUNT DAYS / WK</span>
                  <span className="font-bold" style={{ color: theme.text }}>
                    {daysPerWeek} DAYS
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[3, 4, 5, 6, 7].map((d) => {
                    const active = daysPerWeek === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          audioEngine.playClickHarmonic();
                          setDaysPerWeek(d);
                        }}
                        className="rounded-xl border py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                        style={{
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? `${theme.accent}22` : theme.surfaceAlt,
                          color: active ? theme.accent : theme.muted,
                        }}
                      >
                        {d}D
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calculated Output Readout */}
              <div
                className="rounded-2xl border p-4"
                style={{
                  borderColor: `${theme.accent}44`,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="text-[9px] tracking-[0.18em] text-zinc-400">
                  NET DEEP-WORK RECLAIMED
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span
                    className="font-display text-4xl font-extrabold tracking-tight"
                    style={{ color: theme.accent }}
                  >
                    {calculator.hoursSavedPerDay.toFixed(1)} hrs
                  </span>
                  <span className="text-xs text-zinc-400">/ day</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t pt-3 text-[11px]" style={{ borderColor: theme.border }}>
                  <div>
                    <div className="text-[9px] text-zinc-500">MONTHLY RECLAIMED</div>
                    <div className="mt-0.5 font-bold" style={{ color: theme.secondary }}>
                      {calculator.hoursSavedPerMonth.toFixed(0)} HRS / MO
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-zinc-500">6-HR BUILD SPRINTS</div>
                    <div className="mt-0.5 font-bold" style={{ color: theme.text }}>
                      +{calculator.buildSprintsGained} SPRINTS
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SIDE-BY-SIDE "MANUAL GRIND VS. AUTOPILOT" COMPARISON TABLE */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                {"01 // BENCHMARK MATRIX"}
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                Manual Grind vs. CDP Autopilot
              </h2>
            </div>
            <div className="font-mono text-[11px] text-zinc-400">
              Engineered for volume without sacrificing accuracy
            </div>
          </div>

          <div
            className="overflow-hidden rounded-3xl border"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="grid grid-cols-1 border-b px-5 py-3.5 font-mono text-[10px] font-bold tracking-[0.18em] md:grid-cols-12"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="text-zinc-400 md:col-span-3">WORKFLOW LAYER</div>
              <div className="mt-1 text-rose-300/80 md:col-span-4 md:mt-0">
                MANUAL APPLICATION GRIND
              </div>
              <div className="mt-1 md:col-span-4 md:mt-0" style={{ color: theme.accent }}>
                JOB APPLY PILOT (CDP)
              </div>
              <div className="hidden text-right text-zinc-400 md:col-span-1 md:block">
                GAIN
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: theme.border }}>
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.dimension}
                  className="grid grid-cols-1 items-center gap-2 px-5 py-4 text-sm transition-colors hover:bg-white/[0.02] md:grid-cols-12 md:gap-4"
                >
                  <div className="font-mono text-xs font-bold tracking-[0.06em] text-zinc-200 md:col-span-3">
                    {row.dimension}
                  </div>
                  <div className="text-xs leading-relaxed text-zinc-400 md:col-span-4">
                    {row.manual}
                  </div>
                  <div
                    className="flex items-start gap-2 text-xs font-medium leading-relaxed md:col-span-4"
                    style={{ color: theme.secondary }}
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{row.autopilot}</span>
                  </div>
                  <div className="md:col-span-1 md:text-right">
                    <span
                      className="inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em]"
                      style={{
                        borderColor: `${theme.accent}44`,
                        backgroundColor: `${theme.accent}14`,
                        color: theme.accent,
                      }}
                    >
                      {row.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE CDP PILOT RUN SIMULATOR */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surface,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
            style={{ borderColor: theme.border }}
          >
            <div className="space-y-1">
              <div
                className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <Activity className="h-3.5 w-3.5" />
                <span>{"02 // INTERACTIVE CDP PILOT RUN SIMULATOR"}</span>
              </div>
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
                Arm Portals & Trace Live Chrome :9222 Execution
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={triggerPilotRun}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2 font-mono text-[10px] font-bold tracking-[0.16em] transition-transform hover:scale-[1.02] cursor-pointer"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.bg,
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>{simRunning ? "PILOT EXECUTING..." : "RUN CDP PILOT"}</span>
              </button>
              <button
                type="button"
                onClick={resetPilotRun}
                aria-label="Reset pilot simulation"
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:text-white cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>RESET</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Portal Toggles & Specs */}
            <div className="space-y-4 lg:col-span-5">
              <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-400">
                TARGET PORTAL ADAPTERS ({activePortalSpecs.length} ARMED)
              </div>

              <div className="space-y-2.5">
                {PORTALS.map((portal) => {
                  const active = armedPortals.includes(portal.label);
                  return (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => togglePortal(portal.label)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer"
                      style={{
                        borderColor: active ? `${theme.accent}88` : theme.border,
                        backgroundColor: active ? `${theme.accent}14` : theme.surfaceAlt,
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-mono text-xs font-bold">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: active ? theme.accent : "#52525B",
                            }}
                          />
                          <span style={{ color: active ? theme.text : theme.muted }}>
                            {portal.label}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
                          {portal.atsEngine}
                        </div>
                      </div>
                      <span
                        className="shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold"
                        style={{
                          borderColor: active ? theme.accent : theme.border,
                          color: active ? theme.secondary : theme.muted,
                        }}
                      >
                        {active ? "ARMED" : "OFF"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Terminal Stream */}
            <div
              className="flex flex-col justify-between rounded-2xl border p-5 font-mono lg:col-span-7"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-zinc-400">
                    <Bot className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>VISIBLE CHROME CDP STREAM (:9222)</span>
                  </div>
                  <span className="text-[10px] font-bold" style={{ color: theme.accent }}>
                    {simStep >= simLogs.length
                      ? "100% VERIFIED"
                      : simRunning
                      ? `STEP ${simStep}/${simLogs.length}`
                      : "STANDBY"}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: theme.accent,
                    }}
                  />
                </div>

                <div className="space-y-2.5">
                  {simLogs.map((entry, idx) => {
                    const executed = idx < simStep;
                    const activeNow = simRunning && idx === simStep;
                    return (
                      <div
                        key={entry.code}
                        className="rounded-xl border px-3.5 py-2.5 transition-all"
                        style={{
                          borderColor: executed
                            ? `${theme.accent}55`
                            : activeNow
                            ? `${theme.secondary}55`
                            : "rgba(255,255,255,0.06)",
                          backgroundColor: executed
                            ? `${theme.accent}10`
                            : "rgba(255,255,255,0.02)",
                        }}
                      >
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            style={{
                              color: executed
                                ? theme.accent
                                : activeNow
                                ? theme.secondary
                                : "#3F3F46",
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                                style={{
                                  backgroundColor: executed
                                    ? `${theme.accent}22`
                                    : "rgba(255,255,255,0.05)",
                                  color: executed ? theme.accent : "#71717A",
                                }}
                              >
                                {entry.code}
                              </span>
                              <span
                                className="text-xs"
                                style={{
                                  color: executed ? theme.text : "#71717A",
                                }}
                              >
                                {entry.message}
                              </span>
                            </div>
                            <div className="mt-1 text-[10px] text-zinc-500">
                              {entry.detail}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[10px] text-zinc-400"
                style={{ borderColor: theme.border }}
              >
                <span>
                  {`Estimated manual time replaced: ${(
                    activePortalSpecs.reduce((acc, p) => acc + p.avgManualMins, 0) * 3
                  ).toFixed(0)} mins/wave`}
                </span>
                <span style={{ color: theme.secondary }}>
                  {`Mode: Visible CDP + Strict Receipt Verification`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. BROWSER-FRAMED SCREENSHOT */}
        {project.image && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                  {"03 // LIVE CONSOLE CAPTURE"}
                </div>
                <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                  Autopilot Runtime Interface
                </h2>
              </div>
              <div className="font-mono text-[11px] text-zinc-400">
                Real Chromium CDP control plane
              </div>
            </div>

            <div
              className="overflow-hidden rounded-3xl border shadow-2xl"
              style={{
                borderColor: `${theme.accent}44`,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 font-mono text-[10px] tracking-[0.14em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <span className="ml-2 truncate text-zinc-300">
                    {"cdp://127.0.0.1:9222/job-apply-pilot"}
                  </span>
                </div>
                <div className="flex items-center gap-2" style={{ color: theme.secondary }}>
                  <Gauge className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span>VISIBLE SESSION VERIFIED</span>
                </div>
              </div>

              <div className="relative bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={`${project.title} automation console screenshot`}
                  className="block max-h-[540px] w-full object-cover"
                  style={{ objectPosition: project.imagePosition ?? "top center" }}
                />
              </div>
            </div>
          </section>
        )}

        {/* 5. WHY I BUILT IT / PROBLEM SOLVED / HOW IT WORKS NARRATIVE BLOCKS */}
        <section className="space-y-6">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
              {"04 // ENGINEERING NARRATIVE & ARCHITECTURE"}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
              Why I Built It, What It Solves & How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {NARRATIVE_BLOCKS.map((block) => {
              const Icon = block.icon;
              return (
                <article
                  key={block.tag}
                  className="flex flex-col justify-between rounded-3xl border p-6"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-[10px] font-bold tracking-[0.18em]"
                        style={{ color: theme.accent }}
                      >
                        {block.tag}
                      </span>
                      <span
                        className="rounded-xl border p-2"
                        style={{
                          borderColor: `${theme.accent}44`,
                          backgroundColor: theme.surfaceAlt,
                        }}
                      >
                        <Icon className="h-4 w-4" style={{ color: theme.accent }} />
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold leading-snug text-white">
                      {block.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {block.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pipeline + Stack + Deep Architecture */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              className="rounded-3xl border p-6 lg:col-span-7"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                <Layers className="h-3.5 w-3.5" />
                <span>4-STAGE EXECUTION PIPELINE</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.archFlow.map((stage, i) => (
                  <div
                    key={stage}
                    className="rounded-2xl border p-3.5 font-mono"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.accent }}>
                      {`STAGE 0${i + 1}`}
                    </div>
                    <div className="mt-1 text-xs font-bold text-white">{stage}</div>
                  </div>
                ))}
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                {project.architecture.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Sparkles
                      className="mt-1 h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="flex flex-col justify-between gap-5 rounded-3xl border p-6 lg:col-span-5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                  <Code2 className="h-3.5 w-3.5" />
                  <span>RUNTIME STACK & TELEMETRY</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border px-3 py-1 font-mono text-[11px] font-medium"
                      style={{
                        borderColor: `${theme.accent}44`,
                        backgroundColor: theme.surfaceAlt,
                        color: theme.secondary,
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div
                  className="space-y-2.5 rounded-2xl border p-4 font-mono text-xs"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                    <Database className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>VERIFIED TELEMETRY PROOF</span>
                  </div>
                  <div className="text-zinc-200">{project.telemetryProof.roleOwnership}</div>
                  <div className="text-zinc-400">{project.telemetryProof.systemArchitecture}</div>
                  <div style={{ color: theme.accent }}>{project.telemetryProof.measuredImpact}</div>
                </div>
              </div>

              {/* Footer Links to liveUrl & repoUrl */}
              <div className="flex flex-wrap gap-3 border-t pt-4" style={{ borderColor: theme.border }}>
                {project.liveUrl &&
                  (project.liveUrl.startsWith("/") ? (
                    <Link
                      href={project.liveUrl}
                      onClick={() => audioEngine.playClickHarmonic()}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-transform hover:scale-[1.02]"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.bg,
                      }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>OPEN LIVE DEMO</span>
                    </Link>
                  ) : (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => audioEngine.playClickHarmonic()}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-transform hover:scale-[1.02]"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.bg,
                      }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>OPEN LIVE URL</span>
                    </a>
                  ))}

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.text,
                    }}
                  >
                    <FolderGit2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>GITHUB SOURCE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
