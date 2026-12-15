"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Coins,
  Copy,
  ExternalLink,
  FileJson,
  FolderGit2,
  Lock,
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

interface AgenTipSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type PresetId = "infer" | "research" | "tip";
type InspectorTab = "headers" | "payload";
type SdkTab = "typescript" | "python";

interface PresetScenario {
  id: PresetId;
  label: string;
  endpoint: string;
  method: string;
  amountUsdc: string;
  atomicUnits: string;
  recipient: string;
  payer: string;
  txHash: string;
  blockNumber: number;
}

const PRESETS: PresetScenario[] = [
  {
    id: "infer",
    label: "0.002 USDC · Inference API",
    endpoint: "/api/v1/infer",
    method: "POST",
    amountUsdc: "0.002",
    atomicUnits: "2000",
    recipient: "0x8453a9F1...c29E",
    payer: "0xAgent01B...94F0",
    txHash:
      "0x7a9c4b2d8e10f3c6a5b2d904e81f3a6d7b12c4e890ab12cd34ef567890124e21",
    blockNumber: 28491042,
  },
  {
    id: "research",
    label: "0.015 USDC · Agent Research",
    endpoint: "/api/v1/agents/brief",
    method: "POST",
    amountUsdc: "0.015",
    atomicUnits: "15000",
    recipient: "0x8453a9F1...c29E",
    payer: "0xHermes77...11A2",
    txHash:
      "0x3f82d910a4b5c6e718293a4b5c6d7e8f90123456789abcdef0123456789a90c4",
    blockNumber: 28491118,
  },
  {
    id: "tip",
    label: "0.050 USDC · Creator Tip",
    endpoint: "/api/v1/tip/creator",
    method: "POST",
    amountUsdc: "0.050",
    atomicUnits: "50000",
    recipient: "0xAyushDev...8453",
    payer: "0xOpenClaw...3D91",
    txHash:
      "0x91e4c772b0f1d2a3c4b5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70819b31f",
    blockNumber: 28491205,
  },
];

const TS_SNIPPET = `import { AgenTipClient } from "@agentip/x402-sdk";
import { privateKeyToAccount } from "viem/accounts";

const agentWallet = privateKeyToAccount(process.env.AGENT_KEY as \`0x\${string}\`);

const client = new AgenTipClient({
  chain: "base",
  signer: agentWallet,
  maxMicropaymentUsdc: "0.05",
});

// Automatically intercepts HTTP 402, signs EIP-3009 USDC proof, and retries
const res = await client.fetch("https://api.agentip.dev/v1/infer", {
  method: "POST",
  body: JSON.stringify({ prompt: "Summarize Base L2 gas metrics" }),
});

console.log(res.headers.get("X-PAYMENT-RESPONSE"));
const data = await res.json();`;

const PYTHON_SNIPPET = `import os
from eth_account import Account
from agentip_x402 import AgenTipSession

signer = Account.from_key(os.environ["AGENT_PRIVATE_KEY"])

session = AgenTipSession(
    network="base-mainnet",
    usdc_contract="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    account=signer,
    max_spend_usdc=0.05,
)

# Handles 402 Payment Required -> EIP-3009 signature -> Base L2 settlement
response = session.post(
    "https://api.agentip.dev/v1/infer",
    json={"prompt": "Audit onchain creator tipping ledger"},
)
print(response.receipt.tx_hash, response.json())`;

