"use client";

import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  GitPullRequest,
  Layers,
  Newspaper,
  Smartphone,
  Sparkles,
  Wifi,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface AvarchTenureSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type ChapterId = "eipsinsight" | "ethed" | "etherworld";
type GovernanceCategory = "ALL" | "CORE" | "ERC" | "INTERFACE";
type IosTab = "feed" | "briefs" | "saved";

interface ChapterSpec {
  id: ChapterId;
  num: string;
  label: string;
  shortTitle: string;
  period: string;
  badge: string;
  headline: string;
  summary: string;
  stack: string[];
  deliverables: string[];
}

const CHAPTERS: ChapterSpec[] = [
  {
    id: "eipsinsight",
    num: "01",
    label: "01 EIPsInsight v2 & v4",
    shortTitle: "EIPsInsight v2 & v4",
    period: "YEAR 01–03",
    badge: "ETH ESP GRANT BACKED",
    headline: "Ethereum Governance Telemetry at Protocol Scale",
    summary:
      "Architected high-density Next.js and TypeScript analytics dashboards converting raw ethereum/EIPs repository activity into live proposal lifecycle states, PR editorial velocity charts, and author contribution intelligence.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "REST Sync", "Recharts"],
    deliverables: [
      "EIP v2.0 & v4 unified status transition tracker across Core, ERC, Networking, and Interface tracks.",
      "Automated GitHub webhook & commit ingestion pipelines normalizing PR editorial review bottlenecks.",
      "High-contrast data views used daily by Ethereum client teams, editors, and protocol researchers.",
    ],
  },
  {
    id: "ethed",
    num: "02",
    label: "02 EIPsInsight Academy / Eth.Ed",
    shortTitle: "EIPsInsight Academy / Eth.Ed",
    period: "YEAR 02",
    badge: "PROTOCOL EDUCATION",
    headline: "Structured Learning Flows for Future EIP Authors",
    summary:
      "Built interactive Ethereum protocol education modules and guided curriculum journeys under Avarch LLC to lower the barrier for developers authoring their first EIP or ERC.",
    stack: ["Next.js", "React", "ENS Workflows", "Curriculum Engine"],
    deliverables: [
      "Step-by-step interactive walkthroughs covering EIP-1 rules, statuses, and peer-review gates.",
      "ENS-linked contributor credential verification and milestone tracking.",
      "Unified design language bridging EIPsInsight analytics with hands-on contributor onboarding.",
    ],
  },
  {
    id: "etherworld",
    num: "03",
    label: "03 EtherWorld iOS App",
    shortTitle: "EtherWorld iOS App",
    period: "YEAR 02–03",
    badge: "NATIVE SWIFT CLIENT",
    headline: "Ethereum Ecosystem Journalism in Your Pocket",
    summary:
      "Engineered the native Swift iOS application for EtherWorld, delivering protocol upgrade briefings, AllCoreDevs recaps, and curated ecosystem dispatches in a fast mobile reading experience.",
    stack: ["Swift", "SwiftUI / UIKit", "REST Feeds", "iOS"],
    deliverables: [
      "Native iOS feed parser consuming live EtherWorld CMS & REST endpoints with offline-friendly caching.",
      "Dedicated EIP briefing cards and saved reading queue tailored for developers on the move.",
      "End-to-end App Store engineering lifecycle shipped alongside Avarch web tooling.",
    ],
  },
];

const GOVERNANCE_DATA: Record<
  GovernanceCategory,
  {
    total: number;
    prVelocity: string;
    activeEditors: number;
    bars: { status: string; count: number; pct: number }[];
    recentEips: { code: string; title: string; stage: string; delta: string }[];
  }
