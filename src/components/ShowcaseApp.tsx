"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  FileCheck2,
  Fingerprint,
  Hand,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  Zap,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

export type ShowcaseProjectId =
  | "job-apply-pilot"
  | "facial-keygen"
  | "airgesture"
  | "local-ai-infrastructure"
  | "agentip"
  | "customised-tutors"
  | "cityos"
  | "tracegrid";

export const SHOWCASE_IDS: readonly ShowcaseProjectId[] = [
  "job-apply-pilot",
  "facial-keygen",
  "airgesture",
  "local-ai-infrastructure",
  "agentip",
  "customised-tutors",
  "cityos",
  "tracegrid",
] as const;

interface ShowcaseAppProps {
  projectId: ShowcaseProjectId;
}

/* -------------------------------------------------------------------------- */
/* 01. JOB APPLY PILOT // AUTOPILOT CONTROL PLANE UI                          */
/* -------------------------------------------------------------------------- */
interface PilotApplicationRow {
  id: string;
  company: string;
  role: string;
  portal: string;
  mode: string;
  status: "VERIFIED" | "QUEUED";
  timestamp: string;
}

interface PilotQueuePortal {
  name: "LinkedIn" | "Naukri" | "Cutshort" | "Wellfound" | "Workday";
  queued: number;
  done: number;
  mode: string;
}

const INITIAL_PORTAL_QUEUE: PilotQueuePortal[] = [
  { name: "LinkedIn", queued: 14, done: 4, mode: "Easy Apply + External" },
  { name: "Naukri", queued: 11, done: 3, mode: "Drawer Q&A Wait" },
  { name: "Cutshort", queued: 8, done: 2, mode: "Voila Inline Quiz" },
  { name: "Wellfound", queued: 9, done: 2, mode: "Direct Founder Note" },
  { name: "Workday", queued: 6, done: 1, mode: "React Fiber __reactProps" },
];

const INITIAL_VERIFIED_APPS: PilotApplicationRow[] = [
  {
    id: "app-101",
    company: "Razorpay",
    role: "Software Engineer I (Full-Stack)",
    portal: "LinkedIn",
    mode: "External ATS",
    status: "VERIFIED",
    timestamp: "10:14:22",
  },
  {
    id: "app-102",
    company: "Sarvam AI",
    role: "Product Engineer (0-2 YOE)",
    portal: "Wellfound",
    mode: "Direct Note",
    status: "VERIFIED",
    timestamp: "10:19:08",
  },
  {
    id: "app-103",
    company: "Zepto",
    role: "Associate Backend Engineer",
    portal: "Naukri",
    mode: "Drawer Q&A",
    status: "VERIFIED",
    timestamp: "10:25:41",
  },
  {
    id: "app-104",
    company: "Hasura",
    role: "Full-Stack Developer",
    portal: "Cutshort",
    mode: "Voila Quiz",
    status: "VERIFIED",
    timestamp: "10:31:15",
  },
];

const BATCH_CANDIDATES: Omit<PilotApplicationRow, "id" | "timestamp">[] = [
  {
    company: "Linear Labs Partner",
    role: "Frontend Systems Engineer",
    portal: "LinkedIn",
    mode: "Easy Apply",
    status: "VERIFIED",
  },
  {
    company: "Groww",
    role: "SDE-1 Platform",
    portal: "Naukri",
    mode: "Drawer Q&A",
    status: "VERIFIED",
  },
  {
    company: "Supermemory",
    role: "AI Infrastructure Intern -> FT",
    portal: "Cutshort",
    mode: "Voila Quiz",
    status: "VERIFIED",
  },
  {
    company: "Composio",
    role: "Junior Agent Engineer",
    portal: "Wellfound",
    mode: "Direct Note",
    status: "VERIFIED",
  },
  {
    company: "Hewlett Packard Enterprise",
    role: "Cloud Software Engineer",
    portal: "Workday",
    mode: "React Fiber",
    status: "VERIFIED",
  },
];

function JobApplyPilotShowcase() {
  const [selectedPortals, setSelectedPortals] = useState<string[]>([
    "LinkedIn",
    "Naukri",
    "Cutshort",
    "Wellfound",
    "Workday",
  ]);
  const [portals, setPortals] = useState<PilotQueuePortal[]>(INITIAL_PORTAL_QUEUE);
  const [applications, setApplications] =
    useState<PilotApplicationRow[]>(INITIAL_VERIFIED_APPS);
  const [running, setRunning] = useState(false);
  const [batchStep, setBatchStep] = useState(0);
  const [filterStatus, setFilterStatus] = useState<"ALL" | "VERIFIED">("ALL");
  const [logs, setLogs] = useState<string[]>([
    "[CDP] Attached to visible Google Chrome :9222 (profile: ayush-work)",
    "[TRUTH] Loaded ayush-profile.json + Ayush_N_Shetty_Resume.pdf",
    "[GUARD] Deduplication cache synced (0 conflicts found)",
    "[READY] 5 portal runners armed. Click LAUNCH BATCH to execute.",
  ]);

  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    if (!running) return;

    const matchingCandidates = BATCH_CANDIDATES.filter((c) =>
      selectedPortals.includes(c.portal)
    );
    const totalSteps = Math.max(1, matchingCandidates.length) * 3;

    if (batchStep >= totalSteps) {
      const finishTimer = window.setTimeout(() => {
        setRunning(false);
        setLogs((prev) => [
          ...prev,
          `[COMPLETE] Batch finished: ${matchingCandidates.length} verified applications logged.`,
        ]);
      }, 450);
      return () => window.clearTimeout(finishTimer);
    }

    const candidateIdx = Math.floor(batchStep / 3);
    const phase = batchStep % 3;
    const candidate = matchingCandidates[candidateIdx];

    const timer = window.setTimeout(() => {
      if (!candidate) {
        setBatchStep(totalSteps);
        return;
      }

      if (phase === 0) {
        setLogs((prev) => [
          ...prev,
          `[${candidate.portal.toUpperCase()}] Opening ${candidate.company} | ${candidate.role}`,
        ]);
      } else if (phase === 1) {
        const hookMsg =
          candidate.portal === "Workday"
            ? "[WORKDAY] Invoked __reactProps.onBlur + synthetic click on Next"
            : candidate.portal === "Naukri"
              ? "[NAUKRI] Waited 4.2s for right drawer -> answered Notice: Immediate, Exp CTC: 8 LPA"
              : candidate.portal === "Cutshort"
                ? "[VOILA] Answered inline questionnaire -> confirmed submission"
                : "[DOM] Native value setter injected + resume PDF attached via CDP";
        setLogs((prev) => [...prev, hookMsg]);
      } else {
        const now = new Date();
        const ts = now.toTimeString().slice(0, 8);
        setLogs((prev) => [
          ...prev,
          `[VERIFY] Confirmed receipt on ${candidate.portal} tracker -> logged ${candidate.company}`,
        ]);
        setApplications((prev) => [
          {
            id: `app-live-${Date.now()}-${candidateIdx}`,
            ...candidate,
            timestamp: ts,
          },
          ...prev,
        ]);
        setPortals((prev) =>
          prev.map((p) =>
            p.name === candidate.portal
              ? { ...p, done: p.done + 1, queued: Math.max(0, p.queued - 1) }
              : p
          )
        );
      }

      setBatchStep((s) => s + 1);
    }, 520);

    return () => window.clearTimeout(timer);
  }, [running, batchStep, selectedPortals]);

  const togglePortal = (name: string) => {
    if (running) return;
    audioEngine.playHoverTick();
    setSelectedPortals((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const handleLaunchBatch = () => {
    audioEngine.playClickHarmonic();
    if (running) {
      setRunning(false);
      setLogs((prev) => [...prev, "[PAUSE] Batch paused by operator."]);
      return;
    }
    if (selectedPortals.length === 0) {
      setLogs((prev) => [
        ...prev,
        "[WARN] Select at least one portal in the queue before launching.",
      ]);
      return;
    }
    setBatchStep(0);
    setLogs((prev) => [
      ...prev,
      `[LAUNCH] Starting visible CDP batch across: ${selectedPortals.join(", ")}`,
    ]);
    setRunning(true);
  };

  const totalVerified = applications.filter((a) => a.status === "VERIFIED").length;
  const visibleApps =
    filterStatus === "ALL"
      ? applications
      : applications.filter((a) => a.status === "VERIFIED");

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>AUTOPILOT CONTROL PLANE // CDP :9222 ATTACHED</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            Job Apply Pilot
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2 font-mono text-xs">
            <span className="text-zinc-500">VERIFIED: </span>
            <span className="font-bold text-[#D6B48C]">{totalVerified}</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2 font-mono text-xs">
            <span className="text-zinc-500">TIME SAVED: </span>
            <span className="font-bold text-[#F4F1EA]">
              {(totalVerified * 0.35).toFixed(1)}h
            </span>
          </div>
          <button
            type="button"
            data-cursor="LAUNCH"
            onClick={handleLaunchBatch}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] transition-all cursor-pointer ${
              running
                ? "border border-[#C89B6E] bg-[#1B1510] text-[#D6B48C]"
                : "bg-[#C89B6E] text-[#09090B] hover:bg-[#F4F1EA]"
            }`}
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? "PAUSE BATCH" : "LAUNCH BATCH"}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Portal Queue + Live Form-Fill Log */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Portal Queue */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-5">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-400">
            <span>PORTAL QUEUE (0–2 YOE FILTER)</span>
            <span className="text-[#C89B6E]">{selectedPortals.length}/5 ARMED</span>
          </div>

          <div className="space-y-2.5">
            {portals.map((portal) => {
              const active = selectedPortals.includes(portal.name);
              const pct = Math.min(
                100,
                Math.round((portal.done / Math.max(1, portal.done + portal.queued)) * 100)
              );
              return (
                <button
                  key={portal.name}
                  type="button"
                  onClick={() => togglePortal(portal.name)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#C89B6E]/60 bg-[#171411]"
                      : "border-white/[0.06] bg-[#0B0B0F] opacity-60 hover:opacity-90"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          active ? "bg-[#C89B6E]" : "bg-zinc-600"
                        }`}
                      />
                      <span className="font-mono text-xs font-bold text-[#F4F1EA]">
                        {portal.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#D6B48C]">
                      {portal.done} VERIFIED · {portal.queued} QUEUED
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] text-zinc-500">
                      {portal.mode}
                    </span>
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#C89B6E] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Form-Fill Log */}
        <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] tracking-[0.2em]">
            <div className="flex items-center gap-2 text-[#D6B48C]">
              <Terminal className="h-3.5 w-3.5" />
              <span>LIVE FORM-FILL STREAM // PLAYWRIGHT CDP</span>
            </div>
            <span className={running ? "text-emerald-400" : "text-zinc-500"}>
              {running ? "EXECUTING" : "IDLE"}
            </span>
          </div>

          <div className="h-64 overflow-y-auto pr-2 font-mono text-xs leading-relaxed space-y-1.5">
            {logs.map((line, i) => {
              const isVerify = line.includes("[VERIFY]") || line.includes("[COMPLETE]");
              const isWarn = line.includes("[WARN]") || line.includes("[PAUSE]");
              return (
                <div
                  key={`${i}-${line.slice(0, 18)}`}
                  className={
                    isVerify
                      ? "text-emerald-300"
                      : isWarn
                        ? "text-amber-300"
                        : line.includes("[WORKDAY]") ||
                            line.includes("[NAUKRI]") ||
                            line.includes("[VOILA]")
                          ? "text-[#D6B48C]"
                          : "text-zinc-300"
                  }
                >
                  <span className="mr-2 text-zinc-600">{String(i + 1).padStart(2, "0")}</span>
                  {line}
                </div>
              );
            })}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>

      {/* Verified Applications Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-zinc-300">
            <FileCheck2 className="h-3.5 w-3.5 text-[#C89B6E]" />
            <span>VERIFIED APPLICATIONS LEDGER</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            {(["ALL", "VERIFIED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                  filterStatus === tab
                    ? "bg-[#C89B6E] font-bold text-[#09090B]"
                    : "border border-white/10 text-zinc-400 hover:text-[#F4F1EA]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[10px] tracking-[0.16em] text-zinc-500">
                <th className="pb-2.5 pr-4">COMPANY</th>
                <th className="pb-2.5 pr-4">ROLE</th>
                <th className="pb-2.5 pr-4">PORTAL</th>
                <th className="pb-2.5 pr-4">HANDLER</th>
                <th className="pb-2.5 pr-4">TIME</th>
                <th className="pb-2.5 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {visibleApps.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-semibold text-[#F4F1EA]">{row.company}</td>
                  <td className="py-3 pr-4 text-zinc-300">{row.role}</td>
                  <td className="py-3 pr-4 text-[#D6B48C]">{row.portal}</td>
                  <td className="py-3 pr-4 text-zinc-400">{row.mode}</td>
                  <td className="py-3 pr-4 text-zinc-500">{row.timestamp}</td>
                  <td className="py-3 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. FACIAL-KEYGEN // BIOMETRIC KEYGEN STUDIO                               */
/* -------------------------------------------------------------------------- */
async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Deterministic fallback hash if SubtleCrypto is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
  return part.repeat(4);
}

