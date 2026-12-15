"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Cpu,
  Database,
  ExternalLink,
  FolderGit2,
  HardDrive,
  Layers,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Send,
  Server,
  Shield,
  Terminal,
  Zap,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface LocalAiSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type ChannelId = "#handoffs" | "#tasks" | "#memory";
type AgentId = "@antigravity" | "@hermes" | "@claude_code" | "@openclaw";

interface AgentNode {
  id: AgentId;
  role: string;
  runtime: string;
  status: "ACTIVE" | "IDLE" | "LOCAL-FREE" | "CDP-LINKED";
  quotaTier: string;
  currentFocus: string;
  latencyMs: number;
}

interface BusPacket {
  id: string;
  timestamp: string;
  channel: ChannelId;
  from: AgentId;
  to: string;
  kind: "HANDOFF" | "TASK" | "FACT" | "HEARTBEAT";
  payload: string;
}

const AGENT_ROSTER: AgentNode[] = [
  {
    id: "@antigravity",
    role: "Orchestrator & Planner",
    runtime: "Gemini / Host Control",
    status: "ACTIVE",
    quotaTier: "ORCHESTRATION",
    currentFocus: "Dispatching multi-agent DAG batches",
    latencyMs: 6,
  },
  {
    id: "@hermes",
    role: "Autonomous Local Worker",
    runtime: "Local LLM + CLI Runner",
    status: "LOCAL-FREE",
    quotaTier: "ZERO-CLOUD-COST",
    currentFocus: "Executing #handoffs queue via SQLite WAL",
    latencyMs: 4,
  },
  {
    id: "@claude_code",
    role: "Systems & Refactor Agent",
    runtime: "CLI Subprocess",
    status: "IDLE",
    quotaTier: "ON-DEMAND",
    currentFocus: "Awaiting FastAPI schema verification",
    latencyMs: 7,
  },
  {
    id: "@openclaw",
    role: "Browser & DOM Runner",
    runtime: "CDP Port 9222",
    status: "CDP-LINKED",
    quotaTier: "LOCAL-DAEMON",
    currentFocus: "Streaming DOM telemetry to Mission Control",
    latencyMs: 9,
  },
];

const INITIAL_PACKETS: BusPacket[] = [
  {
    id: "pkt-101",
    timestamp: "09:41:02.114",
    channel: "#handoffs",
    from: "@antigravity",
    to: "@hermes",
    kind: "HANDOFF",
    payload:
      "Delegate 12 batch verification scripts via intertalk.db (SQLite WAL lock acquired).",
  },
  {
    id: "pkt-102",
    timestamp: "09:41:04.889",
    channel: "#handoffs",
    from: "@hermes",
    to: "#handoffs",
    kind: "HANDOFF",
    payload:
      "Execution complete: 12/12 checks passed locally on free quota. Zero cloud tokens spent.",
  },
  {
    id: "pkt-103",
    timestamp: "09:41:09.302",
    channel: "#handoffs",
    from: "@openclaw",
    to: "@antigravity",
    kind: "HEARTBEAT",
    payload:
      "Quota threshold nominal; fallback listener armed on SSE :8001/sse.",
  },
  {
    id: "pkt-201",
    timestamp: "09:40:18.041",
    channel: "#tasks",
    from: "@claude_code",
    to: "@antigravity",
    kind: "TASK",
    payload:
      "FastAPI WAL checkpoint middleware deployed on 127.0.0.1:8000/api/mission.",
  },
  {
    id: "pkt-202",
    timestamp: "09:40:44.510",
    channel: "#tasks",
    from: "@openclaw",
    to: "#tasks",
    kind: "TASK",
    payload:
      "Visible Chrome CDP session synced; 3 form pipelines verified before tracker write.",
  },
  {
    id: "pkt-203",
    timestamp: "09:41:11.920",
    channel: "#tasks",
    from: "@hermes",
    to: "#tasks",
    kind: "TASK",
    payload:
      "Dockerized local inference container healthy (uptime 14h 22m, mem 2.4 GB).",
  },
  {
    id: "pkt-301",
    timestamp: "09:39:52.700",
    channel: "#memory",
    from: "@antigravity",
    to: "#memory",
    kind: "FACT",
    payload:
      'FACT [lesson] :: Filter hidden SPA DOM nodes before click (offsetParent !== null).',
  },
  {
    id: "pkt-302",
    timestamp: "09:40:05.190",
    channel: "#memory",
    from: "@hermes",
    to: "#memory",
    kind: "FACT",
    payload:
      "FACT [state] :: Mission Control knowledge graph indexed 48 verified jobs & 19 lessons.",
  },
  {
    id: "pkt-303",
    timestamp: "09:41:01.445",
    channel: "#memory",
    from: "@claude_code",
    to: "#memory",
    kind: "FACT",
    payload:
      "EVENT :: WAL journal_mode=WAL prevented concurrent write contention across 4 agents.",
  },
];