> = {
  ALL: {
    total: 842,
    prVelocity: "48 PRs / WK",
    activeEditors: 14,
    bars: [
      { status: "Final", count: 312, pct: 37 },
      { status: "Draft", count: 248, pct: 29 },
      { status: "Stagnant", count: 164, pct: 19 },
      { status: "Review", count: 74, pct: 9 },
      { status: "Last Call", count: 44, pct: 6 },
    ],
    recentEips: [
      { code: "EIP-7702", title: "Set EOA account code", stage: "Review", delta: "+4 commits" },
      { code: "EIP-7251", title: "Increase MAX_EFFECTIVE_BALANCE", stage: "Last Call", delta: "Merged" },
      { code: "ERC-7683", title: "Cross Chain Intents", stage: "Draft", delta: "2 PRs open" },
      { code: "EIP-4844", title: "Shard Blob Transactions", stage: "Final", delta: "Mainnet" },
    ],
  },
  CORE: {
    total: 296,
    prVelocity: "22 PRs / WK",
    activeEditors: 8,
    bars: [
      { status: "Final", count: 138, pct: 47 },
      { status: "Draft", count: 78, pct: 26 },
      { status: "Review", count: 42, pct: 14 },
      { status: "Last Call", count: 24, pct: 8 },
      { status: "Stagnant", count: 14, pct: 5 },
    ],
    recentEips: [
      { code: "EIP-7702", title: "Set EOA account code", stage: "Review", delta: "Pectra" },
      { code: "EIP-7251", title: "Increase MAX_EFFECTIVE_BALANCE", stage: "Last Call", delta: "Pectra" },
      { code: "EIP-7594", title: "PeerDAS Data Availability", stage: "Review", delta: "Active" },
      { code: "EIP-4844", title: "Shard Blob Transactions", stage: "Final", delta: "Dencun" },
    ],
  },
  ERC: {
    total: 418,
    prVelocity: "19 PRs / WK",
    activeEditors: 5,
    bars: [
      { status: "Draft", count: 148, pct: 35 },
      { status: "Final", count: 126, pct: 30 },
      { status: "Stagnant", count: 96, pct: 23 },
      { status: "Review", count: 32, pct: 8 },
      { status: "Last Call", count: 16, pct: 4 },
    ],
    recentEips: [
      { code: "ERC-7683", title: "Cross Chain Intents Standard", stage: "Draft", delta: "Updated" },
      { code: "ERC-7579", title: "Minimal Modular Smart Accounts", stage: "Final", delta: "Adopted" },
      { code: "ERC-6900", title: "Modular Smart Contract Accounts", stage: "Review", delta: "3 reviews" },
      { code: "ERC-4337", title: "Account Abstraction via Alt Mempool", stage: "Final", delta: "Live" },
    ],
  },
  INTERFACE: {
    total: 128,
    prVelocity: "7 PRs / WK",
    activeEditors: 4,
    bars: [
      { status: "Final", count: 48, pct: 38 },
      { status: "Stagnant", count: 54, pct: 42 },
      { status: "Draft", count: 22, pct: 17 },
      { status: "Last Call", count: 4, pct: 3 },
    ],
    recentEips: [
      { code: "EIP-6963", title: "Multi Injected Provider Discovery", stage: "Final", delta: "Wallets" },
      { code: "EIP-5792", title: "Wallet Call API", stage: "Last Call", delta: "SDK sync" },
      { code: "EIP-1193", title: "Ethereum Provider JavaScript API", stage: "Final", delta: "Standard" },
      { code: "EIP-712", title: "Typed Structured Data Hashing", stage: "Final", delta: "Standard" },
    ],
  },
};

const ETHED_MODULES = [
  {
    code: "MOD-01",
    title: "EIP-1 Anatomy & Lifecycle",
    duration: "18 MIN",
    status: "COMPLETED",
    detail: "Draft -> Review -> Last Call -> Final state machine & editor gates.",
  },
  {
    code: "MOD-02",
    title: "Core vs ERC Proposal Tracks",
    duration: "24 MIN",
    status: "COMPLETED",
    detail: "Understanding consensus fork inclusion vs application layer standards.",
  },
  {
    code: "MOD-03",
    title: "ENS Contributor Credential",
    duration: "12 MIN",
    status: "VERIFIED",
    detail: "Minting verifiable protocol literacy badges tied to GitHub & ENS.",
  },
];

const IOS_ARTICLES: Record<
  IosTab,
  { tag: string; title: string; readTime: string; snippet: string }[]
