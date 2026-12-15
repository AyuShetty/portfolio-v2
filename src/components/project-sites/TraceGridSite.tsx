"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Crosshair,
  ExternalLink,
  FileWarning,
  Fingerprint,
  FolderGit2,
  Globe,
  KeyRound,
  Layers,
  Network,
  Radar,
  ScanSearch,
  Server,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

export interface TraceGridSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type EntityNodeId = "domain" | "wallet" | "ip-node" | "breach-hash";

interface EntityNodeSpec {
  id: EntityNodeId;
  category: "Domain" | "Wallet" | "IP Node" | "Breach Hash";
  shortLabel: string;
  indicator: string;
  confidenceBase: number;
  confidenceEnriched: number;
  x: number;
  y: number;
  summary: string;
  lastSeen: string;
  linkedInfrastructure: {
    target: string;
    relation: string;
    detail: string;
  }[];
  signals: string[];
}

const ENTITY_NODES: EntityNodeSpec[] = [
  {
    id: "domain",
    category: "Domain",
    shortLabel: "DOMAIN",
    indicator: "auth-ledger-verify[.]cfd",
    confidenceBase: 91,
    confidenceEnriched: 97,
    x: 135,
    y: 95,
    summary:
      "Lookalike phishing kit domain mimicking wallet signature prompts; registered 19 hours prior to lure wave.",
    lastSeen: "2026-12-15 16:42 UTC",
    linkedInfrastructure: [
      {
        target: "IP Node (185.220.101.47)",
        relation: "DNS A-RECORD",
        detail: "Resolves to bulletproof VPS hosting 6 sibling drainer domains.",
      },
      {
        target: "Wallet (0x8c4F...39A1)",
        relation: "DRAINER SINK",
        detail: "Frontend ABI payload routes ERC-20 Permit signatures to this sink.",
      },
      {
        target: "Breach Hash (sha256:9d3e...b81c)",
        relation: "WHOIS ADMIN",
        detail: "Registrar recovery handle matched leaked operator credential dump.",
      },
    ],
    signals: [
      "TLS cert issued via automated ACME 14m before campaign launch",
      "Identical JS obfuscation fingerprint across 4 flagged phishing kits",
      "Registrar WHOIS privacy proxy shared with archived scam cluster",
    ],
  },
  {
    id: "ip-node",
    category: "IP Node",
    shortLabel: "IP NODE",
    indicator: "185.220.101.47",
    confidenceBase: 86,
    confidenceEnriched: 94,
    x: 445,
    y: 88,
    summary:
      "Reverse-proxy relay server terminating TLS for multiple credential-harvesting and drainer storefronts.",
    lastSeen: "2026-12-15 16:38 UTC",
    linkedInfrastructure: [
      {
        target: "Domain (auth-ledger-verify[.]cfd)",
        relation: "TLS HOSTING",
        detail: "Serves landing kit assets on port 443 with custom header stamp.",
      },
      {
        target: "Breach Hash (sha256:9d3e...b81c)",
        relation: "SSH FINGERPRINT",
        detail: "Admin session key reused by operator tied to historical paste.",
      },
      {
        target: "Wallet (0x8c4F...39A1)",
        relation: "RPC RELAY",
        detail: "Broadcasts signed transactions via private MEV RPC endpoint.",
      },
    ],
    signals: [
      "ASN 49870 / Baltic colocation subnet with elevated abuse score",
      "Open port 8443 exposes telemetry panel title matched in Shodan",
      "Passive DNS shows 6 rotated .cfd / .top domains in 72 hours",
    ],
  },
  {
    id: "wallet",
    category: "Wallet",
    shortLabel: "WALLET",
    indicator: "0x8c4F...39A1",
    confidenceBase: 93,
    confidenceEnriched: 98,
    x: 155,
    y: 235,
    summary:
      "Primary EVM sweep address consolidating stolen approvals before splitting funds across cross-chain bridges.",
    lastSeen: "2026-12-15 16:40 UTC",
    linkedInfrastructure: [
      {
        target: "Domain (auth-ledger-verify[.]cfd)",
        relation: "CONTRACT TARGET",
        detail: "Hardcoded spender address inside malicious Permit2 payload.",
      },
      {
        target: "IP Node (185.220.101.47)",
        relation: "GAS FUNDING",
        detail: "Initial ETH gas funded within 4m of VPS deployment activity.",
      },
      {
        target: "Breach Hash (sha256:9d3e...b81c)",
        relation: "ALIAS LINK",
        detail: "ENS reverse-lookup test correlated to operator testnet faucet handle.",
      },
    ],
    signals: [
      "18 victim sweep transfers consolidated within 6 hours",
      "Automated swap router splits proceeds into USDC + bridge hop",
      "Gas origin traced 2 hops back to known high-risk mixer exit",
    ],
  },
  {
    id: "breach-hash",
    category: "Breach Hash",
    shortLabel: "BREACH HASH",
    indicator: "sha256:9d3e...b81c",
    confidenceBase: 82,
    confidenceEnriched: 90,
    x: 455,
    y: 235,
    summary:
      "Hashed credential artifact linking an archived stealer-log alias to the operator infrastructure setup.",
    lastSeen: "2026-12-15 16:19 UTC",
    linkedInfrastructure: [
      {
        target: "IP Node (185.220.101.47)",
        relation: "SSH KEY REUSE",
        detail: "Key comment string matches handle from 2024 forum breach corpus.",
      },
      {
        target: "Domain (auth-ledger-verify[.]cfd)",
        relation: "RECOVERY HASH",
        detail: "SHA-256 email digest overlaps registrar billing contact.",
      },
      {
        target: "Wallet (0x8c4F...39A1)",
        relation: "FAUCET HANDLE",
        detail: "Same handle claimed Sepolia gas for early drainer contract tests.",
      },
    ],
    signals: [
      "Non-reversible SHA-256 digest matched against local intel index",
      "Correlated timestamp burst with Telegram channel drop-bot activity",
      "Zero PII stored raw; hashed indicator verified across 3 pivots",
    ],
  },
];

