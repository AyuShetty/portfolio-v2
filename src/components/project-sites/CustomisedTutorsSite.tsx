"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  Database,
  Layers,
  Lock,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface CustomisedTutorsSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

interface BentoCapability {
  id: string;
  tag: string;
  title: string;
  summary: string;
  detail: string;
  spanClass: string;
  icon: typeof BookOpen;
}

interface DayPlan {
  day: string;
  topics: string[];
  status: "ON TRACK" | "SKIPPED" | "REBALANCED" | "INTENSIVE";
}

const CAPABILITIES: BentoCapability[] = [
  {
    id: "rag",
    tag: "01 // ZERO HALLUCINATION",
    title: "Textbook-Grounded RAG",
    summary:
      "Every answer is retrieved strictly from your uploaded textbooks, notes, and syllabus PDFs with exact chapter citations.",
    detail: "Hybrid vector + keyword retrieval · Cited page references",
    spanClass: "lg:col-span-7",
    icon: BookOpen,
  },
  {
    id: "rebalance",
    tag: "02 // POSTGRESQL PLANNER",
    title: "Auto-Rebalancing Schedule",
    summary:
      "Miss a session and the scheduler recalculates your remaining daily topic load automatically before exam day.",
    detail: "Dynamic load smoothing · Zero manual calendar edits",
    spanClass: "lg:col-span-5",
    icon: CalendarClock,
  },
  {
    id: "flashcards",
    tag: "03 // SPACED RECALL",
    title: "Active-Recall Flashcards",
    summary:
      "Adaptive prompt cards target weak concepts first, scoring mastery after every sprint.",
    detail: "Confidence-weighted deck rotation",
    spanClass: "lg:col-span-4",
    icon: Layers,
  },
  {
    id: "telegram",
    tag: "04 // OMNICHANNEL BOT",
    title: "Two-Way Telegram Sync",
    summary:
      "Quiz yourself, log missed days, or request quick concept recaps in Telegram while your web dashboard updates live.",
    detail: "Real-time webhook + web state parity",
    spanClass: "lg:col-span-4",
    icon: Send,
  },
  {
    id: "privacy",
    tag: "05 // SINGLE-TENANT",
    title: "Client-Isolated Privacy",
    summary:
      "Each deployment runs in its own isolated database, index, and persona configuration with zero shared training data.",
    detail: "Dedicated Postgres schema & vector namespace",
    spanClass: "lg:col-span-4",
    icon: Lock,
  },
];

const BUILD_STEPS = [
  {
    step: "STEP 01",
    title: "Ingest Your Syllabus & Books",
    description:
      "You provide the target curriculum, reference PDFs, exam timeline, and daily study constraints. No generic public scraping.",
    artifact: "Chunked Citation Index + Competency Map",
  },
  {
    step: "STEP 02",
    title: "Wire Grounded RAG & Postgres Scheduler",
    description:
      "We configure strict textbook-only retrieval guards, active-recall flashcard triggers, and an auto-rebalancing PostgreSQL study plan.",
    artifact: "Private FastAPI Engine + Adaptive Planner",
  },
  {
    step: "STEP 03",
    title: "Launch Web Workspace & Telegram Bot",
    description:
      "Receive a client-isolated web portal paired with a dedicated two-way Telegram tutor tuned to your preferred tone and pace.",
    artifact: "Isolated Deployment + Live Telegram Sync",
  },
];

const SYLLABUS_QUEUE = [
  "Ch. 1 Foundations",
  "Ch. 2 Core Models",
  "Ch. 3 Applied Drills",
  "Ch. 4 Edge Cases",
  "Ch. 5 Synthesis",
  "Ch. 6 System Flows",
  "Ch. 7 Mock Set A",
  "Ch. 8 Diagnostics",
  "Ch. 9 Timed Review",
  "Ch. 10 Rapid Recall",
  "Ch. 11 Deep Audit",
  "Ch. 12 Final Prep",
  "Ch. 13 Weak-Spot Loop",
  "Ch. 14 Exam Simulation",
  "Ch. 15 Capstone Check",
];

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI"] as const;