> = {
  feed: [
    {
      tag: "PECTRA UPGRADE",
      title: "AllCoreDevs Execution Recap: EIP-7702 & Account Delegation",
      readTime: "4 MIN READ",
      snippet: "Client teams align on revoking delegation edge cases ahead of devnet.",
    },
    {
      tag: "DATA AVAILABILITY",
      title: "Blob Fee Market Stabilization Post-Dencun",
      readTime: "6 MIN READ",
      snippet: "Rollup calldata migration patterns analyzed with EIPsInsight telemetry.",
    },
    {
      tag: "ECOSYSTEM",
      title: "ETH ESP Grant Spotlights Protocol Tooling Builders",
      readTime: "3 MIN READ",
      snippet: "Open-source governance indexing & contributor education initiatives.",
    },
  ],
  briefs: [
    {
      tag: "EIP-7251 BRIEF",
      title: "MaxEB Validator Consolidation Explained",
      readTime: "2 MIN BRIEF",
      snippet: "Raising effective balance cap from 32 ETH to 2048 ETH reduces P2P load.",
    },
    {
      tag: "ERC-7683 BRIEF",
      title: "Intent-Based Cross-Chain Settlement Spec",
      readTime: "3 MIN BRIEF",
      snippet: "Shared order structs for fillers across L2 rollups.",
    },
  ],
  saved: [
    {
      tag: "BOOKMARKED",
      title: "How EIP Editors Audit Backward Compatibility",
      readTime: "5 MIN READ",
      snippet: "Saved in local Swift CoreData reading queue.",
    },
  ],
};