function FacialKeygenShowcase() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [poseDrift, setPoseDrift] = useState(0); // -15 to +15 deg simulated yaw
  const [toleranceBand, setToleranceBand] = useState(0.04);
  const [salt, setSalt] = useState("ayu-kdf-salt-2025");
  const [spoofMode, setSpoofMode] = useState(false);
  const [generatedHex, setGeneratedHex] = useState(
    "8f4c2e19a70d5b33c812f4a90b6d11e74c3a9021d58f77e2c14a890b6f3d5519"
  );
  const [keyHistory, setKeyHistory] = useState<
    { label: string; hex: string; match: boolean }[]
  >([
    {
      label: "AUTHORIZED SUBJECT // BASELINE",
      hex: "8f4c2e19a70d5b33c812f4a90b6d11e74c3a9021d58f77e2c14a890b6f3d5519",
      match: true,
    },
  ]);

  // Compute tolerance-quantized landmark ratios
  const rawRatios = useMemo(() => {
    const yawFactor = Math.cos((poseDrift * Math.PI) / 180);
    const base = spoofMode
      ? { iod: 0.482, nasal: 0.341, jaw: 0.794, orbital: 0.289 }
      : {
          iod: 0.418 + (1 - yawFactor) * 0.012,
          nasal: 0.312 + (poseDrift * 0.0004),
          jaw: 0.864 - (1 - yawFactor) * 0.014,
          orbital: 0.264 + (poseDrift * 0.0002),
        };
    const q = (v: number) => Math.round(v / toleranceBand) * toleranceBand;
    return {
      iod: Number(base.iod.toFixed(4)),
      nasal: Number(base.nasal.toFixed(4)),
      jaw: Number(base.jaw.toFixed(4)),
      orbital: Number(base.orbital.toFixed(4)),
      quantizedVector: `${q(base.iod).toFixed(2)}:${q(base.nasal).toFixed(2)}:${q(
        base.jaw
      ).toFixed(2)}:${q(base.orbital).toFixed(2)}`,
    };
  }, [poseDrift, toleranceBand, spoofMode]);

  const entropyBits = useMemo(() => {
    const bandPenalty = Math.round((toleranceBand - 0.01) * 180);
    return Math.max(192, 256 - bandPenalty);
  }, [toleranceBand]);

  // Animated facial mesh canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    // 2D normalized face landmark points (symmetric + key structural nodes)
    const baseNodes: [number, number][] = [
      // Jaw contour
      [-0.42, -0.15],
      [-0.39, 0.12],
      [-0.28, 0.36],
      [-0.14, 0.52],
      [0, 0.58],
      [0.14, 0.52],
      [0.28, 0.36],
      [0.39, 0.12],
      [0.42, -0.15],
      // Forehead / brow
      [-0.36, -0.34],
      [-0.18, -0.44],
      [0, -0.48],
      [0.18, -0.44],
      [0.36, -0.34],
      // Eyes
      [-0.22, -0.12],
      [-0.12, -0.14],
      [-0.18, -0.08],
      [0.22, -0.12],
      [0.12, -0.14],
      [0.18, -0.08],
      // Nose bridge & tip
      [0, -0.14],
      [0, 0.02],
      [0, 0.16],
      [-0.08, 0.18],
      [0.08, 0.18],
      // Mouth
      [-0.16, 0.32],
      [0, 0.30],
      [0.16, 0.32],
      [0, 0.37],
    ];

    const edges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
      [0, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 8],
      [14, 15], [15, 16], [16, 14],
      [17, 18], [18, 19], [19, 17],
      [11, 20], [20, 21], [21, 22], [22, 23], [22, 24], [23, 24],
      [14, 20], [17, 20], [15, 21], [18, 21],
      [25, 26], [26, 27], [27, 28], [28, 25],
      [22, 26], [23, 25], [24, 27], [28, 4],
    ];

    const draw = () => {
      t += 0.022;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Grid background
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.34;
      const yaw = (poseDrift * Math.PI) / 180 + Math.sin(t * 0.7) * 0.04;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      const projected = baseNodes.map(([nx, ny], idx) => {
        const spoofScale = spoofMode ? (idx % 2 === 0 ? 1.11 : 0.92) : 1;
        const z = (1 - Math.abs(nx)) * 0.28;
        const px = nx * spoofScale * cosY + z * sinY;
        const py = ny * (spoofMode ? 0.94 : 1) + Math.sin(t + idx * 0.2) * 0.004;
        return [cx + px * scale, cy + py * scale] as [number, number];
      });

      // Mesh edges
      ctx.strokeStyle = spoofMode
        ? "rgba(248, 113, 113, 0.45)"
        : "rgba(200, 155, 110, 0.42)";
      ctx.lineWidth = 1.1;
      for (const [a, b] of edges) {
        const p1 = projected[a];
        const p2 = projected[b];
        if (!p1 || !p2) continue;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      // Highlight inter-ocular measurement line
      const leftEye = projected[14];
      const rightEye = projected[17];
      if (leftEye && rightEye) {
        ctx.strokeStyle = "#F4F1EA";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(leftEye[0], leftEye[1]);
        ctx.lineTo(rightEye[0], rightEye[1]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Landmark nodes
      for (let i = 0; i < projected.length; i++) {
        const [x, y] = projected[i];
        ctx.fillStyle = spoofMode ? "#FCA5A5" : i === 22 ? "#F4F1EA" : "#D6B48C";
        ctx.beginPath();
        ctx.arc(x, y, i === 14 || i === 17 || i === 22 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scanning laser line
      const scanY = ((Math.sin(t * 1.4) + 1) / 2) * h;
      const grad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
      grad.addColorStop(0, "rgba(200,155,110,0)");
      grad.addColorStop(
        0.5,
        spoofMode ? "rgba(248,113,113,0.35)" : "rgba(214,180,140,0.32)"
      );
      grad.addColorStop(1, "rgba(200,155,110,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 12, w, 24);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [poseDrift, spoofMode]);

  const handleGenerateKeypair = async () => {
    audioEngine.playClickHarmonic();
    const payload = `${rawRatios.quantizedVector}|salt=${salt}|kdf=PBKDF2-SHA256`;
    const digest = await sha256Hex(payload);
    setGeneratedHex(digest);
    const baselineMatch = !spoofMode && digest === keyHistory[keyHistory.length - 1]?.hex
      ? true
      : !spoofMode;
    setKeyHistory((prev) => [
      {
        label: spoofMode
          ? `REJECTED SUBJECT (YAW ${poseDrift}°)`
          : `GENERATED KEYPAIR (YAW ${poseDrift}°)`,
        hex: digest,
        match: baselineMatch,
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <Fingerprint className="h-3.5 w-3.5" />
            <span>BIOMETRIC KEYGEN STUDIO // FACEMESH + SALTED PBKDF2</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            Facial-Keygen
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playHoverTick();
              setSpoofMode((s) => !s);
            }}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
              spoofMode
                ? "border-red-400/60 bg-red-500/15 text-red-300"
                : "border-white/15 bg-[#09090B] text-zinc-300 hover:border-[#C89B6E]"
            }`}
          >
            {spoofMode ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span>{spoofMode ? "UNAUTHORIZED FACE ACTIVE" : "SIMULATE UNAUTHORIZED FACE"}</span>
          </button>

          <button
            type="button"
            data-cursor="KEYGEN"
            onClick={() => {
              void handleGenerateKeypair();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#F4F1EA] cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>GENERATE KEYPAIR</span>
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Animated Canvas Facial Mesh */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-6">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-400">
            <span>468-NODE MESH PROJECTION</span>
            <span className={spoofMode ? "text-red-400" : "text-emerald-400"}>
              {spoofMode ? "GEOMETRY MISMATCH" : "POSE NORMALIZED"}
            </span>
          </div>

          <div className="my-4 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={460}
              height={310}
              className="w-full max-w-[460px] rounded-xl border border-white/[0.06] bg-[#09090B]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 font-mono text-[10px]">
              <div className="flex justify-between text-zinc-400">
                <span>SIMULATED HEAD YAW</span>
                <span className="text-[#D6B48C]">{poseDrift}°</span>
              </div>
              <input
                type="range"
                min={-15}
                max={15}
                value={poseDrift}
                onChange={(e) => setPoseDrift(Number(e.target.value))}
                className="w-full accent-[#C89B6E]"
              />
            </label>

            <label className="space-y-1.5 font-mono text-[10px]">
              <div className="flex justify-between text-zinc-400">
                <span>QUANTIZER TOLERANCE BAND</span>
                <span className="text-[#D6B48C]">±{toleranceBand.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.08}
                step={0.01}
                value={toleranceBand}
                onChange={(e) => setToleranceBand(Number(e.target.value))}
                className="w-full accent-[#C89B6E]"
              />
            </label>
          </div>
        </div>

        {/* Right: Ratios, Entropy Meter, SHA-256 Output */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* Live Landmark Ratios */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              <span>LIVE LANDMARK RATIOS</span>
              <span className="text-[#D6B48C]">VECTOR: [{rawRatios.quantizedVector}]</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "IOD / WIDTH", val: rawRatios.iod },
                { label: "NASAL / PHILTRUM", val: rawRatios.nasal },
                { label: "JAW SYMMETRY", val: rawRatios.jaw },
                { label: "ORBITAL DEPTH", val: rawRatios.orbital },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-[#09090B] p-3 font-mono"
                >
                  <div className="text-[9px] tracking-[0.14em] text-zinc-500">
                    {item.label}
                  </div>
                  <div className="mt-1 text-base font-bold text-[#F4F1EA]">
                    {item.val.toFixed(4)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Entropy Meter */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono">
            <div className="flex items-center justify-between text-[10px] tracking-[0.18em]">
              <span className="text-zinc-400">ENTROPY METER (PBKDF2 100K ROUNDS)</span>
              <span className="font-bold text-[#D6B48C]">{entropyBits}-BIT SECURITY</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C89B6E] to-[#F4F1EA] transition-all duration-300"
                style={{ width: `${Math.round((entropyBits / 256) * 100)}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-400">
              <span>SALT:</span>
              <input
                type="text"
                value={salt}
                onChange={(e) => setSalt(e.target.value)}
                aria-label="KDF Salt"
                className="flex-1 rounded-lg border border-white/10 bg-[#09090B] px-3 py-1.5 text-xs text-[#F4F1EA] focus:border-[#C89B6E] focus:outline-none"
              />
            </div>
          </div>

          {/* Deterministic SHA-256 Output */}
          <div className="flex-1 rounded-2xl border border-[#C89B6E]/35 bg-[#0D0D11] p-5 font-mono">
            <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-[#D6B48C]">
              <span>DETERMINISTIC SHA-256 HEX KEY</span>
              <span>{spoofMode ? "DIVERGED" : "REPRODUCIBLE"}</span>
            </div>
            <div className="mt-3 break-all rounded-xl border border-white/10 bg-[#09090B] p-3.5 text-xs leading-relaxed text-[#F4F1EA]">
              0x{generatedHex}
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                DERIVATION LOG
              </div>
              {keyHistory.map((entry, idx) => (
                <div
                  key={`${idx}-${entry.hex.slice(0, 8)}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#111114] px-3 py-2 text-[10px]"
                >
                  <span
                    className={entry.match ? "text-emerald-300" : "text-red-300"}
                  >
                    {entry.label}
                  </span>
                  <span className="truncate text-zinc-400">
                    0x{entry.hex.slice(0, 16)}...{entry.hex.slice(-8)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. AIRGESTURE // TOUCHLESS CLASSROOM PRESENTATION CONTROLLER              */
/* -------------------------------------------------------------------------- */
type GestureMode = "Pinch" | "Palm" | "Swipe" | "Fist";

const LECTURE_SLIDES = [
  {
    index: "01 / 05",
    title: "Touchless Classroom HCI",
    subtitle: "Zero-Hardware Webcam Control Built on a Lecturer's Request",
    bullets: [
      "Replaces podium mice and laser clickers with a single standard classroom webcam.",
      "Runs locally at 30+ FPS using OpenCV + MediaPipe 21-point hand skeletal tracking.",
      "Built for real auditorium lighting without specialized IR depth sensors.",
    ],
    diagramLabel: "WEBCAM -> MEDIAPIPE -> EMA -> OS HOOK",
  },
  {
    index: "02 / 05",
    title: "21-Keypoint Hand Topology",
    subtitle: "Euclidean Finger Topology & Thumb-Index Pinch Geometry",
    bullets: [
      "Extracts 3D wrist, MCP, PIP, DIP, and fingertip coordinates per video frame.",
      "Computes scale-invariant normalized distances relative to palm span (0 -> 9).",
      "Detects intentional gesture states while rejecting passive speaker hand movement.",
    ],
    diagramLabel: "WRIST[0] · THUMB[4] · INDEX[8] · PINKY[20]",
  },
  {
    index: "03 / 05",
    title: "EMA Coordinate Smoothing",
    subtitle: "Eliminating Micro-Jitter During Projected Pointer Sessions",
    bullets: [
      "Exponential Moving Average (alpha = 0.28) dampens webcam sensor noise.",
      "Hysteresis dead-zone prevents accidental double-clicks at pinch threshold.",
      "Smooth screen-space interpolation maps naturally across 16:9 lecture projectors.",
    ],
    diagramLabel: "S_t = α·X_t + (1 - α)·S_{t-1}",
  },
  {
    index: "04 / 05",
    title: "Deterministic OS Event Bridge",
    subtitle: "Mapping Gestures to Keynote, PowerPoint, and PDF Viewers",
    bullets: [
      "Swipe transitions slide decks forward or backward with cooldown debouncing.",
      "Pinch locks focus zoom onto complex architectural diagrams mid-lecture.",
      "Open Palm freezes pointer tracking when the lecturer turns to the whiteboard.",
    ],
    diagramLabel: "PYAUTOGUI // KEY_RIGHT / ZOOM / HOLD",
  },
  {
    index: "05 / 05",
    title: "Live Classroom Deployment",
    subtitle: "Low-Latency Execution Across University Seminar Halls",
    bullets: [
      "Zero cloud round-trips; runs entirely offline on standard faculty laptops.",
      "Fist gesture locks the controller safely during Q&A discussions.",
      "Modular profile bindings adapt across Linux X11, macOS, and Windows.",
    ],
    diagramLabel: "30.4 FPS · 11ms PIPELINE LATENCY",
  },
];

function AirGestureShowcase() {
  const [gesture, setGesture] = useState<GestureMode>("Swipe");
  const [slideIdx, setSlideIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const [emaAlpha, setEmaAlpha] = useState(0.28);
  const [osEvents, setOsEvents] = useState<string[]>([
    "[INIT] MediaPipe Hands initialized (21 keypoints @ 30 FPS)",
    "[READY] Calibration complete | gesture state machine armed",
  ]);

  const triggerGesture = (mode: GestureMode) => {
    audioEngine.playClickHarmonic();
    setGesture(mode);

    if (mode === "Fist") {
      setLocked((prev) => {
        const next = !prev;
        setOsEvents((e) => [
          `[FIST] Controller ${next ? "LOCKED (safe Q&A mode)" : "UNLOCKED"}`,
          ...e.slice(0, 6),
        ]);
        return next;
      });
      return;
    }

    if (locked) {
      setOsEvents((e) => [
        `[IGNORED] ${mode.toUpperCase()} blocked while FIST lock is active`,
        ...e.slice(0, 6),
      ]);
      return;
    }

    if (mode === "Palm") {
      setPaused((prev) => {
        const next = !prev;
        setOsEvents((e) => [
          `[PALM] Tracking ${next ? "PAUSED (Hold state)" : "RESUMED"}`,
          ...e.slice(0, 6),
        ]);
        return next;
      });
    } else if (mode === "Pinch") {
      setPaused(false);
      setZoomed((prev) => {
        const next = !prev;
        setOsEvents((e) => [
          `[PINCH] Diagram Spotlight Zoom ${next ? "ENGAGED (1.12x)" : "RESET"}`,
          ...e.slice(0, 6),
        ]);
        return next;
      });
    } else if (mode === "Swipe") {
      setPaused(false);
      setSlideIdx((prev) => {
        const next = (prev + 1) % LECTURE_SLIDES.length;
        setOsEvents((e) => [
          `[SWIPE ->] Dispatched KEY_RIGHT -> Slide ${next + 1}/${LECTURE_SLIDES.length}`,
          ...e.slice(0, 6),
        ]);
        return next;
      });
    }
  };

  const slide = LECTURE_SLIDES[slideIdx];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <Hand className="h-3.5 w-3.5" />
            <span>TOUCHLESS CLASSROOM PRESENTATION CONTROLLER</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            AirGesture
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="rounded-full border border-white/10 bg-[#09090B] px-3 py-1.5 text-zinc-300">
            EMA α = {emaAlpha.toFixed(2)}
          </span>
          <span
            className={`rounded-full border px-3 py-1.5 ${
              locked
                ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
                : paused
                  ? "border-zinc-500/40 bg-zinc-800 text-zinc-300"
                  : "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {locked ? "INPUT LOCKED" : paused ? "TRACKING PAUSED" : "30.4 FPS LIVE"}
          </span>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Gesture Mode Controller + Hand Topology */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-4">
          <div className="space-y-3">
            <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400">
              GESTURE MODE TRIGGERS
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { mode: "Swipe", desc: "Next Slide" },
                  { mode: "Pinch", desc: "Focus Zoom" },
                  { mode: "Palm", desc: "Pause Track" },
                  { mode: "Fist", desc: "Lock Input" },
                ] as const
              ).map((item) => {
                const active = gesture === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    data-cursor="GESTURE"
                    onClick={() => triggerGesture(item.mode)}
                    className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-[#C89B6E] bg-[#1B1510] text-[#F4F1EA]"
                        : "border-white/10 bg-[#09090B] text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <div className="font-mono text-xs font-bold text-[#D6B48C]">
                      {item.mode.toUpperCase()}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-zinc-400">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 21-Keypoint Hand Skeleton Visualizer */}
          <div className="rounded-xl border border-white/[0.07] bg-[#09090B] p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-zinc-500">
              <span>21-KEYPOINT HAND SKELETON</span>
              <span className="text-[#C89B6E]">{gesture.toUpperCase()}</span>
            </div>
            <svg viewBox="0 0 220 140" className="h-32 w-full">
              {/* Palm hub */}
              <circle cx="110" cy="112" r="5" fill="#F4F1EA" />
              {[
                { x: 56, y: gesture === "Fist" ? 95 : 74 },
                {
                  x: 84,
                  y: gesture === "Fist" ? 88 : gesture === "Pinch" ? 66 : 30,
                },
                { x: 108, y: gesture === "Fist" ? 86 : 22 },
                { x: 132, y: gesture === "Fist" ? 88 : 28 },
                { x: 156, y: gesture === "Fist" ? 92 : 42 },
              ].map((tip, idx) => {
                const midX = (110 + tip.x) / 2;
                const midY = (112 + tip.y) / 2;
                return (
                  <g key={idx}>
                    <line
                      x1="110"
                      y1="112"
                      x2={midX}
                      y2={midY}
                      stroke="#C89B6E"
                      strokeWidth="2"
                      strokeOpacity="0.65"
                    />
                    <line
                      x1={midX}
                      y1={midY}
                      x2={tip.x}
                      y2={tip.y}
                      stroke="#D6B48C"
                      strokeWidth="2"
                    />
                    <circle cx={midX} cy={midY} r="3" fill="#C89B6E" />
                    <circle
                      cx={tip.x}
                      cy={tip.y}
                      r={gesture === "Pinch" && idx <= 1 ? 4.5 : 3.2}
                      fill={gesture === "Pinch" && idx <= 1 ? "#34D399" : "#F4F1EA"}
                    />
                  </g>
                );
              })}
              {gesture === "Pinch" && (
                <line
                  x1="56"
                  y1="74"
                  x2="84"
                  y2="66"
                  stroke="#34D399"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
              )}
            </svg>
          </div>

          <label className="space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between text-zinc-400">
              <span>EMA SMOOTHING ALPHA</span>
              <span className="text-[#D6B48C]">{emaAlpha.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.6}
              step={0.02}
              value={emaAlpha}
              onChange={(e) => setEmaAlpha(Number(e.target.value))}
              className="w-full accent-[#C89B6E]"
            />
          </label>
        </div>

        {/* Right: Simulated Classroom Slide Deck */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B6E]/35 bg-[#0B0B0F] p-6 sm:p-10">
            {paused && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#09090B]/80 backdrop-blur-xs">
                <div className="rounded-2xl border border-[#C89B6E]/50 bg-[#111114] px-6 py-4 text-center font-mono">
                  <div className="text-xs font-bold tracking-[0.2em] text-[#D6B48C]">
                    PALM HOLD ENGAGED
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    Pointer & slide triggers frozen. Click PALM again to resume.
                  </div>
                </div>
              </div>
            )}

            <div
              className={`flex flex-1 flex-col justify-between transition-transform duration-300 ${
                zoomed ? "scale-[1.03]" : "scale-100"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-400">
                <span>PROJECTOR OUTPUT // 1920×1080</span>
                <span className="text-[#D6B48C]">SLIDE {slide.index}</span>
              </div>

              <div className="my-6 space-y-4">
                <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#F4F1EA] sm:text-4xl">
                  {slide.title}
                </h2>
                <p className="font-serif text-xl italic text-[#D6B48C]">
                  {slide.subtitle}
                </p>
                <ul className="space-y-3 pt-2">
                  {slide.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300 sm:text-base"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C89B6E]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <div className="rounded-lg border border-white/10 bg-[#111114] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#D6B48C]">
                  {slide.diagramLabel}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (locked) return;
                      audioEngine.playHoverTick();
                      setSlideIdx(
                        (s) => (s - 1 + LECTURE_SLIDES.length) % LECTURE_SLIDES.length
                      );
                    }}
                    aria-label="Previous slide"
                    className="rounded-full border border-white/10 bg-[#111114] p-2 text-zinc-300 hover:border-[#C89B6E] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGesture("Swipe")}
                    aria-label="Next slide"
                    className="rounded-full border border-white/10 bg-[#111114] p-2 text-zinc-300 hover:border-[#C89B6E] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* OS Event Log */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4 font-mono text-xs">
            <div className="mb-2 text-[9px] tracking-[0.2em] text-zinc-500">
              OS AUTOMATION HOOK STREAM
            </div>
            <div className="space-y-1">
              {osEvents.slice(0, 3).map((ev, idx) => (
                <div key={`${idx}-${ev}`} className="text-zinc-300">
                  {ev}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. LOCAL AI INFRASTRUCTURE // CONTROL PLANE & INTERTALK BUS               */
/* -------------------------------------------------------------------------- */
interface AgentNode {
  handle: "@antigravity" | "@hermes" | "@claude_code" | "@openclaw";
  role: string;
  status: "ACTIVE" | "EXECUTING" | "STANDBY" | "IDLE";
  quota: string;
  model: string;
}

interface ChannelMessage {
  id: string;
  channel: "#handoffs" | "#tasks";
  sender: string;
  title: string;
  body: string;
  time: string;
}

const INITIAL_AGENTS: AgentNode[] = [
  {
    handle: "@antigravity",
    role: "Orchestrator & Architectural Lead",
    status: "ACTIVE",
    quota: "68% Remaining",
    model: "gemini-3.8-flash",
  },
  {
    handle: "@hermes",
    role: "Autonomous Batch Worker (Free Quota)",
    status: "EXECUTING",
    quota: "Local / Unlimited",
    model: "qwen2.5-coder:14b",
  },
  {
    handle: "@claude_code",
    role: "Deep Refactor & Test Auditor",
    status: "STANDBY",
    quota: "84% Remaining",
    model: "sonnet-4",
  },
  {
    handle: "@openclaw",
    role: "Browser & DOM Automation Runner",
    status: "IDLE",
    quota: "Local CDP",
    model: "llama-3.3-70b-q4",
  },
];

const INITIAL_CHANNEL_MESSAGES: ChannelMessage[] = [
  {
    id: "m1",
    channel: "#handoffs",
    sender: "@antigravity",
    title: "Quota Handoff -> Batch Verification",
    body: "Routing 12 pending portal verification checks to @hermes via MCP SSE :8001.",
    time: "14:02:11",
  },
  {
    id: "m2",
    channel: "#handoffs",
    sender: "@hermes",
    title: "Task Claimed",
    body: "Acquired SQLite WAL lock on intertalk.db. Executing batch with local runtime.",
    time: "14:02:14",
  },
  {
    id: "m3",
    channel: "#tasks",
    sender: "@openclaw",
    title: "DOM Telemetry Synced",
    body: "Verified 4 applications in Mission Control graph. Zero duplicate entries.",
    time: "14:04:09",
  },
];

function LocalAiInfraShowcase() {
  const [agents, setAgents] = useState<AgentNode[]>(INITIAL_AGENTS);
  const [activeChannel, setActiveChannel] = useState<"#handoffs" | "#tasks">(
    "#handoffs"
  );
  const [messages, setMessages] =
    useState<ChannelMessage[]>(INITIAL_CHANNEL_MESSAGES);
  const [draft, setDraft] = useState("");
  const [selectedModel, setSelectedModel] = useState("qwen2.5-coder:14b");

  const dispatchMessage = (text: string, channel = activeChannel) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    audioEngine.playClickHarmonic();
    const now = new Date().toTimeString().slice(0, 8);
    const id = `msg-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id,
        channel,
        sender: "@antigravity",
        title: channel === "#handoffs" ? "Delegated Handoff" : "Task Dispatch",
        body: trimmed,
        time: now,
      },
    ]);
    setDraft("");

    window.setTimeout(() => {
      setAgents((prev) =>
        prev.map((a) =>
          a.handle === "@hermes" ? { ...a, status: "EXECUTING" } : a
        )
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `${id}-reply`,
          channel,
          sender: "@hermes",
          title: "ACK // Local Runtime",
          body: `Picked up "${trimmed.slice(0, 48)}" on ${selectedModel} (SQLite WAL commit 0.7ms).`,
          time: new Date().toTimeString().slice(0, 8),
        },
      ]);
    }, 550);
  };

  const filteredMessages = messages.filter((m) => m.channel === activeChannel);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <Network className="h-3.5 w-3.5" />
            <span>LOCAL AI CONTROL PLANE // INTERTALK MCP SSE :8001</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            Local AI Infrastructure
          </h1>
        </div>

        <button
          type="button"
          data-cursor="HANDOFF"
          onClick={() =>
            dispatchMessage(
              "Execute background AST audit & log telemetry to Mission Control",
              "#handoffs"
            )
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] hover:bg-[#F4F1EA] cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>TRIGGER QUOTA HANDOFF</span>
        </button>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Agent Roster */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-4">
          <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400">
            AGENT ROSTER (4 LINKED)
          </div>
          <div className="space-y-2.5">
            {agents.map((agent) => (
              <div
                key={agent.handle}
                className="rounded-xl border border-white/10 bg-[#09090B] p-3.5 font-mono"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D6B48C]">
                    {agent.handle}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] ${
                      agent.status === "EXECUTING"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : agent.status === "ACTIVE"
                          ? "bg-[#C89B6E]/20 text-[#D6B48C]"
                          : "bg-white/5 text-zinc-400"
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-300">{agent.role}</div>
                <div className="mt-2 flex justify-between text-[10px] text-zinc-500">
                  <span>{agent.model}</span>
                  <span>{agent.quota}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Live #handoffs / #tasks Channel Stream */}
        <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2 font-mono text-[11px]">
              {(["#handoffs", "#tasks"] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setActiveChannel(ch)}
                  className={`rounded-full px-3 py-1 transition-colors cursor-pointer ${
                    activeChannel === ch
                      ? "bg-[#C89B6E] font-bold text-[#09090B]"
                      : "border border-white/10 text-zinc-400 hover:text-[#F4F1EA]"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10px] text-emerald-400">
              SSE STREAM LIVE
            </span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-white/[0.07] bg-[#111114] p-3.5 font-mono"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-[#D6B48C]">{msg.sender}</span>
                  <span className="text-zinc-500">{msg.time}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#F4F1EA]">
                  {msg.title}
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-zinc-300">
                  {msg.body}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatchMessage(draft);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Post to ${activeChannel}...`}
              className="flex-1 rounded-xl border border-white/10 bg-[#111114] px-3.5 py-2 font-mono text-xs text-[#F4F1EA] placeholder:text-zinc-600 focus:border-[#C89B6E] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C89B6E] px-4 py-2 font-mono text-[11px] font-bold text-[#09090B] hover:bg-[#F4F1EA] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>SEND</span>
            </button>
          </form>
        </div>

        {/* Right: Local LLM Runtime Status */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono lg:col-span-3">
          <div className="text-[10px] tracking-[0.2em] text-zinc-400">
            LOCAL LLM RUNTIME STATUS
          </div>

          <div className="space-y-2.5">
            {[
              { name: "FastAPI Control Plane", meta: ":8000 · 2.1ms p95", ok: true },
              { name: "MCP SSE Transport", meta: ":8001/sse · 4 peers", ok: true },
              { name: "SQLite WAL Ledger", meta: "intertalk.db · 0.7ms lock", ok: true },
            ].map((svc) => (
              <div
                key={svc.name}
                className="rounded-xl border border-white/10 bg-[#09090B] p-3"
              >
                <div className="flex items-center justify-between text-xs text-[#F4F1EA]">
                  <span>{svc.name}</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div className="mt-1 text-[10px] text-zinc-500">{svc.meta}</div>
              </div>
            ))}
          </div>

          <div className="mt-2 text-[10px] tracking-[0.18em] text-zinc-400">
            LOADED LOCAL MODELS
          </div>
          <div className="space-y-2">
            {[
              { id: "qwen2.5-coder:14b", tps: "42 tok/s", vram: "9.8 GB" },
              { id: "llama-3.3-70b-q4", tps: "18 tok/s", vram: "38.4 GB" },
              { id: "nomic-embed-text", tps: "310 vec/s", vram: "0.6 GB" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  selectedModel === m.id
                    ? "border-[#C89B6E] bg-[#171411]"
                    : "border-white/10 bg-[#09090B]"
                }`}
              >
                <div className="text-xs font-bold text-[#F4F1EA]">{m.id}</div>
                <div className="mt-1 flex justify-between text-[10px] text-[#D6B48C]">
                  <span>{m.tps}</span>
                  <span>VRAM {m.vram}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05. AGENTIP // X402 BASE L2 MICROPAYMENT TERMINAL                          */
/* -------------------------------------------------------------------------- */
interface SettlementEntry {
  id: string;
  endpoint: string;
  amount: string;
  txHash: string;
  latency: string;
  status: "SETTLED";
}

const X402_ENDPOINTS = [
  {
    path: "/v1/inference/summarize",
    price: "0.0025",
    description: "Structured technical paper summarization",
    responsePreview: '{"summary":"EIP-7702 introduces account abstraction delegation...","tokens":412}',
  },
  {
    path: "/v1/osint/whois-enrich",
    price: "0.0050",
    description: "Domain WHOIS + ASN threat graph enrichment",
    responsePreview: '{"asn":"AS13335","risk_score":0.14,"linked_ips":3}',
  },
  {
    path: "/v1/agent/tip",
    price: "0.0100",
    description: "Autonomous creator micropayment settlement",
    responsePreview: '{"credited":true,"recipient":"ayush.base.eth","amount_usdc":"0.0100"}',
  },
];

function AgenTipShowcase() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [balance, setBalance] = useState(24.85);
  const [phase, setPhase] = useState<"IDLE" | "402_CHALLENGE" | "SETTLED">("402_CHALLENGE");
  const [nonceCounter, setNonceCounter] = useState(4912);
  const [settlements, setSettlements] = useState<SettlementEntry[]>([
    {
      id: "tx-1",
      endpoint: "/v1/inference/summarize",
      amount: "0.0025 USDC",
      txHash: "0x9a4f...c81e",
      latency: "310ms",
      status: "SETTLED",
    },
    {
      id: "tx-2",
      endpoint: "/v1/agent/tip",
      amount: "0.0100 USDC",
      txHash: "0x3b72...90a4",
      latency: "285ms",
      status: "SETTLED",
    },
  ]);

  const activeEndpoint = X402_ENDPOINTS[selectedIdx];

  const handleChallengeRequest = () => {
    audioEngine.playHoverTick();
    setNonceCounter((n) => n + 1);
    setPhase("402_CHALLENGE");
  };

  const handleSignAndSettle = () => {
    audioEngine.playClickHarmonic();
    const cost = Number(activeEndpoint.price);
    setBalance((b) => Math.max(0, Number((b - cost).toFixed(4))));
    setPhase("SETTLED");
    const suffix = (nonceCounter * 7919).toString(16).slice(0, 4).padStart(4, "0");
    const prefix = (nonceCounter * 3571).toString(16).slice(0, 4).padStart(4, "0");
    setSettlements((prev) => [
      {
        id: `tx-${Date.now()}`,
        endpoint: activeEndpoint.path,
        amount: `${activeEndpoint.price} USDC`,
        txHash: `0x${prefix}...${suffix}`,
        latency: "294ms",
        status: "SETTLED",
      },
      ...prev,
    ]);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <Coins className="h-3.5 w-3.5" />
            <span>X402 BASE L2 MICROPAYMENT TERMINAL</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            AgenTip // HTTP 402
          </h1>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2">
            <span className="text-zinc-500">NETWORK: </span>
            <span className="font-bold text-[#F4F1EA]">BASE L2</span>
          </div>
          <div className="rounded-xl border border-[#C89B6E]/40 bg-[#171411] px-3.5 py-2">
            <span className="text-zinc-400">AGENT WALLET: </span>
            <span className="font-bold text-[#D6B48C]">{balance.toFixed(4)} USDC</span>
          </div>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Endpoint Tester */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400">
            ENDPOINT TESTER
          </div>
          <div className="space-y-2.5">
            {X402_ENDPOINTS.map((ep, idx) => (
              <button
                key={ep.path}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setPhase("402_CHALLENGE");
                }}
                className={`w-full rounded-xl border p-3.5 text-left font-mono transition-colors cursor-pointer ${
                  selectedIdx === idx
                    ? "border-[#C89B6E] bg-[#171411]"
                    : "border-white/10 bg-[#09090B] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F4F1EA]">{ep.path}</span>
                  <span className="text-[11px] text-[#D6B48C]">{ep.price} USDC</span>
                </div>
                <div className="mt-1 text-[10px] text-zinc-400">{ep.description}</div>
              </button>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={handleChallengeRequest}
              className="flex-1 rounded-full border border-white/15 bg-[#09090B] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F4F1EA] hover:border-[#C89B6E] cursor-pointer"
            >
              1. SEND GET REQUEST
            </button>
            <button
              type="button"
              data-cursor="PAY"
              onClick={handleSignAndSettle}
              className="flex-1 rounded-full bg-[#C89B6E] px-4 py-2.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#09090B] hover:bg-[#F4F1EA] cursor-pointer"
            >
              2. SIGN &amp; SETTLE USDC
            </button>
          </div>
        </div>

        {/* Right Top: HTTP 402 Challenge Inspector */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 font-mono">
            <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-3 text-[10px] tracking-[0.18em]">
              <span className="text-zinc-400">HTTP 402 CHALLENGE INSPECTOR</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-bold ${
                  phase === "SETTLED"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-amber-500/15 text-amber-300"
                }`}
              >
                {phase === "SETTLED" ? "200 OK // PROOF VERIFIED" : "402 PAYMENT REQUIRED"}
              </span>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#09090B] p-4 text-[11px] leading-relaxed text-zinc-300">
{phase === "SETTLED"
  ? `HTTP/1.1 200 OK
X-PAYMENT-RESPONSE: settled-on-base-l2
X-SETTLEMENT-TX: ${settlements[0]?.txHash ?? "0x9a4f...c81e"}

${activeEndpoint.responsePreview}`
  : `HTTP/1.1 402 Payment Required
WWW-Authenticate: x402 scheme="exact", network="base"
Content-Type: application/json

{
  "x402Version": 1,
  "accepts": [{
    "scheme": "exact",
    "network": "base",
    "asset": "USDC (0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913)",
    "maxAmountRequired": "${activeEndpoint.price}",
    "resource": "${activeEndpoint.path}",
    "nonce": "0x${nonceCounter.toString(16)}"
  }]
}`}
            </pre>
          </div>

          {/* Base L2 USDC Settlement Log */}
          <div className="flex-1 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono">
            <div className="mb-3 flex items-center justify-between text-[10px] tracking-[0.18em] text-zinc-400">
              <span>BASE L2 USDC SETTLEMENT LOG (PRISMA LEDGER)</span>
              <span className="text-[#D6B48C]">{settlements.length} RECEIPTS</span>
            </div>

            <div className="space-y-2">
              {settlements.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#09090B] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[#F4F1EA]">{s.endpoint}</span>
                  <span className="text-[#D6B48C]">{s.amount}</span>
                  <span className="text-zinc-400">{s.txHash}</span>
                  <span className="text-zinc-500">{s.latency}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-300">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06. CUSTOMISED AI TUTORS // ADAPTIVE SYLLABUS WORKSPACE (STRICT PRIVACY)   */
/* -------------------------------------------------------------------------- */
interface StudyDay {
  day: string;
  topic: string;
  hours: number;
  missed: boolean;
}

const INITIAL_STUDY_PLAN: StudyDay[] = [
  { day: "MON", topic: "Module 01 · Core Foundations", hours: 2.0, missed: false },
  { day: "TUE", topic: "Module 02 · Applied Mechanisms", hours: 2.0, missed: false },
  { day: "WED", topic: "Module 03 · Case Synthesis", hours: 2.0, missed: false },
  { day: "THU", topic: "Module 04 · Diagnostic Drills", hours: 2.0, missed: false },
  { day: "FRI", topic: "Module 05 · Cumulative Review", hours: 2.0, missed: false },
];

const GROUNDED_QA_PROMPTS = [
  {
    q: "How does spaced repetition interact with missed study sessions?",
    a: "When a scheduled review interval is missed, the PostgreSQL planner splits overdue items into 25-minute micro-blocks and prioritizes high-decay cards across the next 48 hours without exceeding daily cognitive load limits.",
    citation: "[Source: Adaptive Learning Handbook, Ch. 4.2, p. 114]",
  },
  {
    q: "Why restrict answers strictly to indexed syllabus textbooks?",
    a: "Strict retrieval-grounded generation enforces citation verification against client-supplied PDF chunks before output, eliminating unverified external claims and aligning every answer with exam rubrics.",
    citation: "[Source: Curriculum Engineering Spec, Sec. 2.1, p. 38]",
  },
  {
    q: "How do Web Workspace and Telegram bot sessions stay synchronized?",
    a: "Both clients write mastery scores and question history to the same isolated tenant PostgreSQL schema via FastAPI webhooks, ensuring real-time flashcard queue parity across desktop and mobile.",
    citation: "[Source: System Architecture Notes, Sec. 5.4, p. 79]",
  },
];

const FLASHCARDS = [
  {
    front: "What prevents LLM hallucinations in textbook-grounded RAG?",
    back: "Strict context-only prompting + mandatory inline page/chapter citation extraction from verified vector chunks.",
  },
  {
    front: "How does the PostgreSQL scheduler react when Day 2 is skipped?",
    back: "It redistributes unfinished topic weight proportionally across remaining active days while capping max daily load.",
  },
  {
    front: "How is client syllabus privacy enforced across deployments?",
    back: "Per-client isolated database schemas and dedicated vector namespaces with zero cross-tenant sharing.",
  },
];

function CustomisedTutorsShowcase() {
  const [qaIdx, setQaIdx] = useState(0);
  const [studyPlan, setStudyPlan] = useState<StudyDay[]>(INITIAL_STUDY_PLAN);
  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [masteryPct, setMasteryPct] = useState(74);

  const toggleMissedDay = (index: number) => {
    audioEngine.playClickHarmonic();
    setStudyPlan((prev) => {
      const next = prev.map((d, idx) =>
        idx === index ? { ...d, missed: !d.missed } : d
      );
      const totalTargetHours = 10;
      const activeCount = next.filter((d) => !d.missed).length;
      const perActive = activeCount > 0 ? Number((totalTargetHours / activeCount).toFixed(1)) : 0;
      return next.map((d) => ({
        ...d,
        hours: d.missed ? 0 : perActive,
      }));
    });
  };

  const handleCardRating = (delta: number) => {
    audioEngine.playHoverTick();
    setMasteryPct((m) => Math.max(15, Math.min(100, m + delta)));
    setRevealed(false);
    setCardIdx((i) => (i + 1) % FLASHCARDS.length);
  };

  const activeQa = GROUNDED_QA_PROMPTS[qaIdx];
  const activeCard = FLASHCARDS[cardIdx];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>ADAPTIVE SYLLABUS WORKSPACE // CLIENT-ISOLATED RAG</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            Adaptive AI Tutor Workspace
          </h1>
        </div>

        <a
          href="mailto:ayush.avarch@gmail.com?subject=Customised%20AI%20Tutor%20Bot%20Request"
          data-cursor="EMAIL"
          className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#F4F1EA]"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>Request a Customised Bot</span>
        </a>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Textbook-Grounded Q&A Preview */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
              <span className="text-[#D6B48C]">TEXTBOOK-GROUNDED Q&amp;A PREVIEW</span>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
                100% CITED
              </span>
            </div>

            <div className="space-y-2">
              {GROUNDED_QA_PROMPTS.map((item, idx) => (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => {
                    audioEngine.playHoverTick();
                    setQaIdx(idx);
                  }}
                  className={`w-full rounded-xl border p-3 text-left font-mono text-xs transition-colors cursor-pointer ${
                    qaIdx === idx
                      ? "border-[#C89B6E] bg-[#171411] text-[#F4F1EA]"
                      : "border-white/10 bg-[#111114] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {item.q}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#C89B6E]/35 bg-[#111114] p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#D6B48C]">
              <Bot className="h-3.5 w-3.5" />
              <span>GROUNDED RESPONSE</span>
            </div>
            <p className="text-sm leading-relaxed text-[#F4F1EA]">{activeQa.a}</p>
            <div className="mt-3 inline-block rounded-lg border border-white/10 bg-[#09090B] px-3 py-1.5 font-mono text-[10px] text-[#C89B6E]">
              {activeQa.citation}
            </div>
          </div>
        </div>

        {/* Right: Auto-Rebalancing Schedule + Flashcard Mastery */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* Auto-Rebalancing Schedule */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em]">
              <div className="flex items-center gap-2 text-zinc-300">
                <Calendar className="h-3.5 w-3.5 text-[#C89B6E]" />
                <span>AUTO-REBALANCING SCHEDULE (POSTGRESQL)</span>
              </div>
              <button
                type="button"
                onClick={() => setStudyPlan(INITIAL_STUDY_PLAN)}
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-[#D6B48C] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>RESET WEEK</span>
              </button>
            </div>

            <div className="space-y-2 font-mono text-xs">
              {studyPlan.map((day, idx) => (
                <div
                  key={day.day}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                    day.missed
                      ? "border-red-400/30 bg-red-500/5 text-zinc-500 line-through"
                      : "border-white/10 bg-[#09090B] text-[#F4F1EA]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 font-bold text-[#D6B48C]">{day.day}</span>
                    <span>{day.topic}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[#C89B6E]">{day.hours.toFixed(1)}h</span>
                    <button
                      type="button"
                      onClick={() => toggleMissedDay(idx)}
                      className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] text-zinc-300 hover:border-[#C89B6E] cursor-pointer no-underline"
                    >
                      {day.missed ? "RESTORE" : "MARK MISSED"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Flashcard Mastery Bar & Active Recall Card */}
          <div className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono">
            <div>
              <div className="flex items-center justify-between text-[10px] tracking-[0.18em]">
                <span className="text-zinc-400">FLASHCARD MASTERY (WEB + TELEGRAM SYNC)</span>
                <span className="font-bold text-[#D6B48C]">{masteryPct}% MASTERED</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C89B6E] to-emerald-400 transition-all duration-300"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
            </div>

            <div className="my-4 rounded-xl border border-white/10 bg-[#09090B] p-4">
              <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                ACTIVE RECALL CARD {cardIdx + 1} / {FLASHCARDS.length}
              </div>
              <div className="mt-2 font-sans text-sm font-medium text-[#F4F1EA]">
                {activeCard.front}
              </div>
              {revealed && (
                <div className="mt-3 border-t border-white/10 pt-3 font-sans text-xs leading-relaxed text-[#D6B48C]">
                  {activeCard.back}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="rounded-full border border-[#C89B6E] bg-[#171411] px-4 py-2 text-[10px] font-bold tracking-[0.14em] text-[#D6B48C] hover:bg-[#C89B6E] hover:text-[#09090B] cursor-pointer"
                >
                  REVEAL ANSWER
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCardRating(-4)}
                    className="rounded-full border border-white/15 bg-[#09090B] px-4 py-2 text-[10px] text-zinc-300 hover:border-amber-400 cursor-pointer"
                  >
                    NEEDS REVIEW
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCardRating(6)}
                    className="rounded-full bg-emerald-400/90 px-4 py-2 text-[10px] font-bold text-[#09090B] hover:bg-emerald-300 cursor-pointer"
                  >
                    MASTERED (+6%)
                  </button>
                </div>
              )}
              <span className="text-[10px] text-zinc-500">
                TELEGRAM BOT SYNCED
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07. CITYOS // URBAN OPERATIONS DASHBOARD                                   */
/* -------------------------------------------------------------------------- */
type CivicLayer = "Roadway" | "Drainage" | "Power Grid";

interface CivicTicket {
  id: string;
  ward: string;
  layer: CivicLayer;
  summary: string;
  slaRemainingSec: number;
  severity: "CRITICAL" | "HIGH" | "MODERATE";
  status: "TRIAGED" | "DISPATCHED" | "RESOLVED";
}

const WARDS = [
  { id: "W-01", name: "Central", health: 91 },
  { id: "W-02", name: "Indiranagar", health: 78 },
  { id: "W-03", name: "Koramangala", health: 64 },
  { id: "W-04", name: "Jayanagar", health: 95 },
  { id: "W-05", name: "Whitefield", health: 72 },
  { id: "W-06", name: "Malleshwaram", health: 88 },
];

const INITIAL_TICKETS: CivicTicket[] = [
  {
    id: "CIT-4091",
    ward: "W-03",
    layer: "Drainage",
    summary: "Stormwater culvert blockage near 80ft Road junction",
    slaRemainingSec: 2310,
    severity: "CRITICAL",
    status: "TRIAGED",
  },
  {
    id: "CIT-4092",
    ward: "W-02",
    layer: "Power Grid",
    summary: "Feeder transformer phase drop affecting 12th Main",
    slaRemainingSec: 4120,
    severity: "HIGH",
    status: "DISPATCHED",
  },
  {
    id: "CIT-4093",
    ward: "W-05",
    layer: "Roadway",
    summary: "Arterial asphalt subsidence cluster (4 citizen geo-pins)",
    slaRemainingSec: 8940,
    severity: "MODERATE",
    status: "TRIAGED",
  },
  {
    id: "CIT-4094",
    ward: "W-01",
    layer: "Roadway",
    summary: "Signal controller cabinet outage at MG Circle",
    slaRemainingSec: 1740,
    severity: "CRITICAL",
    status: "DISPATCHED",
  },
];

function formatSla(seconds: number): string {
  const s = Math.max(0, seconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(
    secs
  ).padStart(2, "0")}s`;
}

function CityOsShowcase() {
  const [selectedWard, setSelectedWard] = useState<string>("ALL");
  const [layerFilter, setLayerFilter] = useState<"ALL" | CivicLayer>("ALL");
  const [tickets, setTickets] = useState<CivicTicket[]>(INITIAL_TICKETS);
  const [newLayer, setNewLayer] = useState<CivicLayer>("Roadway");
  const [newSummary, setNewSummary] = useState("");

  // Live SLA countdown timers
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTickets((prev) =>
        prev.map((t) =>
          t.status === "RESOLVED"
            ? t
            : { ...t, slaRemainingSec: Math.max(0, t.slaRemainingSec - 1) }
        )
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const advanceTicket = (id: string) => {
    audioEngine.playClickHarmonic();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === "TRIAGED"
            ? "DISPATCHED"
            : t.status === "DISPATCHED"
              ? "RESOLVED"
              : "RESOLVED";
        return { ...t, status: nextStatus };
      })
    );
  };

  const addTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSummary.trim()) return;
    audioEngine.playClickHarmonic();
    const targetWard = selectedWard === "ALL" ? "W-03" : selectedWard;
    setTickets((prev) => [
      {
        id: `CIT-${4100 + prev.length}`,
        ward: targetWard,
        layer: newLayer,
        summary: newSummary.trim(),
        slaRemainingSec: 3600,
        severity: "HIGH",
        status: "TRIAGED",
      },
      ...prev,
    ]);
    setNewSummary("");
  };

  const filteredTickets = tickets.filter(
    (t) =>
      (selectedWard === "ALL" || t.ward === selectedWard) &&
      (layerFilter === "ALL" || t.layer === layerFilter)
  );

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <MapPin className="h-3.5 w-3.5" />
            <span>CITYOS URBAN OPERATIONS DASHBOARD // WORK IN PROGRESS</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            CityOS Civic Triage
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {(["ALL", "Roadway", "Drainage", "Power Grid"] as const).map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => setLayerFilter(layer)}
              className={`rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
                layerFilter === layer
                  ? "bg-[#C89B6E] font-bold text-[#09090B]"
                  : "border border-white/10 bg-[#09090B] text-zinc-400 hover:text-[#F4F1EA]"
              }`}
            >
              {layer.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Ward Grid + Geo-Report Ingestion */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              <span>WARD TELEMETRY GRID</span>
              <button
                type="button"
                onClick={() => setSelectedWard("ALL")}
                className="text-[#D6B48C] hover:underline cursor-pointer"
              >
                SHOW ALL WARDS
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {WARDS.map((ward) => {
                const count = tickets.filter(
                  (t) => t.ward === ward.id && t.status !== "RESOLVED"
                ).length;
                const active = selectedWard === ward.id;
                return (
                  <button
                    key={ward.id}
                    type="button"
                    onClick={() => setSelectedWard(active ? "ALL" : ward.id)}
                    className={`rounded-xl border p-3 text-left font-mono transition-all cursor-pointer ${
                      active
                        ? "border-[#C89B6E] bg-[#171411]"
                        : "border-white/10 bg-[#09090B] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-[#D6B48C]">{ward.id}</span>
                      <span
                        className={
                          count > 0 ? "text-amber-300" : "text-emerald-400"
                        }
                      >
                        {count} OPEN
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#F4F1EA]">
                      {ward.name}
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#C89B6E]"
                        style={{ width: `${ward.health}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={addTicket}
            className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono"
          >
            <div className="mb-3 text-[10px] tracking-[0.18em] text-zinc-400">
              INGEST GEO-TAGGED CIVIC REPORT
            </div>
            <div className="flex gap-2 mb-2.5">
              {(["Roadway", "Drainage", "Power Grid"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setNewLayer(l)}
                  className={`flex-1 rounded-lg border py-1.5 text-[10px] cursor-pointer ${
                    newLayer === l
                      ? "border-[#C89B6E] bg-[#171411] text-[#D6B48C]"
                      : "border-white/10 bg-[#09090B] text-zinc-400"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe civic issue in ward..."
                className="flex-1 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2 text-xs text-[#F4F1EA] placeholder:text-zinc-600 focus:border-[#C89B6E] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#C89B6E] px-4 py-2 text-[11px] font-bold text-[#09090B] hover:bg-[#F4F1EA] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>LOG</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Civic Tickets & Live SLA Timers */}
        <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-[10px] tracking-[0.2em]">
            <span className="text-zinc-300">
              ACTIVE CIVIC TICKETS ({filteredTickets.length})
            </span>
            <span className="flex items-center gap-1.5 text-[#D6B48C]">
              <Clock className="h-3.5 w-3.5" />
              LIVE SLA COUNTDOWN
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#111114] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="font-bold text-[#D6B48C]">{ticket.id}</span>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-zinc-300">
                      {ticket.ward}
                    </span>
                    <span className="rounded border border-[#C89B6E]/30 px-2 py-0.5 text-[#C89B6E]">
                      {ticket.layer}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 ${
                        ticket.severity === "CRITICAL"
                          ? "bg-red-500/15 text-red-300"
                          : "bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {ticket.severity}
                    </span>
                  </div>
                  <div className="text-sm text-[#F4F1EA]">{ticket.summary}</div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center font-mono">
                  <div className="text-right">
                    <div className="text-[9px] text-zinc-500">SLA TIMER</div>
                    <div
                      className={`text-xs font-bold ${
                        ticket.status === "RESOLVED"
                          ? "text-emerald-400"
                          : "text-[#F4F1EA]"
                      }`}
                    >
                      {ticket.status === "RESOLVED"
                        ? "COMPLETED"
                        : formatSla(ticket.slaRemainingSec)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={ticket.status === "RESOLVED"}
                    onClick={() => advanceTicket(ticket.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[10px] font-bold tracking-[0.12em] cursor-pointer ${
                      ticket.status === "RESOLVED"
                        ? "border border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                        : "bg-[#C89B6E] text-[#09090B] hover:bg-[#F4F1EA]"
                    }`}
                  >
                    {ticket.status === "TRIAGED"
                      ? "DISPATCH"
                      : ticket.status === "DISPATCHED"
                        ? "VERIFY & CLOSE"
                        : "RESOLVED"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08. TRACEGRID // OSINT & CYBERCRIME WORKBENCH                              */
/* -------------------------------------------------------------------------- */
type EntityKind = "Domain" | "IP" | "Wallet" | "Handle";

interface OsintNode {
  id: string;
  kind: EntityKind;
  label: string;
  x: number;
  y: number;
  risk: string;
  details: string[];
}

const OSINT_NODES: OsintNode[] = [
  {
    id: "domain",
    kind: "Domain",
    label: "auth-portal-verify[.]xyz",
    x: 190,
    y: 90,
    risk: "94 / 100 CRITICAL",
    details: [
      "Registrar: NameCheap (registered 4 days ago)",
      "TLS Cert: Let's Encrypt E5, SAN overlap on 3 phishing kits",
      "DNS A-Record resolves to 185.220.101.47",
    ],
  },
  {
    id: "ip",
    kind: "IP",
    label: "185.220.101.47",
    x: 410,
    y: 90,
    risk: "88 / 100 HIGH",
    details: [
      "ASN: AS205100 · Bulletproof VPS cluster",
      "Open Ports: 443 (Nginx reverse proxy), 8443 (C2 panel)",
      "Shared JARM fingerprint with 2 flagged credential harvesters",
    ],
  },
  {
    id: "wallet",
    kind: "Wallet",
    label: "0x8f9C...41b2",
    x: 410,
    y: 235,
    risk: "91 / 100 HIGH",
    details: [
      "Chain: Ethereum + Arbitrum sweep destination",
      "Received 14.2 ETH across 9 victim drain approvals",
      "Funded gas directly from @drop_relay_ops OTC broker",
    ],
  },
  {
    id: "handle",
    kind: "Handle",
    label: "@drop_relay_ops",
    x: 190,
    y: 235,
    risk: "82 / 100 ELEVATED",
    details: [
      "Platform: Public Telegram channel metadata",
      "Posted matching drain wallet address 0x8f9C...41b2",
      "Timezone activity spike: UTC+3 (19:00–02:00)",
    ],
  },
];

const OSINT_EDGES: { from: string; to: string; rel: string }[] = [
  { from: "domain", to: "ip", rel: "DNS A-RECORD" },
  { from: "ip", to: "wallet", rel: "WEBHOOK DRAIN" },
  { from: "wallet", to: "handle", rel: "GAS / OTC LINK" },
  { from: "handle", to: "domain", rel: "KIT PROMO" },
];

const EVIDENCE_TIMELINE = [
  {
    id: "ev-1",
    time: "09:12 UTC",
    kind: "Domain" as EntityKind,
    confidence: "98%",
    title: "Fresh domain registration + Let's Encrypt issuance detected",
  },
  {
    id: "ev-2",
    time: "11:40 UTC",
    kind: "IP" as EntityKind,
    confidence: "94%",
    title: "Passive DNS pivoted to 185.220.101.47 (matching JARM hash)",
  },
  {
    id: "ev-3",
    time: "14:05 UTC",
    kind: "Wallet" as EntityKind,
    confidence: "96%",
    title: "Drain script payload extracts spender 0x8f9C...41b2",
  },
  {
    id: "ev-4",
    time: "16:28 UTC",
    kind: "Handle" as EntityKind,
    confidence: "87%",
    title: "OSINT handle correlation linked @drop_relay_ops to gas funding",
  },
];

function TraceGridShowcase() {
  const [selectedId, setSelectedId] = useState<string>("domain");
  const [enriched, setEnriched] = useState(false);

  const selectedNode =
    OSINT_NODES.find((n) => n.id === selectedId) ?? OSINT_NODES[0];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>TRACEGRID OSINT &amp; CYBERCRIME WORKBENCH // CASE-2026-089</span>
          </div>
          <h1 className="font-display text-xl font-bold uppercase tracking-tight text-[#F4F1EA] sm:text-2xl">
            TraceGrid Intel Graph
          </h1>
        </div>

        <button
          type="button"
          data-cursor="ENRICH"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setEnriched((e) => !e);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] hover:bg-[#F4F1EA] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{enriched ? "DEEP ENRICHMENT ACTIVE" : "RUN OSINT CORRELATION"}</span>
        </button>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Entity Correlation Canvas */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5 lg:col-span-7">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-400">
            <span>ENTITY CORRELATION CANVAS (CLICK NODE TO INSPECT)</span>
            <span className="text-[#D6B48C]">4 ENTITIES · 4 EDGES</span>
          </div>

          <div className="my-4 overflow-x-auto">
            <svg
              viewBox="0 0 600 320"
              className="w-full min-w-[460px] rounded-xl border border-white/[0.06] bg-[#09090B]"
            >
              {/* Subtle grid */}
              <defs>
                <pattern
                  id="osintGrid"
                  width="30"
                  height="30"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 30 0 L 0 0 0 30"
                    fill="none"
                    stroke="rgba(255,255,255,0.035)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="600" height="320" fill="url(#osintGrid)" />

              {/* Edges */}
              {OSINT_EDGES.map((edge) => {
                const a = OSINT_NODES.find((n) => n.id === edge.from);
                const b = OSINT_NODES.find((n) => n.id === edge.to);
                if (!a || !b) return null;
                const active =
                  a.id === selectedId || b.id === selectedId || enriched;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={`${edge.from}-${edge.to}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={active ? "#C89B6E" : "rgba(255,255,255,0.16)"}
                      strokeWidth={active ? 2 : 1.2}
                      strokeDasharray={enriched ? undefined : "4 3"}
                    />
                    <rect
                      x={mx - 44}
                      y={my - 9}
                      width="88"
                      height="18"
                      rx="4"
                      fill="#111114"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <text
                      x={mx}
                      y={my + 3}
                      textAnchor="middle"
                      fill="#D6B48C"
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      {edge.rel}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {OSINT_NODES.map((node) => {
                const active = node.id === selectedId;
                return (
                  <g
                    key={node.id}
                    onClick={() => {
                      audioEngine.playHoverTick();
                      setSelectedId(node.id);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x - 84}
                      y={node.y - 26}
                      width="168"
                      height="52"
                      rx="10"
                      fill={active ? "#1B1510" : "#111114"}
                      stroke={active ? "#C89B6E" : "rgba(255,255,255,0.18)"}
                      strokeWidth={active ? 2 : 1}
                    />
                    <text
                      x={node.x}
                      y={node.y - 6}
                      textAnchor="middle"
                      fill="#C89B6E"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {node.kind.toUpperCase()}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 11}
                      textAnchor="middle"
                      fill="#F4F1EA"
                      fontSize="10.5"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Entity Inspector */}
          <div className="rounded-xl border border-[#C89B6E]/35 bg-[#111114] p-4 font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#F4F1EA]">
                {`${selectedNode.kind.toUpperCase()} // ${selectedNode.label}`}
              </span>
              <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-[10px] text-red-300">
                RISK {selectedNode.risk}
              </span>
            </div>
            <ul className="mt-2.5 space-y-1 text-[11px] text-zinc-300">
              {selectedNode.details.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="text-[#C89B6E]">›</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Evidence Timeline */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-5 font-mono lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 text-[10px] tracking-[0.2em] text-zinc-400">
            <span>EVIDENCE TIMELINE</span>
            <span className="text-[#D6B48C]">CONFIDENCE SCORED</span>
          </div>

          <div className="space-y-3">
            {EVIDENCE_TIMELINE.map((item) => {
              const highlighted = item.kind === selectedNode.kind;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const match = OSINT_NODES.find((n) => n.kind === item.kind);
                    if (match) setSelectedId(match.id);
                  }}
                  className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    highlighted
                      ? "border-[#C89B6E] bg-[#171411]"
                      : "border-white/10 bg-[#09090B] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[#D6B48C]">
                      {item.time} · {item.kind.toUpperCase()}
                    </span>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                      CONF {item.confidence}
                    </span>
                  </div>
                  <div className="mt-1.5 font-sans text-xs leading-relaxed text-[#F4F1EA]">
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-auto rounded-xl border border-white/[0.07] bg-[#09090B] p-3.5 text-[10px] text-zinc-400">
            <div className="flex items-center gap-2 text-[#D6B48C]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>LOCAL-FIRST CASE STORAGE READY</span>
            </div>
            <div className="mt-1 text-zinc-500">
              All entity pivots and timeline cards export cleanly as JSON dossiers.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN EXPORT                                                                */
/* -------------------------------------------------------------------------- */
export function ShowcaseApp({ projectId }: ShowcaseAppProps) {
  const renderShowcase = useCallback(() => {
    switch (projectId) {
      case "job-apply-pilot":
        return <JobApplyPilotShowcase />;
      case "facial-keygen":
        return <FacialKeygenShowcase />;
      case "airgesture":
        return <AirGestureShowcase />;
      case "local-ai-infrastructure":
        return <LocalAiInfraShowcase />;
      case "agentip":
        return <AgenTipShowcase />;
      case "customised-tutors":
        return <CustomisedTutorsShowcase />;
      case "cityos":
        return <CityOsShowcase />;
      case "tracegrid":
        return <TraceGridShowcase />;
    }
  }, [projectId]);

  return (
    <div className="flex flex-1 flex-col bg-[#09090B] text-[#F4F1EA]">
      {renderShowcase()}
    </div>
  );
}