function buildRebalancedWeek(missedDays: number, horizonDays: number): DayPlan[] {
  const totalTopics = horizonDays === 7 ? 12 : 15;
  const activeDays = Math.max(1, WEEKDAYS.length - missedDays);
  const perDayBase = Math.floor(totalTopics / activeDays);
  const extra = totalTopics % activeDays;

  let cursor = 0;
  let activeCounter = 0;

  return WEEKDAYS.map((day, index) => {
    if (index < missedDays) {
      return {
        day,
        topics: [],
        status: "SKIPPED",
      };
    }

    const take = perDayBase + (activeCounter < extra ? 1 : 0);
    activeCounter += 1;
    const topics = SYLLABUS_QUEUE.slice(cursor, cursor + take);
    cursor += take;

    let status: DayPlan["status"] = "ON TRACK";
    if (missedDays > 0 && take >= 5) {
      status = "INTENSIVE";
    } else if (missedDays > 0) {
      status = "REBALANCED";
    }

    return {
      day,
      topics,
      status,
    };
  });
}

export function CustomisedTutorsSite({
  project,
  theme,
}: CustomisedTutorsSiteProps) {
  const [missedDays, setMissedDays] = useState(0);
  const [horizonDays, setHorizonDays] = useState<7 | 14>(14);

  const ctaHref =
    project.ctaHref ??
    "mailto:ayush.avarch@gmail.com?subject=Customised%20AI%20Tutor%20Bot%20Request";

  const weekPlan = buildRebalancedWeek(missedDays, horizonDays);
  const activeDayPlans = weekPlan.filter((d) => d.status !== "SKIPPED");
  const avgTopicsPerDay = Math.ceil(
    (horizonDays === 7 ? 12 : 15) / Math.max(1, activeDayPlans.length)
  );
  const estMinutesPerDay = avgTopicsPerDay * 22;

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Rose-Gold & Espresso Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-80"
        style={{
          backgroundImage: theme.gridPattern,
          backgroundSize: theme.gridSize,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: theme.ambientGradient }}
      />

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 py-10 md:px-10 md:py-16">
        {/* ---------------------------------------------------------------- */}
        {/* 1. SERVICE-FOCUSED HERO                                          */}
        {/* ---------------------------------------------------------------- */}
        <section
          className="relative overflow-hidden rounded-[2rem] border p-7 sm:p-10 md:p-14"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            boxShadow: "0 30px 90px -40px rgba(251, 113, 133, 0.25)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
            style={{ backgroundColor: "rgba(251, 113, 133, 0.14)" }}
          />

          <div className="relative space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.2em]"
                style={{
                  borderColor: `${theme.accent}55`,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span>{`BESPOKE AI TUTOR SERVICE // ${project.year}`}</span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: theme.muted,
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span>PRIVATE CLIENT ISOLATION</span>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">
                {project.title}
              </h1>
              <p
                className="max-w-3xl font-serif text-2xl italic leading-snug sm:text-3xl"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>
              <p
                className="max-w-2xl text-sm leading-relaxed sm:text-base"
                style={{ color: theme.muted }}
              >
                {project.description}
              </p>
            </div>

            {/* Prominent Primary CTA + Quick Jump */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={ctaHref}
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-[#120A0D] transition-transform hover:scale-[1.02]"
                style={{
                  backgroundColor: theme.accent,
                  boxShadow: "0 14px 35px -10px rgba(251, 113, 133, 0.55)",
                }}
              >
                <Bot className="h-4 w-4" />
                <span>REQUEST A CUSTOMISED BOT</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href="#schedule-rebalancer"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2 rounded-full border px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.15em] transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                <CalendarClock className="h-4 w-4" style={{ color: theme.accent }} />
                <span>TEST SCHEDULE REBALANCER</span>
              </a>
            </div>

            {/* Service Metrics & Arch Flow */}
            <div className="grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3" style={{ borderColor: theme.border }}>
              {project.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border px-4 py-3.5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[9px] tracking-[0.2em]"
                    style={{ color: theme.muted }}
                  >
                    {metric.label}
                  </div>
                  <div
                    className="mt-1 font-mono text-sm font-bold tracking-[0.08em]"
                    style={{ color: theme.secondary }}
                  >
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px] tracking-[0.14em]">
              {project.archFlow.map((node, index) => (
                <div key={node} className="flex items-center gap-2">
                  <span
                    className="rounded-full border px-3 py-1"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bg,
                      color: theme.text,
                    }}
                  >
                    {node}
                  </span>
                  {index < project.archFlow.length - 1 && (
                    <ArrowRight
                      className="h-3.5 w-3.5"
                      style={{ color: theme.accent }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 2. 5-CARD CAPABILITY BENTO GRID                                  */}
        {/* ---------------------------------------------------------------- */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div
                className="font-mono text-[10px] tracking-[0.22em]"
                style={{ color: theme.accent }}
              >
                {"CORE ARCHITECTURE // 5 BUILT-IN GUARANTEES"}
              </div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                Engineered For Real Syllabus Mastery
              </h2>
            </div>
            <p
              className="max-w-md font-mono text-xs leading-relaxed"
              style={{ color: theme.muted }}
            >
              Every private deployment combines retrieval grounding, adaptive
              PostgreSQL planning, and seamless Telegram sync.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.id}
                  className={`group flex flex-col justify-between rounded-3xl border p-6 transition-colors ${cap.spanClass}`}
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="font-mono text-[10px] tracking-[0.18em]"
                        style={{ color: theme.accent }}
                      >
                        {cap.tag}
                      </span>
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: `${theme.accent}45`,
                          backgroundColor: theme.surfaceAlt,
                          color: theme.secondary,
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                        {cap.title}
                      </h3>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: theme.muted }}
                      >
                        {cap.summary}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-6 flex items-center gap-2 border-t pt-4 font-mono text-[11px]"
                    style={{
                      borderColor: theme.border,
                      color: theme.secondary,
                    }}
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{cap.detail}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 3. INTERACTIVE SCHEDULE REBALANCER DEMO (+ Miss a Day)           */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="schedule-rebalancer"
          className="rounded-[2rem] border p-6 sm:p-9"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surfaceAlt,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-6"
            style={{ borderColor: theme.border }}
          >
            <div className="space-y-1.5">
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <Database className="h-3.5 w-3.5" />
                <span>{"LIVE INTERACTIVE DEMO // POSTGRESQL REBALANCER"}</span>
              </div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                Simulate Missed Study Days
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {([7, 14] as const).map((days) => {
                const active = horizonDays === days;
                return (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setHorizonDays(days);
                    }}
                    className="rounded-full border px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] transition-colors cursor-pointer"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? `${theme.accent}22` : theme.surface,
                      color: active ? theme.secondary : theme.muted,
                    }}
                  >
                    {`${days}-DAY SPRINT`}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setMissedDays((d) => Math.min(3, d + 1));
                }}
                disabled={missedDays >= 3}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#120A0D] transition-opacity disabled:opacity-45 cursor-pointer"
                style={{ backgroundColor: theme.accent }}
              >
                <span>+ Miss a Day</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setMissedDays(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] transition-colors hover:text-white cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.muted,
                }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>RESET</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              className="rounded-2xl border p-4 font-mono"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                MISSED SESSIONS
              </div>
              <div className="mt-1 text-2xl font-bold" style={{ color: theme.accent }}>
                {`${missedDays} DAY${missedDays === 1 ? "" : "S"}`}
              </div>
            </div>

            <div
              className="rounded-2xl border p-4 font-mono"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                ADJUSTED PACE
              </div>
              <div className="mt-1 text-2xl font-bold" style={{ color: theme.secondary }}>
                {`${avgTopicsPerDay} TOPICS / DAY`}
              </div>
            </div>

            <div
              className="rounded-2xl border p-4 font-mono"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                DAILY STUDY BLOCK
              </div>
              <div className="mt-1 text-2xl font-bold" style={{ color: theme.text }}>
                {`~${estMinutesPerDay} MIN`}
              </div>
            </div>
          </div>

          {/* Rolling 5-Day Distribution Grid */}
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-5">
            {weekPlan.map((plan) => {
              const isSkipped = plan.status === "SKIPPED";
              const isIntensive = plan.status === "INTENSIVE";
              const isRebalanced = plan.status === "REBALANCED";

              return (
                <div
                  key={plan.day}
                  className="flex flex-col justify-between rounded-2xl border p-4 transition-all"
                  style={{
                    borderColor: isSkipped
                      ? "rgba(255,255,255,0.08)"
                      : isIntensive
                        ? theme.accent
                        : theme.border,
                    backgroundColor: isSkipped ? theme.bg : theme.surface,
                    opacity: isSkipped ? 0.58 : 1,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span className="font-bold tracking-[0.16em]" style={{ color: theme.text }}>
                        {plan.day}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[9px] font-semibold tracking-[0.1em]"
                        style={{
                          backgroundColor: isSkipped
                            ? "rgba(255,255,255,0.06)"
                            : isIntensive || isRebalanced
                              ? `${theme.accent}24`
                              : "rgba(254, 205, 211, 0.12)",
                          color: isSkipped
                            ? theme.muted
                            : isIntensive
                              ? theme.accent
                              : theme.secondary,
                        }}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {isSkipped ? (
                        <p className="font-mono text-[11px] italic" style={{ color: theme.muted }}>
                          Session missed. Topics pushed forward automatically.
                        </p>
                      ) : (
                        plan.topics.map((topic) => (
                          <div
                            key={topic}
                            className="rounded-lg border px-2.5 py-1.5 font-mono text-[10px]"
                            style={{
                              borderColor: theme.border,
                              backgroundColor: theme.surfaceAlt,
                              color: theme.text,
                            }}
                          >
                            {topic}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {!isSkipped && (
                    <div
                      className="mt-3 border-t pt-2 font-mono text-[9px] tracking-[0.14em]"
                      style={{ borderColor: theme.border, color: theme.muted }}
                    >
                      {`${plan.topics.length} MODULES QUEUED`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 font-mono text-[11px]"
            style={{ borderColor: theme.border, backgroundColor: theme.surface }}
          >
            <div className="flex items-center gap-2" style={{ color: theme.secondary }}>
              <MessageCircle className="h-4 w-4" style={{ color: theme.accent }} />
              <span>
                {missedDays === 0
                  ? "Telegram Bot: Today's modules are queued and synced with your web workspace."
                  : `Telegram Bot: Rescheduled ${missedDays} missed day(s) across ${activeDayPlans.length} remaining days. Zero dropped chapters.`}
              </span>
            </div>
            <span style={{ color: theme.muted }}>POSTGRESQL TRANSACTION OK</span>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 4. 3-STEP "HOW YOUR BOT IS BUILT" PROCESS                        */}
        {/* ---------------------------------------------------------------- */}
        <section className="space-y-6">
          <div className="space-y-2">
            <div
              className="font-mono text-[10px] tracking-[0.22em]"
              style={{ color: theme.accent }}
            >
              {"CLIENT DELIVERY WORKFLOW // 3 STAGES"}
            </div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
              How Your Bot Is Built
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {BUILD_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-3xl border p-6"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div className="space-y-3">
                  <span
                    className="inline-block rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em]"
                    style={{
                      borderColor: `${theme.accent}55`,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.accent,
                    }}
                  >
                    {item.step}
                  </span>
                  <h3 className="font-display text-xl font-bold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
                    {item.description}
                  </p>
                </div>

                <div
                  className="mt-6 border-t pt-4 font-mono text-[10px] tracking-[0.12em]"
                  style={{ borderColor: theme.border, color: theme.secondary }}
                >
                  {`DELIVERABLE: ${item.artifact}`}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 5. WORKSPACE SCREENSHOT & BESPOKE REQUEST CTA                    */}
        {/* ---------------------------------------------------------------- */}
        {project.image && (
          <section
            className="overflow-hidden rounded-[2rem] border shadow-2xl"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 font-mono text-[10px] tracking-[0.16em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.secondary,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>{"INTERFACE PREVIEW // REDACTED CLIENT WORKSPACE"}</span>
              </div>
              <span style={{ color: theme.muted }}>WEB + TELEGRAM PARITY</span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#120A0D]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} workspace interface preview`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        <section
          className="flex flex-col justify-between gap-6 rounded-[2rem] border p-7 sm:flex-row sm:items-center sm:p-10"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surface,
          }}
        >
          <div className="space-y-2">
            <div
              className="font-mono text-[10px] tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              {"COMMISSION A PRIVATE DEPLOYMENT // FAST TURNAROUND"}
            </div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
              Need A Customised Tutor Or Study Bot?
            </h2>
            <p className="max-w-xl text-sm" style={{ color: theme.muted }}>
              Built from scratch around your textbooks, exam schedule, and preferred
              messaging channel with full tenant isolation.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border px-3 py-1 font-mono text-[10px]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.secondary,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <a
            href={ctaHref}
            data-cursor="OPEN"
            onClick={() => audioEngine.playClickHarmonic()}
            className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full px-7 py-4 font-mono text-xs font-bold tracking-[0.16em] text-[#120A0D] transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: theme.accent }}
          >
            <Sparkles className="h-4 w-4" />
            <span>REQUEST A CUSTOMISED BOT</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </section>
      </div>
    </div>
  );
}