export function AvarchTenureSite({ project, theme }: AvarchTenureSiteProps) {
  const [activeChapter, setActiveChapter] = useState<ChapterId>("eipsinsight");
  const [govCategory, setGovCategory] = useState<GovernanceCategory>("ALL");
  const [selectedEip, setSelectedEip] = useState<string>("EIP-7702");
  const [selectedModule, setSelectedModule] = useState<number>(0);
  const [iosTab, setIosTab] = useState<IosTab>("feed");
  const [selectedIosIdx, setSelectedIosIdx] = useState<number>(0);

  const chapter =
    CHAPTERS.find((item) => item.id === activeChapter) ?? CHAPTERS[0];
  const gov = GOVERNANCE_DATA[govCategory];
  const iosItems = IOS_ARTICLES[iosTab];
  const activeIosArticle = iosItems[selectedIosIdx] ?? iosItems[0];

  const handleChapterChange = (id: ChapterId) => {
    audioEngine.playClickHarmonic();
    setActiveChapter(id);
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
      {/* Subtle atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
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
        {/* 1. MAGAZINE COVER HEADER                                           */}
        {/* ------------------------------------------------------------------ */}
        <header
          className="border-b pb-10"
          style={{ borderColor: theme.border }}
        >
          {/* Dateline Masthead Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 font-mono text-[10px] tracking-[0.22em]"
            style={{ borderColor: theme.border, color: theme.secondary }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span>{`AVARCH CHRONICLE // VOL. 03`}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-zinc-400">
              <span>{`ISSUE ${project.year}`}</span>
              <span>ETH ESP BACKED</span>
              <span style={{ color: theme.accent }}>ETHEREUM VIOLET EDITION</span>
            </div>
          </div>

          {/* Magazine Cover Display */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[10px] tracking-[0.2em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.secondary,
                }}
              >
                <Sparkles className="h-3 w-3" style={{ color: theme.accent }} />
                <span>EDITORIAL MONOGRAPH</span>
              </div>

              <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.88] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                <span className="block" style={{ color: theme.text }}>
                  3 YEARS AT
                </span>
                <span
                  className="block"
                  style={{ color: theme.accent }}
                >
                  AVARCH LLC
                </span>
              </h2>

              <p
                className="max-w-2xl font-serif text-xl italic leading-snug sm:text-2xl"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>
            </div>

            {/* Cover Sidebox Metrics & Links */}
            <div className="space-y-4 lg:col-span-4">
              <div
                className="rounded-2xl border p-4"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div
                  className="font-mono text-[9px] tracking-[0.2em]"
                  style={{ color: theme.muted }}
                >
                  CHRONICLE TELEMETRY
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border p-2.5"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.surfaceAlt,
                      }}
                    >
                      <div
                        className="font-mono text-[8px] tracking-[0.16em]"
                        style={{ color: theme.muted }}
                      >
                        {metric.label}
                      </div>
                      <div
                        className="mt-1 font-mono text-[11px] font-bold"
                        style={{ color: theme.secondary }}
                      >
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#090614] transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>EIPSINSIGHT LIVE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surface,
                      color: theme.secondary,
                    }}
                  >
                    <FolderGit2 className="h-3.5 w-3.5" />
                    <span>ETHERWORLD REPO</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ------------------------------------------------------------------ */}
        {/* 2. INTERACTIVE 3-CHAPTER SWITCHER                                  */}
        {/* ------------------------------------------------------------------ */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div
                className="font-mono text-[10px] tracking-[0.22em]"
                style={{ color: theme.accent }}
              >
                {`TABLE OF CONTENTS // SELECT CHAPTER`}
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight">
                Three Shipped Products Across Web3 &amp; Mobile
              </h3>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Avarch Chapters">
              {CHAPTERS.map((item) => {
                const isActive = item.id === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-cursor="CHAPTER"
                    onClick={() => handleChapterChange(item.id)}
                    className="rounded-full border px-4 py-2 font-mono text-[11px] tracking-[0.12em] transition-all cursor-pointer"
                    style={{
                      borderColor: isActive ? theme.accent : theme.border,
                      backgroundColor: isActive ? theme.accent : theme.surface,
                      color: isActive ? "#090614" : theme.secondary,
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapter Stage */}
          <div
            className="grid grid-cols-1 gap-8 rounded-3xl border p-6 sm:p-8 lg:grid-cols-12"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            {/* Left Editorial Column */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.18em]">
                  <span
                    className="rounded-full border px-2.5 py-0.5 font-bold"
                    style={{
                      borderColor: theme.accent,
                      color: theme.accent,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    {`CHAPTER ${chapter.num}`}
                  </span>
                  <span style={{ color: theme.muted }}>{chapter.period}</span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[9px]"
                    style={{
                      backgroundColor: `${theme.accent}22`,
                      color: theme.secondary,
                    }}
                  >
                    {chapter.badge}
                  </span>
                </div>

                <h4
                  className="font-display text-2xl font-extrabold uppercase leading-tight sm:text-3xl"
                  style={{ color: theme.text }}
                >
                  {chapter.shortTitle}
                </h4>

                <p
                  className="font-serif text-lg italic leading-snug"
                  style={{ color: theme.secondary }}
                >
                  {chapter.headline}
                </p>

                <p
                  className="text-sm leading-relaxed"
                  style={{ color: theme.muted }}
                >
                  {chapter.summary}
                </p>

                <ul className="space-y-2.5 pt-2">
                  {chapter.deliverables.map((line) => (
                    <li key={line} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: theme.accent }}
                      />
                      <span style={{ color: theme.text }}>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {chapter.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border px-2.5 py-1 font-mono text-[10px]"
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

            {/* Right Interactive Artifact Stage */}
            <div className="lg:col-span-7">
              {activeChapter === "eipsinsight" && (
                <div
                  className="flex h-full flex-col justify-between rounded-2xl border p-5 sm:p-6"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: theme.border }}>
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]" style={{ color: theme.accent }}>
                        <Activity className="h-3.5 w-3.5" />
                        <span>LIVE GOVERNANCE STATS</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(["ALL", "CORE", "ERC", "INTERFACE"] as GovernanceCategory[]).map(
                          (cat) => {
                            const active = govCategory === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  audioEngine.playClickHarmonic();
                                  setGovCategory(cat);
                                  setSelectedEip(GOVERNANCE_DATA[cat].recentEips[0].code);
                                }}
                                className="rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] transition-colors cursor-pointer"
                                style={{
                                  borderColor: active ? theme.accent : theme.border,
                                  backgroundColor: active ? `${theme.accent}24` : theme.surface,
                                  color: active ? theme.text : theme.muted,
                                }}
                              >
                                {cat}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    {/* Top Governance KPI Row */}
                    <div className="mt-4 grid grid-cols-3 gap-3 font-mono">
                      <div
                        className="rounded-xl border p-3"
                        style={{ borderColor: theme.border, backgroundColor: theme.surface }}
                      >
                        <div className="text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                          INDEXED PROPOSALS
                        </div>
                        <div className="mt-1 text-xl font-bold" style={{ color: theme.text }}>
                          {gov.total}
                        </div>
                      </div>
                      <div
                        className="rounded-xl border p-3"
                        style={{ borderColor: theme.border, backgroundColor: theme.surface }}
                      >
                        <div className="text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                          EDITORIAL VELOCITY
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-sm font-bold sm:text-base" style={{ color: theme.accent }}>
                          <GitPullRequest className="h-3.5 w-3.5" />
                          <span>{gov.prVelocity}</span>
                        </div>
                      </div>
                      <div
                        className="rounded-xl border p-3"
                        style={{ borderColor: theme.border, backgroundColor: theme.surface }}
                      >
                        <div className="text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                          ACTIVE EDITORS
                        </div>
                        <div className="mt-1 text-xl font-bold" style={{ color: theme.secondary }}>
                          {gov.activeEditors}
                        </div>
                      </div>
                    </div>

                    {/* Lifecycle Distribution Bars */}
                    <div className="mt-5 space-y-2.5">
                      <div className="font-mono text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                        LIFECYCLE STATUS DISTRIBUTION
                      </div>
                      {gov.bars.map((bar) => (
                        <div key={bar.status} className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span style={{ color: theme.secondary }}>{bar.status}</span>
                            <span style={{ color: theme.muted }}>
                              {bar.count} ({bar.pct}%)
                            </span>
                          </div>
                          <div
                            className="h-2 w-full overflow-hidden rounded-full"
                            style={{ backgroundColor: theme.surface }}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${bar.pct}%`,
                                backgroundColor: theme.accent,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Recent EIP Ticker */}
                  <div className="mt-5 space-y-2 border-t pt-4" style={{ borderColor: theme.border }}>
                    <div className="font-mono text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                      TRACKED PROPOSALS
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {gov.recentEips.map((eip) => {
                        const isPicked = selectedEip === eip.code;
                        return (
                          <button
                            key={eip.code}
                            type="button"
                            onClick={() => {
                              audioEngine.playClickHarmonic();
                              setSelectedEip(eip.code);
                            }}
                            className="flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer"
                            style={{
                              borderColor: isPicked ? theme.accent : theme.border,
                              backgroundColor: isPicked ? `${theme.accent}18` : theme.surface,
                            }}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="font-mono text-[10px] font-bold" style={{ color: theme.accent }}>
                                {eip.code}
                              </div>
                              <div className="truncate text-[11px]" style={{ color: theme.text }}>
                                {eip.title}
                              </div>
                            </div>
                            <span
                              className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px]"
                              style={{
                                backgroundColor: theme.surfaceAlt,
                                color: theme.secondary,
                              }}
                            >
                              {eip.stage}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeChapter === "ethed" && (
                <div
                  className="flex h-full flex-col justify-between rounded-2xl border p-5 sm:p-6"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: theme.border }}>
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]" style={{ color: theme.accent }}>
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>ETH.ED ACADEMY CURRICULUM ENGINE</span>
                      </div>
                      <span className="font-mono text-[9px]" style={{ color: theme.secondary }}>
                        ENS CREDENTIALS READY
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {ETHED_MODULES.map((mod, idx) => {
                        const active = selectedModule === idx;
                        return (
                          <button
                            key={mod.code}
                            type="button"
                            onClick={() => {
                              audioEngine.playClickHarmonic();
                              setSelectedModule(idx);
                            }}
                            className="w-full rounded-xl border p-4 text-left transition-all cursor-pointer"
                            style={{
                              borderColor: active ? theme.accent : theme.border,
                              backgroundColor: active ? `${theme.accent}18` : theme.surface,
                            }}
                          >
                            <div className="flex items-center justify-between font-mono text-[10px]">
                              <span style={{ color: theme.accent }}>{mod.code}</span>
                              <span style={{ color: theme.secondary }}>{mod.duration}</span>
                            </div>
                            <div className="mt-1 font-display text-base font-bold" style={{ color: theme.text }}>
                              {mod.title}
                            </div>
                            <div className="mt-1 text-xs" style={{ color: theme.muted }}>
                              {mod.detail}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surface,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5" style={{ color: theme.accent }} />
                      <div>
                        <div className="font-mono text-[10px] font-bold tracking-[0.14em]" style={{ color: theme.text }}>
                          {`ACTIVE MODULE: ${ETHED_MODULES[selectedModule].title}`}
                        </div>
                        <div className="font-mono text-[10px]" style={{ color: theme.muted }}>
                          {`Badge Status: ${ETHED_MODULES[selectedModule].status} via Eth.Ed Flow`}
                        </div>
                      </div>
                    </div>
                    <span
                      className="rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#090614]"
                      style={{ backgroundColor: theme.accent }}
                    >
                      ONBOARDED
                    </span>
                  </div>
                </div>
              )}

              {activeChapter === "etherworld" && (
                <div
                  className="flex h-full flex-col items-center justify-center rounded-2xl border p-5 sm:p-6"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  {/* Mock iOS Device Frame */}
                  <div
                    className="w-full max-w-[330px] rounded-[2.6rem] border-2 p-3 shadow-2xl"
                    style={{
                      borderColor: theme.accent,
                      backgroundColor: "#06040D",
                    }}
                  >
                    {/* iPhone Inner Screen */}
                    <div
                      className="overflow-hidden rounded-[2rem] border p-4"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.bg,
                      }}
                    >
                      {/* iOS Status Bar + Dynamic Island */}
                      <div className="flex items-center justify-between font-mono text-[9px]" style={{ color: theme.secondary }}>
                        <span>9:41</span>
                        <div className="h-4 w-20 rounded-full bg-black border border-white/10" />
                        <Wifi className="h-3 w-3" />
                      </div>

                      {/* App Header */}
                      <div className="mt-4 flex items-center justify-between border-b pb-2.5" style={{ borderColor: theme.border }}>
                        <div>
                          <div className="font-display text-sm font-extrabold tracking-tight" style={{ color: theme.text }}>
                            EtherWorld
                          </div>
                          <div className="font-mono text-[8px] tracking-[0.16em]" style={{ color: theme.accent }}>
                            IOS SWIFT CLIENT
                          </div>
                        </div>
                        <Smartphone className="h-4 w-4" style={{ color: theme.secondary }} />
                      </div>

                      {/* iOS Tab Switcher */}
                      <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl p-1" style={{ backgroundColor: theme.surface }}>
                        {(
                          [
                            { id: "feed", label: "Feed" },
                            { id: "briefs", label: "EIP Briefs" },
                            { id: "saved", label: "Saved" },
                          ] as { id: IosTab; label: string }[]
                        ).map((tab) => {
                          const active = iosTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                audioEngine.playClickHarmonic();
                                setIosTab(tab.id);
                                setSelectedIosIdx(0);
                              }}
                              className="rounded-lg py-1.5 font-mono text-[9px] font-bold transition-colors cursor-pointer"
                              style={{
                                backgroundColor: active ? theme.accent : "transparent",
                                color: active ? "#090614" : theme.muted,
                              }}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* iOS Article Cards */}
                      <div className="mt-3 space-y-2">
                        {iosItems.map((article, idx) => {
                          const picked = idx === selectedIosIdx;
                          return (
                            <button
                              key={article.title}
                              type="button"
                              onClick={() => {
                                audioEngine.playClickHarmonic();
                                setSelectedIosIdx(idx);
                              }}
                              className="w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer"
                              style={{
                                borderColor: picked ? theme.accent : theme.border,
                                backgroundColor: picked ? `${theme.accent}1A` : theme.surface,
                              }}
                            >
                              <div className="flex items-center justify-between font-mono text-[8px]" style={{ color: theme.accent }}>
                                <span>{article.tag}</span>
                                <span style={{ color: theme.muted }}>{article.readTime}</span>
                              </div>
                              <div className="mt-1 text-[11px] font-semibold leading-snug" style={{ color: theme.text }}>
                                {article.title}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Active Reader Preview */}
                      <div
                        className="mt-3 rounded-xl border p-2.5"
                        style={{
                          borderColor: theme.border,
                          backgroundColor: theme.surfaceAlt,
                        }}
                      >
                        <div className="flex items-center gap-1.5 font-mono text-[8px]" style={{ color: theme.secondary }}>
                          <Newspaper className="h-3 w-3" />
                          <span>READER DIGEST</span>
                        </div>
                        <p className="mt-1 text-[10px] leading-relaxed" style={{ color: theme.muted }}>
                          {activeIosArticle.snippet}
                        </p>
                      </div>

                      {/* iOS Home Indicator */}
                      <div className="mt-4 flex justify-center">
                        <div className="h-1 w-24 rounded-full bg-white/25" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 3. BROWSER-FRAMED SCREENSHOT                                       */}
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
              className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 font-mono text-[10px] tracking-[0.14em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.muted,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span className="ml-2 truncate" style={{ color: theme.secondary }}>
                  {project.liveUrl ?? "https://eipsinsight.com"}
                </span>
              </div>
              <span style={{ color: theme.accent }}>PRODUCTION CAPTURE</span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} production interface`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 4. WHAT WAS BUILT / WHY IT MATTERED / HOW IT SCALED                */}
        {/* ------------------------------------------------------------------ */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em]" style={{ color: theme.accent }}>
            <Layers className="h-3.5 w-3.5" />
            <span>EDITORIAL RETROSPECTIVE</span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article
              className="rounded-2xl border p-6"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                01 · WHAT WAS BUILT
              </div>
              <h3 className="mt-2 font-display text-xl font-bold uppercase" style={{ color: theme.text }}>
                Full-Spectrum Protocol Suite
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
                {project.atAGlance?.solution ??
                  "Shipped EIPsInsight v2/v4 analytics, Eth.Ed contributor education modules, and the native Swift EtherWorld iOS application."}
              </p>
              <div className="mt-4 space-y-2 border-t pt-4 font-mono text-[11px]" style={{ borderColor: theme.border, color: theme.secondary }}>
                {project.archFlow.map((node, index) => (
                  <div key={node} className="flex items-center gap-2">
                    <span style={{ color: theme.accent }}>{`0${index + 1}`}</span>
                    <span>{node}</span>
                  </div>
                ))}
              </div>
            </article>

            <article
              className="rounded-2xl border p-6"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                02 · WHY IT MATTERED
              </div>
              <h3 className="mt-2 font-display text-xl font-bold uppercase" style={{ color: theme.text }}>
                Clarity Over Fragmented Repos
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
                {project.atAGlance?.problem ??
                  "Ethereum governance proposals, editor reviews, and educational paths were scattered across raw GitHub repositories."}
              </p>
              <div
                className="mt-4 rounded-xl border p-3.5 text-xs leading-relaxed"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                {project.description}
              </div>
            </article>

            <article
              className="rounded-2xl border p-6"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                03 · HOW IT SCALED
              </div>
              <h3 className="mt-2 font-display text-xl font-bold uppercase" style={{ color: theme.text }}>
                ETH ESP-Backed Production
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
                {project.atAGlance?.outcome ??
                  "Supported by the Ethereum Ecosystem Support Program, scaling across web dashboards, PostgreSQL sync jobs, and mobile iOS feeds."}
              </p>
              <div className="mt-4 space-y-2 border-t pt-4 font-mono text-[11px]" style={{ borderColor: theme.border }}>
                <div style={{ color: theme.secondary }}>{project.telemetryProof.roleOwnership}</div>
                <div style={{ color: theme.muted }}>{project.telemetryProof.systemArchitecture}</div>
                <div style={{ color: theme.accent }}>{project.telemetryProof.measuredImpact}</div>
              </div>
            </article>
          </div>
        </section>

        {/* ------------------------------------------------------------------ */}
        {/* 5. COLOPHON STACK & DIRECT LINKS                                   */}
        {/* ------------------------------------------------------------------ */}
        <footer
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-6"
          style={{ borderColor: theme.border }}
        >
          <div className="flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <span
                key={item}
                className="rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.12em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                  color: theme.secondary,
                }}
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.16em] hover:underline"
                style={{ color: theme.accent }}
              >
                <span>VISIT LIVE PLATFORM</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.16em] hover:underline"
                style={{ color: theme.secondary }}
              >
                <span>VIEW SOURCE</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