const SIMULATED_PACKETS: Omit<BusPacket, "id" | "timestamp">[] = [
  {
    channel: "#handoffs",
    from: "@antigravity",
    to: "@hermes",
    kind: "HANDOFF",
    payload:
      "Spooling background repo audit to @hermes while preserving primary reasoning quota.",
  },
  {
    channel: "#tasks",
    from: "@openclaw",
    to: "#tasks",
    kind: "TASK",
    payload:
      "Mission Control UI WebSocket/SSE bridge pushed live graph diff to localhost:3000/mission.",
  },
  {
    channel: "#memory",
    from: "@hermes",
    to: "#memory",
    kind: "FACT",
    payload:
      "FACT [verified] :: Local-first SQLite context slice retrieved in 3.2ms (0 external API calls).",
  },
];

export function LocalAiSite({ project, theme }: LocalAiSiteProps) {
  const [activeChannel, setActiveChannel] = useState<ChannelId>("#handoffs");
  const [selectedAgent, setSelectedAgent] = useState<AgentId | "ALL">("ALL");
  const [packets, setPackets] = useState<BusPacket[]>(INITIAL_PACKETS);
  const [streamPaused, setStreamPaused] = useState(false);
  const [simIndex, setSimIndex] = useState(0);

  const visiblePackets = useMemo(() => {
    return packets.filter((pkt) => {
      const channelMatch = pkt.channel === activeChannel;
      const agentMatch =
        selectedAgent === "ALL" ||
        pkt.from === selectedAgent ||
        pkt.to === selectedAgent;
      return channelMatch && agentMatch;
    });
  }, [packets, activeChannel, selectedAgent]);

  const channelCounts = useMemo(() => {
    return {
      "#handoffs": packets.filter((p) => p.channel === "#handoffs").length,
      "#tasks": packets.filter((p) => p.channel === "#tasks").length,
      "#memory": packets.filter((p) => p.channel === "#memory").length,
    };
  }, [packets]);

  const activeAgentObj = useMemo(
    () => AGENT_ROSTER.find((a) => a.id === selectedAgent) ?? null,
    [selectedAgent]
  );

  const handleInjectPacket = () => {
    audioEngine.playClickHarmonic();
    const template = SIMULATED_PACKETS[simIndex % SIMULATED_PACKETS.length];
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(
      now.getMilliseconds()
    ).padStart(3, "0")}`;

    const nextPacket: BusPacket = {
      id: `pkt-sim-${Date.now()}`,
      timestamp: ts,
      channel: activeChannel,
      from: template.from,
      to: template.to,
      kind: template.kind,
      payload: template.payload,
    };

    setPackets((prev) => [nextPacket, ...prev]);
    setSimIndex((i) => i + 1);
  };

  const handleResetBus = () => {
    audioEngine.playClickHarmonic();
    setPackets(INITIAL_PACKETS);
    setSelectedAgent("ALL");
    setStreamPaused(false);
  };

  return (
    <div
      className="relative min-h-screen font-sans selection:bg-amber-500/30 selection:text-amber-100"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Subtle Retro Phosphor Scanline Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(245, 158, 11, 0.06) 0px, rgba(245, 158, 11, 0.06) 1px, transparent 1px, transparent 3px)",
        }}
      />

      <div className="relative z-20 mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {/* ================================================================== */}
        {/* 1. WINDOWED OS DESKTOP HEADER ("MY FIRST AI ORCHESTRATION SYSTEM") */}
        {/* ================================================================== */}
        <section
          className="overflow-hidden rounded-2xl border shadow-2xl"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            boxShadow: "0 0 50px rgba(245, 158, 11, 0.08)",
          }}
        >
          {/* OS Window Chrome Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 font-mono text-[10px] tracking-[0.18em]"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm border"
                  style={{
                    borderColor: theme.accent,
                    backgroundColor: `${theme.accent}40`,
                  }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-sm border"
                  style={{ borderColor: theme.border }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-sm border"
                  style={{ borderColor: theme.border }}
                />
              </div>
              <span className="font-bold" style={{ color: theme.accent }}>
                MY FIRST AI ORCHESTRATION SYSTEM
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[10px]">
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{
                  borderColor: theme.border,
                  color: theme.secondary,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>SSE :8001 ONLINE</span>
              </span>
              <span style={{ color: theme.muted }}>
                {`KERNEL: SQLITE-WAL // ${project.year}`}
              </span>
            </div>
          </div>

          {/* Desktop Header Content */}
          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-8">
              <div
                className="inline-flex items-center gap-2 rounded border px-3 py-1 font-mono text-[10px] tracking-[0.2em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                <Terminal className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span>{`SYS_ROOT :: ${project.category}`}</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
                {project.title}
              </h1>

              <p
                className="max-w-2xl text-base leading-relaxed sm:text-lg"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>

              <p
                className="max-w-2xl text-sm leading-relaxed"
                style={{ color: theme.muted }}
              >
                {project.description}
              </p>

              {/* Action Links */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {project.liveUrl &&
                  (project.liveUrl.startsWith("/") ? (
                    <Link
                      href={project.liveUrl}
                      onClick={() => audioEngine.playClickHarmonic()}
                      className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold tracking-[0.14em] transition-transform hover:-translate-y-0.5"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.bg,
                      }}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>OPEN LIVE SHOWCASE</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => audioEngine.playClickHarmonic()}
                      className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold tracking-[0.14em] transition-transform hover:-translate-y-0.5"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.bg,
                      }}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>OPEN LIVE SHOWCASE</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-xs font-medium tracking-[0.14em] transition-colors hover:bg-amber-500/10"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.text,
                    }}
                  >
                    <FolderGit2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>GITHUB SOURCE</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                  </a>
                )}
              </div>
            </div>

            {/* Right OS Telemetry Readout Panel */}
            <div className="space-y-3 lg:col-span-4">
              <div
                className="rounded-xl border p-4 font-mono"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div
                  className="mb-3 flex items-center justify-between border-b pb-2 text-[10px] tracking-[0.18em]"
                  style={{ borderColor: theme.border, color: theme.accent }}
                >
                  <span>NODE TELEMETRY</span>
                  <span>PID 8001</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex items-center justify-between rounded border px-3 py-2"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <span
                        className="text-[10px] tracking-[0.16em]"
                        style={{ color: theme.muted }}
                      >
                        {metric.label}
                      </span>
                      <span
                        className="text-xs font-bold tracking-[0.12em]"
                        style={{ color: theme.secondary }}
                      >
                        {metric.value}
                      </span>
                    </div>
                  ))}
                </div>
                {project.storyNote && (
                  <div
                    className="mt-3 rounded border-l-2 px-3 py-2 text-[11px] leading-relaxed"
                    style={{
                      borderColor: theme.accent,
                      backgroundColor: `${theme.accent}12`,
                      color: theme.secondary,
                    }}
                  >
                    {project.storyNote}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 2. INTERACTIVE MULTI-PANE MCP SSE :8001 BUS MONITOR                */}
        {/* ================================================================== */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          {/* Window Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 font-mono text-[10px] tracking-[0.16em]"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="flex items-center gap-2">
              <Radio className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span className="font-bold" style={{ color: theme.text }}>
                MCP SSE BUS MONITOR (:8001/sse)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleInjectPacket}
                className="inline-flex items-center gap-1.5 rounded border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.12em] transition-colors cursor-pointer"
                style={{
                  borderColor: theme.accent,
                  backgroundColor: `${theme.accent}22`,
                  color: theme.secondary,
                }}
              >
                <Send className="h-3 w-3" />
                <span>EMIT SSE PACKET</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setStreamPaused((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: streamPaused ? theme.accent : theme.muted,
                }}
              >
                {streamPaused ? (
                  <>
                    <Play className="h-3 w-3" />
                    <span>RESUME</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>HOLD</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetBus}
                className="inline-flex items-center gap-1 rounded border px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: theme.muted,
                }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>RESET</span>
              </button>
            </div>
          </div>

          {/* Multi-Pane Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Pane: Live Agent Roster */}
            <div
              className="border-b p-4 lg:col-span-4 lg:border-b-0 lg:border-r"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
                <span style={{ color: theme.accent }}>LIVE AGENT ROSTER (4)</span>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setSelectedAgent("ALL");
                  }}
                  className="rounded border px-2 py-0.5 text-[9px] cursor-pointer"
                  style={{
                    borderColor:
                      selectedAgent === "ALL" ? theme.accent : theme.border,
                    color: selectedAgent === "ALL" ? theme.accent : theme.muted,
                  }}
                >
                  ALL NODES
                </button>
              </div>

              <div className="space-y-2.5">
                {AGENT_ROSTER.map((agent) => {
                  const isSelected = selectedAgent === agent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playClickHarmonic();
                        setSelectedAgent((prev) =>
                          prev === agent.id ? "ALL" : agent.id
                        );
                      }}
                      className="w-full rounded-xl border p-3 text-left transition-all cursor-pointer"
                      style={{
                        borderColor: isSelected ? theme.accent : theme.border,
                        backgroundColor: isSelected
                          ? `${theme.accent}18`
                          : theme.bg,
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span
                          className="font-bold"
                          style={{ color: theme.secondary }}
                        >
                          {agent.id}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px]"
                          style={{
                            backgroundColor: `${theme.accent}20`,
                            color: theme.accent,
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: theme.accent }}
                          />
                          {agent.status}
                        </span>
                      </div>
                      <div
                        className="mt-1 text-xs font-medium"
                        style={{ color: theme.text }}
                      >
                        {agent.role}
                      </div>
                      <div
                        className="mt-1 font-mono text-[10px]"
                        style={{ color: theme.muted }}
                      >
                        {`${agent.runtime} · ${agent.latencyMs}ms`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeAgentObj && (
                <div
                  className="mt-4 rounded-xl border p-3 font-mono text-[11px]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.bg,
                  }}
                >
                  <div
                    className="text-[10px] tracking-[0.14em]"
                    style={{ color: theme.accent }}
                  >
                    {`INSPECTOR :: ${activeAgentObj.id}`}
                  </div>
                  <div className="mt-1" style={{ color: theme.secondary }}>
                    {activeAgentObj.currentFocus}
                  </div>
                  <div className="mt-1 text-[10px]" style={{ color: theme.muted }}>
                    {`TIER: ${activeAgentObj.quotaTier}`}
                  </div>
                </div>
              )}
            </div>

            {/* Right Pane: Channels (#handoffs, #tasks, #memory) + Stream */}
            <div className="flex flex-col p-4 sm:p-5 lg:col-span-8">
              {/* Channel Tabs */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                style={{ borderColor: theme.border }}
              >
                <div className="flex flex-wrap gap-2">
                  {(["#handoffs", "#tasks", "#memory"] as ChannelId[]).map(
                    (ch) => {
                      const active = activeChannel === ch;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => {
                            audioEngine.playClickHarmonic();
                            setActiveChannel(ch);
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer"
                          style={{
                            borderColor: active ? theme.accent : theme.border,
                            backgroundColor: active
                              ? theme.accent
                              : theme.surfaceAlt,
                            color: active ? theme.bg : theme.text,
                            fontWeight: active ? 700 : 500,
                          }}
                        >
                          <span>{ch}</span>
                          <span
                            className="rounded px-1.5 py-0.2 text-[10px]"
                            style={{
                              backgroundColor: active
                                ? `${theme.bg}30`
                                : `${theme.accent}20`,
                              color: active ? theme.bg : theme.accent,
                            }}
                          >
                            {channelCounts[ch]}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>

                <div
                  className="font-mono text-[10px]"
                  style={{ color: theme.muted }}
                >
                  {selectedAgent === "ALL"
                    ? "FILTER: ALL AGENTS"
                    : `FILTER: ${selectedAgent}`}
                </div>
              </div>

              {/* SSE Log Feed */}
              <div className="mt-4 flex-1 space-y-2.5 font-mono text-xs">
                {visiblePackets.length === 0 ? (
                  <div
                    className="rounded-xl border border-dashed p-6 text-center text-xs"
                    style={{ borderColor: theme.border, color: theme.muted }}
                  >
                    {`No packets for ${selectedAgent} on ${activeChannel}. Click "EMIT SSE PACKET" or reset filter.`}
                  </div>
                ) : (
                  visiblePackets.map((pkt) => (
                    <div
                      key={pkt.id}
                      className="rounded-xl border p-3.5 transition-colors"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span style={{ color: theme.muted }}>
                            {pkt.timestamp}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.5 font-bold"
                            style={{
                              backgroundColor: `${theme.accent}22`,
                              color: theme.accent,
                            }}
                          >
                            {pkt.kind}
                          </span>
                          <span style={{ color: theme.secondary }}>
                            {`${pkt.from} -> ${pkt.to}`}
                          </span>
                        </div>
                        <span style={{ color: theme.muted }}>{pkt.channel}</span>
                      </div>
                      <p
                        className="mt-2 text-xs leading-relaxed"
                        style={{ color: theme.text }}
                      >
                        <span className="mr-2" style={{ color: theme.accent }}>
                          {"SSE >"}
                        </span>
                        {pkt.payload}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Bus Status Strip */}
              <div
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-[10px]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.muted,
                }}
              >
                <span className="flex items-center gap-1.5">
                  <Database className="h-3 w-3" style={{ color: theme.accent }} />
                  <span>STORE: intertalk.db (SQLite WAL)</span>
                </span>
                <span>
                  {streamPaused
                    ? "STREAM: PAUSED BY OPERATOR"
                    : "STREAM: EVENT-STREAM READY (:8001)"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 3. MISSION CONTROL SCREENSHOT & EXECUTION FLOW                     */}
        {/* ================================================================== */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 font-mono text-[10px] tracking-[0.16em]"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span style={{ color: theme.text }}>
                {`VIEWPORT :: MISSION CONTROL (${project.telemetryProof.systemArchitecture})`}
              </span>
            </div>
            <span style={{ color: theme.secondary }}>
              {project.telemetryProof.measuredImpact}
            </span>
          </div>

          <div className="p-4 sm:p-6">
            {project.image && (
              <div
                className="overflow-hidden rounded-xl border"
                style={{ borderColor: theme.border, backgroundColor: theme.bg }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={`${project.title} Mission Control dashboard screenshot`}
                  className="h-auto w-full object-cover"
                  style={{ objectPosition: project.imagePosition ?? "top center" }}
                />
              </div>
            )}

            {/* 4-Stage Pipeline Strip */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {project.archFlow.map((step, index) => (
                <div
                  key={step}
                  className="rounded-xl border p-3.5 font-mono"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="text-[10px] tracking-[0.18em]"
                    style={{ color: theme.accent }}
                  >
                    {`STAGE 0${index + 1}`}
                  </div>
                  <div
                    className="mt-1 text-xs font-bold"
                    style={{ color: theme.text }}
                  >
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 4. WHY LOCAL-FIRST / PROBLEM SOLVED / ARCHITECTURE PANELS          */}
        {/* ================================================================== */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Panel 1: Why Local-First */}
          <div
            className="flex flex-col justify-between rounded-2xl border p-6"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]"
                style={{ color: theme.accent }}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>{"01 // WHY LOCAL-FIRST"}</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold uppercase">
                Built Before Mainstream Agent Tooling
              </h2>
              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: theme.muted }}
              >
                Started as my first AI orchestration system to make local models
                genuinely practical for everyday personal and engineering work.
                Keeping memory, locks, and inference local removes cloud lock-in
                and preserves full context across sessions.
              </p>
            </div>
            <div
              className="mt-5 rounded-lg border px-3 py-2 font-mono text-[11px]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
                color: theme.secondary,
              }}
            >
              {project.telemetryProof.roleOwnership}
            </div>
          </div>

          {/* Panel 2: Problem Solved */}
          <div
            className="flex flex-col justify-between rounded-2xl border p-6"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]"
                style={{ color: theme.accent }}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>{"02 // PROBLEM SOLVED"}</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold uppercase">
                Shared Memory &amp; Quota Handoffs
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed">
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[10px] uppercase tracking-[0.14em]"
                    style={{ color: theme.accent }}
                  >
                    BOTTLENECK
                  </div>
                  <p className="mt-1" style={{ color: theme.muted }}>
                    {project.atAGlance?.problem ??
                      "Cloud AI tools were siloed, expensive, and lacked persistent cross-agent memory."}
                  </p>
                </div>
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[10px] uppercase tracking-[0.14em]"
                    style={{ color: theme.secondary }}
                  >
                    RESOLUTION
                  </div>
                  <p className="mt-1" style={{ color: theme.text }}>
                    {project.atAGlance?.outcome ??
                      "4+ autonomous agents sharing context, handoffs, and live Mission Control telemetry."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Panel 3: Architecture */}
          <div
            className="flex flex-col justify-between rounded-2xl border p-6"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]"
                style={{ color: theme.accent }}
              >
                <Server className="h-3.5 w-3.5" />
                <span>{"03 // ARCHITECTURE"}</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold uppercase">
                Control Plane Stack
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed">
                {project.architecture.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5"
                    style={{ color: theme.muted }}
                  >
                    <HardDrive
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded border px-2 py-1 font-mono text-[10px]"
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
        </section>

        {/* ================================================================== */}
        {/* FOOTER COMMAND DOCK                                                */}
        {/* ================================================================== */}
        <footer
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-4 font-mono text-xs"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surfaceAlt,
          }}
        >
          <div className="flex items-center gap-2" style={{ color: theme.muted }}>
            <Layers className="h-4 w-4" style={{ color: theme.accent }} />
            <span>{`${project.title} · ${theme.motifLabel}`}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl &&
              (project.liveUrl.startsWith("/") ? (
                <Link
                  href={project.liveUrl}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-[11px] font-bold tracking-[0.12em] transition-colors hover:bg-amber-500/10"
                  style={{
                    borderColor: theme.accent,
                    color: theme.secondary,
                  }}
                >
                  <span>INTERACTIVE SHOWCASE</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-[11px] font-bold tracking-[0.12em] transition-colors hover:bg-amber-500/10"
                  style={{
                    borderColor: theme.accent,
                    color: theme.secondary,
                  }}
                >
                  <span>INTERACTIVE SHOWCASE</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[11px] font-bold tracking-[0.12em]"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.bg,
                }}
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                <span>VIEW REPOSITORY</span>
              </a>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