interface EntityEdge {
  from: EntityNodeId;
  to: EntityNodeId;
  label: string;
  deepOnly?: boolean;
}

const ENTITY_EDGES: EntityEdge[] = [
  { from: "domain", to: "ip-node", label: "DNS A-RECORD" },
  { from: "domain", to: "wallet", label: "DRAINER SINK" },
  { from: "ip-node", to: "breach-hash", label: "SSH FINGERPRINT" },
  { from: "wallet", to: "breach-hash", label: "ALIAS PIVOT" },
  { from: "domain", to: "breach-hash", label: "WHOIS HASH", deepOnly: true },
  { from: "ip-node", to: "wallet", label: "RPC RELAY", deepOnly: true },
];

export function TraceGridSite({ project, theme }: TraceGridSiteProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<EntityNodeId>("domain");
  const [deepEnrichment, setDeepEnrichment] = useState(false);

  const selectedNode =
    ENTITY_NODES.find((node) => node.id === selectedNodeId) ?? ENTITY_NODES[0];
  const confidenceScore = deepEnrichment
    ? selectedNode.confidenceEnriched
    : selectedNode.confidenceBase;

  const handleSelectNode = (id: EntityNodeId) => {
    audioEngine.playClickHarmonic();
    setSelectedNodeId(id);
  };

  const handleToggleEnrichment = () => {
    audioEngine.playClickHarmonic();
    setDeepEnrichment((prev) => !prev);
  };

  const nodeIcons: Record<EntityNodeId, typeof Globe> = {
    domain: Globe,
    wallet: Wallet,
    "ip-node": Server,
    "breach-hash": KeyRound,
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Infrared Telemetry Dot-Matrix Backdrop */}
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

      {/* Classified Dossier Sticky Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: theme.border,
          backgroundColor: `${theme.bg}EC`,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 md:px-10">
          <div className="flex items-center gap-2.5">
            <Link
              href="/#act-03"
              onClick={() => audioEngine.playClickHarmonic()}
              data-cursor="BACK"
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:text-white"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>PORTFOLIO</span>
            </Link>
            <Link
              href="/projects"
              onClick={() => audioEngine.playClickHarmonic()}
              data-cursor="OPEN"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:text-white"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <Layers className="h-3 w-3" style={{ color: theme.accent }} />
              <span>ALL ARTIFACTS</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.18em]">
            <span
              className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-bold"
              style={{
                borderColor: theme.accent,
                backgroundColor: `${theme.accent}1E`,
                color: theme.secondary,
              }}
            >
              <span
                className="h-2 w-2 animate-pulse rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              WORK IN PROGRESS
            </span>
            <span className="hidden md:inline text-zinc-400">
              {`TLP:AMBER // ${theme.motifLabel}`}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-12 px-5 py-10 md:px-10 md:py-14">
        {/* 1. Classified Dossier Header */}
        <section
          className="relative overflow-hidden rounded-3xl border p-6 sm:p-10"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            boxShadow: `0 24px 90px -30px ${theme.accent}2B`,
          }}
        >
          {/* Corner Targeting Markers */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.2em]">
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-bold"
                style={{
                  borderColor: theme.accent,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.accent,
                }}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                CLASSIFIED OSINT DOSSIER
              </span>
              <span
                className="rounded border px-2.5 py-1 text-zinc-300"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                {`${project.index} // ${project.year}`}
              </span>
              <span className="rounded border border-rose-400/45 bg-rose-500/15 px-2.5 py-1 font-bold text-rose-200">
                WORK IN PROGRESS
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-zinc-400">
              <Crosshair className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>CASE FILE: TG-2026-089</span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.04em] sm:text-6xl">
                {project.title}
              </h1>
              <p
                className="max-w-2xl font-serif text-xl italic leading-snug sm:text-2xl"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-zinc-300"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <div className="grid w-full grid-cols-3 gap-2">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border p-3 font-mono"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <div className="text-[9px] tracking-[0.16em] text-zinc-500">
                      {metric.label}
                    </div>
                    <div
                      className="mt-1 text-xs font-bold"
                      style={{ color: theme.secondary }}
                    >
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex w-full flex-wrap gap-2.5 lg:justify-end">
                {project.liveUrl &&
                  (project.liveUrl.startsWith("/") ? (
                    <Link
                      href={project.liveUrl}
                      onClick={() => audioEngine.playClickHarmonic()}
                      data-cursor="OPEN"
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#0B0509] transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>OPEN LIVE INTEL BOARD</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => audioEngine.playClickHarmonic()}
                      data-cursor="OPEN"
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#0B0509] transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>OPEN LIVE INTEL BOARD</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 font-mono text-[11px] tracking-[0.15em] text-zinc-200 transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <FolderGit2 className="h-4 w-4" />
                    <span>REPO</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Entity-Correlation Node Graph */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <Network className="h-3.5 w-3.5" />
                <span>{`ENTITY-CORRELATION BOARD // CLICK ANY NODE TO INSPECT`}</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                Threat Infrastructure Correlation Graph
              </h2>
            </div>

            <button
              type="button"
              data-cursor="SCAN"
              onClick={handleToggleEnrichment}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-all cursor-pointer"
              style={
                deepEnrichment
                  ? {
                      borderColor: theme.accent,
                      backgroundColor: theme.accent,
                      color: "#0B0509",
                    }
                  : {
                      borderColor: `${theme.accent}66`,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.secondary,
                    }
              }
            >
              <Radar className="h-3.5 w-3.5" />
              <span>
                {deepEnrichment
                  ? "DEEP PIVOT ENRICHMENT: ON"
                  : "RUN DEEP PIVOT CORRELATION"}
              </span>
            </button>
          </div>

          {/* Quick Node Selector Buttons for Accessibility & Mobile */}
          <div className="mt-5 flex flex-wrap gap-2">
            {ENTITY_NODES.map((node) => {
              const Icon = nodeIcons[node.id];
              const active = node.id === selectedNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  data-cursor="NODE"
                  onClick={() => handleSelectNode(node.id)}
                  className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-[10px] font-bold tracking-[0.14em] transition-all cursor-pointer"
                  style={
                    active
                      ? {
                          borderColor: theme.accent,
                          backgroundColor: `${theme.accent}24`,
                          color: theme.text,
                        }
                      : {
                          borderColor: theme.border,
                          backgroundColor: theme.surfaceAlt,
                          color: theme.muted,
                        }
                  }
                >
                  <Icon
                    className="h-3.5 w-3.5"
                    style={{ color: active ? theme.accent : theme.muted }}
                  />
                  <span>{node.category.toUpperCase()}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* SVG Interactive Node Graph */}
            <div
              className="flex flex-col justify-between rounded-2xl border p-4 lg:col-span-7"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-zinc-400">
                <span>TOPOLOGY VIEWPORT (DOMAIN / WALLET / IP NODE / BREACH HASH)</span>
                <span style={{ color: theme.secondary }}>
                  {deepEnrichment ? "6 EDGES RESOLVED" : "4 PRIMARY EDGES"}
                </span>
              </div>

              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 600 325"
                  className="w-full min-w-[460px] rounded-xl border"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.bg,
                  }}
                >
                  <defs>
                    <pattern
                      id="tracegridMatrix"
                      width="28"
                      height="28"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 28 0 L 0 0 0 28"
                        fill="none"
                        stroke="rgba(244, 63, 94, 0.08)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="600" height="325" fill="url(#tracegridMatrix)" />

                  {/* Edges */}
                  {ENTITY_EDGES.filter(
                    (edge) => !edge.deepOnly || deepEnrichment
                  ).map((edge) => {
                    const source = ENTITY_NODES.find((n) => n.id === edge.from);
                    const target = ENTITY_NODES.find((n) => n.id === edge.to);
                    if (!source || !target) return null;
                    const connected =
                      source.id === selectedNodeId ||
                      target.id === selectedNodeId;
                    const mx = (source.x + target.x) / 2;
                    const my = (source.y + target.y) / 2;

                    return (
                      <g key={`${edge.from}-${edge.to}`}>
                        <line
                          x1={source.x}
                          y1={source.y}
                          x2={target.x}
                          y2={target.y}
                          stroke={
                            connected
                              ? theme.accent
                              : "rgba(253, 164, 175, 0.22)"
                          }
                          strokeWidth={connected ? 2.2 : 1.2}
                          strokeDasharray={edge.deepOnly ? "5 4" : undefined}
                        />
                        <rect
                          x={mx - 48}
                          y={my - 9}
                          width="96"
                          height="18"
                          rx="4"
                          fill={theme.surface}
                          stroke={
                            connected
                              ? theme.accent
                              : "rgba(244, 63, 94, 0.25)"
                          }
                        />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fill={connected ? theme.secondary : "#94A3B8"}
                          fontSize="8"
                          fontFamily="monospace"
                        >
                          {edge.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {ENTITY_NODES.map((node) => {
                    const active = node.id === selectedNodeId;
                    const score = deepEnrichment
                      ? node.confidenceEnriched
                      : node.confidenceBase;
                    return (
                      <g
                        key={node.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectNode(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleSelectNode(node.id);
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        {active && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r="42"
                            fill="none"
                            stroke={theme.accent}
                            strokeOpacity="0.45"
                            strokeDasharray="4 4"
                          />
                        )}
                        <rect
                          x={node.x - 66}
                          y={node.y - 26}
                          width="132"
                          height="52"
                          rx="10"
                          fill={active ? "#260D17" : theme.surface}
                          stroke={active ? theme.accent : "rgba(244, 63, 94, 0.35)"}
                          strokeWidth={active ? 2 : 1.2}
                        />
                        <text
                          x={node.x}
                          y={node.y - 6}
                          textAnchor="middle"
                          fill={active ? theme.accent : theme.secondary}
                          fontSize="9"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {`${node.shortLabel} · ${score}%`}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 12}
                          textAnchor="middle"
                          fill="#FFF1F2"
                          fontSize="9.5"
                          fontFamily="monospace"
                        >
                          {node.indicator}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-zinc-400">
                <span>LOCAL-FIRST GRAPH CACHE // NO EXTERNAL LEAKAGE</span>
                <span style={{ color: theme.accent }}>
                  {`ACTIVE ENTITY: ${selectedNode.category.toUpperCase()}`}
                </span>
              </div>
            </div>

            {/* Linked Infrastructure & Confidence Score Inspector */}
            <div
              className="flex flex-col justify-between rounded-2xl border p-5 lg:col-span-5"
              style={{
                borderColor: `${theme.accent}55`,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
                  <span style={{ color: theme.accent }}>
                    {`INSPECTOR // ${selectedNode.category.toUpperCase()}`}
                  </span>
                  <span className="text-zinc-400">{selectedNode.lastSeen}</span>
                </div>

                <div>
                  <div className="font-mono text-base font-bold text-white break-all">
                    {selectedNode.indicator}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    {selectedNode.summary}
                  </p>
                </div>

                {/* Confidence Score Panel */}
                <div
                  className="rounded-xl border p-4 font-mono"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.bg,
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em]">
                    <span className="text-zinc-400">CORRELATION CONFIDENCE</span>
                    <span className="text-lg font-extrabold" style={{ color: theme.accent }}>
                      {`${confidenceScore}%`}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${confidenceScore}%`,
                        backgroundColor: theme.accent,
                      }}
                    />
                  </div>
                </div>

                {/* Linked Infrastructure List */}
                <div className="space-y-2">
                  <div className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
                    LINKED INFRASTRUCTURE
                  </div>
                  {selectedNode.linkedInfrastructure.map((item) => (
                    <div
                      key={item.target}
                      className="rounded-xl border p-3"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.surface,
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
                        <span className="font-bold text-white">{item.target}</span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                          style={{
                            backgroundColor: `${theme.accent}22`,
                            color: theme.secondary,
                          }}
                        >
                          {item.relation}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t pt-3" style={{ borderColor: theme.border }}>
                <div className="mb-2 font-mono text-[10px] tracking-[0.16em] text-zinc-400">
                  VERIFIED COLLECTOR SIGNALS
                </div>
                <ul className="space-y-1.5">
                  {selectedNode.signals.map((signal) => (
                    <li
                      key={signal}
                      className="flex items-start gap-2 text-[11px] leading-snug text-zinc-300"
                    >
                      <ScanSearch
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: theme.accent }}
                      />
                      <span>{signal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Narrative Story: Learning OSINT & Fighting Cybercrime */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div
            className="rounded-3xl border p-6 sm:p-8 lg:col-span-7"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              <Fingerprint className="h-3.5 w-3.5" />
              <span>{`FIELD LOG // ORIGIN STORY`}</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
              Learning OSINT &amp; Fighting Cybercrime
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              {project.description}
            </p>
            {project.storyNote && (
              <div
                className="mt-5 rounded-2xl border p-4 font-mono text-xs leading-relaxed text-zinc-300"
                style={{
                  borderColor: `${theme.accent}45`,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                {project.storyNote}
              </div>
            )}
          </div>

          {project.atAGlance && (
            <div className="flex flex-col gap-3 lg:col-span-5">
              {[
                { label: "01 // THREAT VECTOR", text: project.atAGlance.problem },
                { label: "02 // WORKBENCH ENGINE", text: project.atAGlance.solution },
                { label: "03 // CASE OUTPUT", text: project.atAGlance.outcome },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex-1 rounded-2xl border p-5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                  }}
                >
                  <div
                    className="font-mono text-[10px] font-bold tracking-[0.18em]"
                    style={{ color: theme.accent }}
                  >
                    {item.label}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Classified Evidence Monitor Screenshot */}
        {project.image && (
          <section
            className="overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-zinc-400"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span className="text-zinc-200">
                  {`EVIDENCE CAPTURE // ${project.image}`}
                </span>
              </div>
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1.5 rounded border px-3 py-1 font-bold transition-opacity hover:opacity-85"
                  style={{
                    borderColor: `${theme.accent}66`,
                    color: theme.secondary,
                  }}
                >
                  <span>LAUNCH CASE BOARD</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060205]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} classified OSINT investigation board preview`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        {/* 5. Evidence Pipeline & Live Showcase Link */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <FileWarning className="h-3.5 w-3.5" />
                <span>{`EVIDENCE PIPELINE // COLLECTORS TO DOSSIER`}</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight">
                Chain-of-Custody Investigation Architecture
              </h2>
            </div>

            <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
              {project.telemetryProof.systemArchitecture}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            {project.archFlow.map((stage, idx) => (
              <div
                key={stage}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
                    <span style={{ color: theme.accent }}>{`STAGE 0${idx + 1}`}</span>
                    {idx < project.archFlow.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-zinc-600 md:block" />
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold uppercase text-white">
                    {stage}
                  </h3>
                  {project.architecture[idx] && (
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {project.architecture[idx]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5"
            style={{
              borderColor: `${theme.accent}44`,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-[0.18em]" style={{ color: theme.accent }}>
                {project.telemetryProof.roleOwnership}
              </div>
              <div className="text-sm font-semibold text-zinc-200">
                {project.telemetryProof.measuredImpact}
              </div>
            </div>

            {project.liveUrl &&
              (project.liveUrl.startsWith("/") ? (
                <Link
                  href={project.liveUrl}
                  onClick={() => audioEngine.playClickHarmonic()}
                  data-cursor="LAUNCH"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#0B0509] transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: theme.accent }}
                >
                  <span>ENTER TRACEGRID LIVE SHOWCASE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => audioEngine.playClickHarmonic()}
                  data-cursor="LAUNCH"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#0B0509] transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: theme.accent }}
                >
                  <span>ENTER TRACEGRID LIVE SHOWCASE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}