export function AgenTipSite({ project, theme }: AgenTipSiteProps) {
  const [step, setStep] = useState<number>(0);
  const [presetId, setPresetId] = useState<PresetId>("infer");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("payload");
  const [sdkTab, setSdkTab] = useState<SdkTab>("typescript");
  const [copiedSdk, setCopiedSdk] = useState(false);

  const preset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? PRESETS[0],
    [presetId]
  );

  const flowSteps = useMemo(
    () => [
      {
        index: "01",
        code: "REQ",
        title: "Agent Resource Request",
        subtitle: `${preset.method} ${preset.endpoint}`,
        summary:
          "Autonomous worker or client requests a metered API endpoint or creator tipping route with no stored credit card.",
        headers: [
          `${preset.method} ${preset.endpoint} HTTP/1.1`,
          "Host: api.agentip.dev",
          "User-Agent: AgenTip-Agent/1.4 (Base-L2)",
          "Accept: application/json",
        ],
        json: {
          stage: "1_INITIAL_REQUEST",
          method: preset.method,
          endpoint: preset.endpoint,
          authMode: "x402-stateless",
          agentWallet: preset.payer,
          paymentAttached: false,
        },
      },
      {
        index: "02",
        code: "402",
        title: "HTTP 402 Payment Required",
        subtitle: `Challenge: ${preset.amountUsdc} USDC on Base L2`,
        summary:
          "x402 middleware intercepts the unauthenticated call and returns machine-readable Base L2 USDC pricing terms.",
        headers: [
          "HTTP/1.1 402 Payment Required",
          "Content-Type: application/json",
          "X-PAYMENT-REQUIRED: base-mainnet:usdc",
          `X-PAYMENT-AMOUNT: ${preset.atomicUnits}`,
        ],
        json: {
          status: 402,
          error: "Payment Required",
          x402Version: 1,
          accepts: [
            {
              scheme: "exact",
              network: "base",
              chainId: 8453,
              asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
              symbol: "USDC",
              maxAmountRequired: preset.atomicUnits,
              humanAmount: `${preset.amountUsdc} USDC`,
              payTo: preset.recipient,
              validAfter: 0,
              validBefore: 1798761600,
            },
          ],
        },
      },
      {
        index: "03",
        code: "SIGN",
        title: "EIP-3009 USDC Authorization",
        subtitle: "X-PAYMENT Header Signed Offchain",
        summary:
          "The agent SDK signs an EIP-3009 transferWithAuthorization payload with zero upfront gas, attaching proof in X-PAYMENT.",
        headers: [
          `${preset.method} ${preset.endpoint} HTTP/1.1`,
          "Host: api.agentip.dev",
          "X-PAYMENT: eyJ4NDAyVmVyc2lvbiI6MSwic2NoZW1lIjoiZXhhY3QiLC...",
          "X-CHAIN-ID: 8453",
        ],
        json: {
          stage: "3_SIGNED_AUTHORIZATION",
          scheme: "eip3009-transferWithAuthorization",
          from: preset.payer,
          to: preset.recipient,
          value: preset.atomicUnits,
          nonce: "0x4e8a91c002f3d8a19b2e4410f8c2a190",
          signature: "0xa4f291c8e7...881d1c",
          gaslessForAgent: true,
        },
      },
      {
        index: "04",
        code: "200",
        title: "Base L2 Settled · 200 OK",
        subtitle: `Confirmed Block #${preset.blockNumber}`,
        summary:
          "Facilitator settles USDC on Base L2, Prisma writes the verifiable ledger receipt, and the API unlocks the payload.",
        headers: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          `X-PAYMENT-RESPONSE: settled; network=base; tx=${preset.txHash.slice(0, 18)}...`,
          "X-PRISMA-LEDGER-SYNC: COMMITTED",
        ],
        json: {
          status: 200,
          settled: true,
          network: "base-mainnet",
          chainId: 8453,
          asset: "USDC",
          amountPaid: `${preset.amountUsdc} USDC`,
          txHash: preset.txHash,
          blockNumber: preset.blockNumber,
          prismaReceipt: {
            ledgerId: "rcpt_base_01J9X402",
            creator: preset.recipient,
            status: "VERIFIED_ONCHAIN",
          },
        },
      },
    ],
    [preset]
  );

  const currentStage = flowSteps[step];
  const activeCode = sdkTab === "typescript" ? TS_SNIPPET : PYTHON_SNIPPET;

  const handleCopySdk = async () => {
    audioEngine.playClickHarmonic();
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopiedSdk(true);
      window.setTimeout(() => setCopiedSdk(false), 1800);
    } catch {
      setCopiedSdk(false);
    }
  };

  return (
    <div
      className="relative min-h-screen font-sans selection:bg-blue-500/30 selection:text-blue-50"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Subtle Cobalt Top Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 0%, rgba(59, 130, 246, 0.22), transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        {/* ================================================================== */}
        {/* 1. TWO-COLUMN DEVELOPER DOCS HERO                                  */}
        {/* ================================================================== */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Docs Column */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: `${theme.accent}18`,
                  color: theme.secondary,
                }}
              >
                <Zap className="h-3 w-3" style={{ color: theme.accent }} />
                <span>X402 PAYMENT PROTOCOL</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.16em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.muted,
                }}
              >
                <span>BASE L2 · USDC</span>
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                AgenTip
                <span
                  className="ml-3 inline-block align-middle rounded-lg border px-2.5 py-1 font-mono text-xs font-bold tracking-[0.16em]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                    color: theme.accent,
                  }}
                >
                  HTTP 402
                </span>
              </h1>
              <p
                className="text-lg font-medium leading-relaxed sm:text-xl"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>
              <p
                className="text-sm leading-relaxed sm:text-base"
                style={{ color: theme.muted }}
              >
                {project.description}
              </p>
            </div>

            {/* Metric Strip */}
            <div className="grid grid-cols-3 gap-3">
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border p-3.5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[10px] tracking-[0.16em]"
                    style={{ color: theme.muted }}
                  >
                    {m.label}
                  </div>
                  <div
                    className="mt-1 font-mono text-sm font-bold sm:text-base"
                    style={{ color: theme.text }}
                  >
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {project.liveUrl &&
                (project.liveUrl.startsWith("/") ? (
                  <Link
                    href={project.liveUrl}
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-bold tracking-[0.12em] transition-transform hover:-translate-y-0.5"
                    style={{
                      backgroundColor: theme.accent,
                      color: "#FFFFFF",
                    }}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>OPEN LIVE SHOWCASE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-bold tracking-[0.12em] transition-transform hover:-translate-y-0.5"
                    style={{
                      backgroundColor: theme.accent,
                      color: "#FFFFFF",
                    }}
                  >
                    <Play className="h-3.5 w-3.5" />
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
                  className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 font-mono text-xs font-medium tracking-[0.12em] transition-colors hover:bg-blue-500/10"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                    color: theme.text,
                  }}
                >
                  <FolderGit2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span>VIEW GITHUB REPO</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                </a>
              )}
            </div>
          </div>

          {/* Right Docs Spec Reference Card */}
          <aside
            className="rounded-2xl border p-5 shadow-xl lg:col-span-5"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
              boxShadow: "0 20px 50px rgba(4, 9, 23, 0.7)",
            }}
          >
            <div
              className="flex items-center justify-between border-b pb-3 font-mono text-[10px] tracking-[0.18em]"
              style={{ borderColor: theme.border }}
            >
              <span style={{ color: theme.secondary }}>PROTOCOL SPEC SHEET</span>
              <span
                className="rounded px-2 py-0.5 font-bold"
                style={{
                  backgroundColor: `${theme.accent}25`,
                  color: theme.accent,
                }}
              >
                CHAIN ID 8453
              </span>
            </div>

            <dl className="mt-4 space-y-3 font-mono text-xs">
              <div
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <dt style={{ color: theme.muted }}>GATEWAY</dt>
                <dd style={{ color: theme.text }}>HTTP 402 Middleware</dd>
              </div>
              <div
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <dt style={{ color: theme.muted }}>SIGNATURE</dt>
                <dd style={{ color: theme.secondary }}>EIP-3009 USDC</dd>
              </div>
              <div
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <dt style={{ color: theme.muted }}>LEDGER</dt>
                <dd style={{ color: theme.text }}>Prisma + Base L2</dd>
              </div>
              <div
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <dt style={{ color: theme.muted }}>SDK TARGETS</dt>
                <dd style={{ color: theme.secondary }}>TypeScript &amp; Python</dd>
              </div>
            </dl>

            {/* 4-Step Flow Pill Rail */}
            <div className="mt-5 border-t pt-4" style={{ borderColor: theme.border }}>
              <div
                className="mb-2.5 font-mono text-[10px] tracking-[0.16em]"
                style={{ color: theme.muted }}
              >
                SETTLEMENT PIPELINE
              </div>
              <div className="space-y-2">
                {project.archFlow.map((node, i) => (
                  <div
                    key={node}
                    className="flex items-center gap-2.5 rounded-lg border px-3 py-2 font-mono text-[11px]"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bg,
                    }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: `${theme.accent}28`,
                        color: theme.secondary,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ color: theme.text }}>{node}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* ================================================================== */}
        {/* 2. INTERACTIVE HTTP 402 -> USDC SIGN -> BASE L2 200 OK SIMULATOR   */}
        {/* ================================================================== */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          {/* Simulator Header & Controls */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]"
                style={{ color: theme.accent }}
              >
                <Coins className="h-3.5 w-3.5" />
                <span>INTERACTIVE X402 PLAYGROUND</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold">
                HTTP 402 → USDC Sign → Base L2 200 OK Simulator
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setStep((s) => (s + 1) % flowSteps.length);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-bold tracking-[0.1em] transition-colors cursor-pointer"
                style={{
                  backgroundColor: theme.accent,
                  color: "#FFFFFF",
                }}
              >
                <span>{`ADVANCE STEP (${step + 1}/4)`}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setStep(3);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs transition-colors cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: theme.secondary,
                }}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>SETTLE NOW</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setStep(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs transition-colors cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: theme.muted,
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>RESET</span>
              </button>
            </div>
          </div>

          {/* Payment Scenario Selector */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.bg,
            }}
          >
            <span
              className="font-mono text-[10px] tracking-[0.16em]"
              style={{ color: theme.muted }}
            >
              SELECT METERED ROUTE:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((item) => {
                const selected = item.id === presetId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setPresetId(item.id);
                    }}
                    className="rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer"
                    style={{
                      borderColor: selected ? theme.accent : theme.border,
                      backgroundColor: selected
                        ? `${theme.accent}24`
                        : theme.surfaceAlt,
                      color: selected ? theme.text : theme.muted,
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Step Pipeline Selector */}
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
            {flowSteps.map((s, idx) => {
              const isCurrent = idx === step;
              const isDone = idx < step;
              return (
                <button
                  key={s.index}
                  type="button"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setStep(idx);
                  }}
                  className="rounded-xl border p-3.5 text-left transition-all cursor-pointer"
                  style={{
                    borderColor: isCurrent
                      ? theme.accent
                      : isDone
                      ? `${theme.accent}66`
                      : theme.border,
                    backgroundColor: isCurrent
                      ? `${theme.accent}1C`
                      : theme.surfaceAlt,
                  }}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span style={{ color: theme.muted }}>{`STEP ${s.index}`}</span>
                    <span
                      className="rounded px-1.5 py-0.5 font-bold"
                      style={{
                        backgroundColor:
                          isCurrent || isDone
                            ? `${theme.accent}30`
                            : theme.bg,
                        color:
                          isCurrent || isDone ? theme.secondary : theme.muted,
                      }}
                    >
                      {s.code}
                    </span>
                  </div>
                  <div
                    className="mt-2 text-xs font-bold"
                    style={{ color: theme.text }}
                  >
                    {s.title}
                  </div>
                  <div
                    className="mt-1 truncate font-mono text-[10px]"
                    style={{ color: theme.muted }}
                  >
                    {s.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Step Narrative + Header/Receipt Inspector */}
          <div
            className="grid grid-cols-1 border-t lg:grid-cols-12"
            style={{ borderColor: theme.border }}
          >
            {/* Left Narrative & Verification State */}
            <div
              className="space-y-4 border-b p-5 lg:col-span-5 lg:border-b-0 lg:border-r"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                <Lock className="h-4 w-4" style={{ color: theme.accent }} />
                <span style={{ color: theme.secondary }}>
                  {currentStage.title}
                </span>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.muted }}
              >
                {currentStage.summary}
              </p>

              <div className="space-y-2 pt-1 font-mono text-[11px]">
                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{ borderColor: theme.border, backgroundColor: theme.bg }}
                >
                  <span style={{ color: theme.muted }}>AMOUNT</span>
                  <span style={{ color: theme.text }}>
                    {`${preset.amountUsdc} USDC`}
                  </span>
                </div>
                <div
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                  style={{ borderColor: theme.border, backgroundColor: theme.bg }}
                >
                  <span style={{ color: theme.muted }}>SETTLEMENT</span>
                  <span
                    className="inline-flex items-center gap-1"
                    style={{
                      color: step === 3 ? "#60A5FA" : theme.muted,
                    }}
                  >
                    {step === 3 ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>FINALIZED ON BASE L2</span>
                      </>
                    ) : (
                      <span>{`STAGE ${step + 1} OF 4`}</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Live JSON Header / Receipt Inspector */}
            <div className="flex flex-col p-5 lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em]"
                  style={{ color: theme.secondary }}
                >
                  <FileJson className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span>LIVE WIRE INSPECTOR</span>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setInspectorTab("headers");
                    }}
                    className="rounded-md border px-2.5 py-1 font-mono text-[10px] cursor-pointer"
                    style={{
                      borderColor:
                        inspectorTab === "headers"
                          ? theme.accent
                          : theme.border,
                      backgroundColor:
                        inspectorTab === "headers"
                          ? `${theme.accent}24`
                          : theme.bg,
                      color:
                        inspectorTab === "headers" ? theme.text : theme.muted,
                    }}
                  >
                    HTTP HEADERS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setInspectorTab("payload");
                    }}
                    className="rounded-md border px-2.5 py-1 font-mono text-[10px] cursor-pointer"
                    style={{
                      borderColor:
                        inspectorTab === "payload"
                          ? theme.accent
                          : theme.border,
                      backgroundColor:
                        inspectorTab === "payload"
                          ? `${theme.accent}24`
                          : theme.bg,
                      color:
                        inspectorTab === "payload" ? theme.text : theme.muted,
                    }}
                  >
                    JSON RECEIPT
                  </button>
                </div>
              </div>

              <div
                className="flex-1 overflow-x-auto rounded-xl border p-4 font-mono text-xs leading-relaxed"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: theme.secondary,
                }}
              >
                {inspectorTab === "headers" ? (
                  <pre className="whitespace-pre-wrap">
                    {currentStage.headers.join("\n")}
                  </pre>
                ) : (
                  <pre className="whitespace-pre-wrap">
                    {JSON.stringify(currentStage.json, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 3. HACKATHON MENTORSHIP & BLOCKCHAIN FLAGSHIP STORY + SCREENSHOT   */}
        {/* ================================================================== */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Story & Architecture Narrative */}
          <div
            className="space-y-5 rounded-2xl border p-6 sm:p-8 lg:col-span-6"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.16em]"
              style={{
                borderColor: theme.border,
                backgroundColor: `${theme.accent}18`,
                color: theme.secondary,
              }}
            >
              <Award className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>HACKATHON MENTORSHIP &amp; BLOCKCHAIN FLAGSHIP</span>
            </div>

            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Guiding an x402 Hackathon Build Into a Flagship Onchain Rail
            </h2>

            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ color: theme.muted }}
            >
              {project.storyNote ??
                "Built under my guidance for a hackathon, turning HTTP 402 into a working Base L2 micropayment rail for AI agents."}
            </p>

            {project.atAGlance && (
              <div className="grid grid-cols-1 gap-3 pt-1">
                <div
                  className="rounded-xl border p-3.5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[10px] tracking-[0.15em]"
                    style={{ color: theme.accent }}
                  >
                    WHY AGENT RAILS NEEDED X402
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.text }}>
                    {project.atAGlance.problem}
                  </p>
                </div>
                <div
                  className="rounded-xl border p-3.5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                  }}
                >
                  <div
                    className="font-mono text-[10px] tracking-[0.15em]"
                    style={{ color: theme.secondary }}
                  >
                    MENTORED ARCHITECTURE &amp; OUTCOME
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.text }}>
                    {project.atAGlance.outcome}
                  </p>
                </div>
              </div>
            )}

            <ul className="space-y-2 pt-1 text-xs leading-relaxed">
              {project.architecture.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5"
                  style={{ color: theme.muted }}
                >
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: theme.accent }}
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Screenshot Frame */}
          <div
            className="overflow-hidden rounded-2xl border lg:col-span-6"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3 font-mono text-[10px] tracking-[0.16em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <span style={{ color: theme.secondary }}>
                AGENTIP · BASE L2 CONSOLE
              </span>
              <span style={{ color: theme.muted }}>
                {project.telemetryProof.roleOwnership}
              </span>
            </div>

            {project.image && (
              <div className="p-3 sm:p-4">
                <div
                  className="overflow-hidden rounded-xl border"
                  style={{ borderColor: theme.border, backgroundColor: theme.bg }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt={`${project.title} Base L2 x402 payment interface screenshot`}
                    className="h-auto w-full object-cover"
                    style={{
                      objectPosition: project.imagePosition ?? "top center",
                    }}
                  />
                </div>
              </div>
            )}

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 font-mono text-[11px]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
                color: theme.muted,
              }}
            >
              <span>{project.telemetryProof.systemArchitecture}</span>
              <span style={{ color: theme.accent }}>
                {project.telemetryProof.measuredImpact}
              </span>
            </div>
          </div>
        </section>

        {/* ================================================================== */}
        {/* 4. DUAL SDK (TYPESCRIPT / PYTHON) CODE TABS                        */}
        {/* ================================================================== */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="flex items-center gap-2.5">
              <Code2 className="h-4 w-4" style={{ color: theme.accent }} />
              <span className="font-mono text-xs font-bold tracking-[0.12em]">
                DUAL SDK QUICKSTART
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border p-0.5" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setSdkTab("typescript");
                  }}
                  className="rounded-md px-3 py-1 font-mono text-xs transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      sdkTab === "typescript" ? theme.accent : "transparent",
                    color: sdkTab === "typescript" ? "#FFFFFF" : theme.muted,
                    fontWeight: sdkTab === "typescript" ? 700 : 500,
                  }}
                >
                  TypeScript SDK
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setSdkTab("python");
                  }}
                  className="rounded-md px-3 py-1 font-mono text-xs transition-colors cursor-pointer"
                  style={{
                    backgroundColor:
                      sdkTab === "python" ? theme.accent : "transparent",
                    color: sdkTab === "python" ? "#FFFFFF" : theme.muted,
                    fontWeight: sdkTab === "python" ? 700 : 500,
                  }}
                >
                  Python SDK
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  void handleCopySdk();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.bg,
                  color: copiedSdk ? theme.secondary : theme.muted,
                }}
              >
                {copiedSdk ? (
                  <>
                    <Check className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>COPY</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div
            className="overflow-x-auto p-5 font-mono text-xs leading-relaxed"
            style={{ backgroundColor: theme.bg, color: theme.secondary }}
          >
            <pre className="whitespace-pre">{activeCode}</pre>
          </div>

          {/* Stack Badges & Footer Links */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-t px-5 py-4"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Terminal className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border px-2.5 py-1 font-mono text-[10px]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.bg,
                    color: theme.secondary,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {project.liveUrl &&
                (project.liveUrl.startsWith("/") ? (
                  <Link
                    href={project.liveUrl}
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.1em] transition-colors hover:bg-blue-500/10"
                    style={{
                      borderColor: theme.accent,
                      color: theme.secondary,
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>LIVE SHOWCASE</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.1em] transition-colors hover:bg-blue-500/10"
                    style={{
                      borderColor: theme.accent,
                      color: theme.secondary,
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>LIVE SHOWCASE</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}

              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.1em]"
                  style={{
                    backgroundColor: theme.accent,
                    color: "#FFFFFF",
                  }}
                >
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>GITHUB REPO</span>
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
