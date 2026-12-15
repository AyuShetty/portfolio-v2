"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Car,
  CheckCircle2,
  Cpu,
  Fingerprint,
  Hand,
  Layers,
  Play,
  Radio,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

interface ProjectCustomExperienceProps {
  projectId: string;
  accentColor: string;
}

/* -------------------------------------------------------------------------- */
/* 01. JOB APPLY PILOT: INTERACTIVE AUTOPILOT & TIME-SAVED SIMULATOR          */
/* -------------------------------------------------------------------------- */
function JobApplyPilotLab() {
  const [selectedPortals, setSelectedPortals] = useState<string[]>([
    "LinkedIn",
    "Naukri",
    "Workday",
  ]);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);

  const portals = ["LinkedIn", "Naukri", "Cutshort", "Wellfound", "Workday"];
  const logs = [
    "[CDP] Attached to visible Chrome session :9222",
    "[TRUTH] Loaded ayush-profile.json + resume PDF",
    "[DOM] Injected React/Angular native value setters",
    "[VERIFY] Confirmed application receipt -> logged to tracker",
  ];

  useEffect(() => {
    if (!running) return;
    if (step >= logs.length) {
      const doneTimer = window.setTimeout(() => setRunning(false), 900);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => setStep((s) => s + 1), 550);
    return () => window.clearTimeout(timer);
  }, [running, step, logs.length]);

  const togglePortal = (p: string) => {
    audioEngine.playHoverTick();
    setSelectedPortals((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const hoursSaved = Math.max(1, selectedPortals.length * 1.5);

  return (
    <div className="rounded-3xl border border-[#C89B6E]/35 bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Zap className="h-3.5 w-3.5" />
          <span>INTERACTIVE LAB // AUTOPILOT VS MANUAL GRIND</span>
        </div>
        <button
          type="button"
          data-cursor="RUN"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setStep(0);
            setRunning(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#C89B6E] px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#F4F1EA] cursor-pointer"
        >
          <Play className="h-3 w-3" />
          <span>{running ? "RUNNING PILOT..." : "SIMULATE PILOT RUN"}</span>
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-400">
            SELECT TARGET PLATFORMS
          </div>
          <div className="flex flex-wrap gap-2">
            {portals.map((p) => {
              const active = selectedPortals.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePortal(p)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? "border-[#C89B6E] bg-[#C89B6E]/15 text-[#F4F1EA]"
                      : "border-white/10 bg-[#141418] text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-4 font-mono">
            <div className="text-[9px] tracking-[0.18em] text-zinc-500">
              RECLAIMED BUILD TIME / DAY
            </div>
            <div className="mt-1 text-3xl font-bold text-[#D6B48C]">
              ~{hoursSaved.toFixed(1)} HRS
            </div>
            <div className="mt-1 text-[11px] text-zinc-400">
              Spent building real systems instead of re-typing the same Workday fields.
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#08080A] p-4 font-mono text-xs lg:col-span-7">
          <div className="mb-3 flex items-center justify-between text-[10px] tracking-[0.16em] text-zinc-500">
            <span>PILOT EXECUTION STREAM</span>
            <span className="text-emerald-400">
              {selectedPortals.length} PORTALS ARMED
            </span>
          </div>
          <div className="space-y-2">
            {logs.map((line, i) => {
              const shown = running ? i < step : step >= logs.length || i === 0;
              return (
                <div
                  key={line}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition-all ${
                    shown
                      ? "border-[#C89B6E]/35 bg-[#121110] text-[#F4F1EA]"
                      : "border-white/5 bg-[#0C0C0E] text-zinc-600"
                  }`}
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      shown ? "text-emerald-400" : "text-zinc-700"
                    }`}
                  />
                  <span>{line}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. FACIAL-KEYGEN: LIVE BIOMETRIC MESH & SHA-256 KEYSTREAM                 */
/* -------------------------------------------------------------------------- */
function FacialKeygenLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tolerance, setTolerance] = useState(0.04);
  const [keyHash, setKeyHash] = useState("9f86d081884c7d659a2feaa0c55ad015");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const draw = () => {
      rafId = window.requestAnimationFrame(draw);
      t += 0.02;
      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);
      if (w === 0 || h === 0) return;

      ctx.fillStyle = "#08080B";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const yaw = Math.sin(t * 0.8) * 0.25;

      const pts: [number, number][] = [];
      for (let row = -3; row <= 3; row++) {
        for (let col = -3; col <= 3; col++) {
          const nx = col / 3;
          const ny = row / 3;
          const dist = Math.hypot(nx, ny);
          if (dist > 1.12) continue;
          const z = Math.cos(dist * 1.1) * 32;
          const px = cx + (nx * 66 * Math.cos(yaw) + z * Math.sin(yaw));
          const py = cy + ny * 84;
          pts.push([px, py]);
        }
      }

      ctx.strokeStyle = "rgba(214, 180, 140, 0.28)";
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
          if (d < 40) {
            ctx.beginPath();
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
            ctx.stroke();
          }
        }
      }

      pts.forEach(([x, y], idx) => {
        ctx.beginPath();
        ctx.arc(x, y, idx % 4 === 0 ? 2.6 : 1.6, 0, Math.PI * 2);
        ctx.fillStyle = idx % 4 === 0 ? "#F4F1EA" : "#C89B6E";
        ctx.fill();
      });
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const regenerateKey = (band: number) => {
    audioEngine.playClickHarmonic();
    setTolerance(band);
    const seed = Math.round(band * 10000);
    const hex = Array.from({ length: 32 }, (_, i) =>
      ((seed * (i + 7) * 2654435761) % 16).toString(16)
    ).join("");
    setKeyHash(hex);
  };

  return (
    <div className="rounded-3xl border border-[#F4F1EA]/25 bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA]">
          <Fingerprint className="h-4 w-4 text-[#D6B48C]" />
          <span>2-YEAR MAJOR PROJECT // BIOMETRIC KDF SIMULATOR</span>
        </div>
        <span className="rounded-full border border-[#C89B6E]/50 bg-[#1B1611] px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#D6B48C]">
          DETERMINISTIC ENTROPY
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-64 overflow-hidden rounded-2xl border border-white/10 bg-[#08080B] lg:col-span-5">
          <canvas ref={canvasRef} className="block h-full w-full" />
        </div>

        <div className="flex flex-col justify-between gap-4 font-mono lg:col-span-7">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
              <div className="text-[9px] text-zinc-500">INTER-OCULAR</div>
              <div className="mt-1 text-sm font-bold text-[#F4F1EA]">0.4182</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
              <div className="text-[9px] text-zinc-500">NASAL RATIO</div>
              <div className="mt-1 text-sm font-bold text-[#D6B48C]">0.6291</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121216] p-3">
              <div className="text-[9px] text-zinc-500">JAW SYMMETRY</div>
              <div className="mt-1 text-sm font-bold text-emerald-300">99.4%</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] tracking-[0.16em] text-zinc-400">
              QUANTIZATION TOLERANCE BAND
            </div>
            <div className="flex flex-wrap gap-2">
              {[0.02, 0.04, 0.08].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => regenerateKey(b)}
                  className={`rounded-full border px-3.5 py-1 text-[10px] tracking-[0.14em] cursor-pointer ${
                    tolerance === b
                      ? "border-[#C89B6E] bg-[#C89B6E] font-bold text-[#09090B]"
                      : "border-white/10 bg-[#141418] text-zinc-300"
                  }`}
                >
                  ±{b.toFixed(2)} RAD
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#C89B6E]/40 bg-[#09090C] p-3.5">
            <div className="text-[9px] tracking-[0.18em] text-[#C89B6E]">
              DERIVED PBKDF2 / SHA-256 KEY MATERIAL
            </div>
            <div className="mt-1 break-all text-xs font-bold tracking-[0.08em] text-[#F4F1EA]">
              0x{keyHash}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. AVARCH LLC: 3-YEAR PROTOCOL & IOS CHRONICLE                            */
/* -------------------------------------------------------------------------- */
function AvarchChronicleLab() {
  const chapters = [
    {
      id: "eips",
      label: "EIPsInsight v2 & v4",
      period: "YEAR 01–03",
      stack: "Next.js · TypeScript · PostgreSQL · ETH ESP",
      summary:
        "Engineered high-density Ethereum governance dashboards tracking EIP status transitions, PR editorial velocity, and author analytics.",
    },
    {
      id: "ethed",
      label: "EIPsInsight Academy / Eth.Ed",
      period: "YEAR 02",
      stack: "Next.js · Curriculum Engine · ENS Credentials",
      summary:
        "Built structured Ethereum learning modules and interactive educational flows under Avarch to onboard new protocol contributors.",
    },
    {
      id: "ios",
      label: "EtherWorld iOS App",
      period: "YEAR 02–03",
      stack: "Swift · iOS · REST Feeds",
      summary:
        "Developed the native EtherWorld iOS application delivering Ethereum ecosystem news, protocol updates, and mobile reading experiences.",
    },
  ];
  const [active, setActive] = useState(0);
  const current = chapters[active];

  return (
    <div className="rounded-3xl border border-white/[0.1] bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          AVARCH LLC // 3-YEAR SHIPPED PRODUCT CHRONICLE
        </div>
        <div className="flex flex-wrap gap-1.5">
          {chapters.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setActive(idx);
              }}
              className={`rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.12em] cursor-pointer ${
                active === idx
                  ? "border-[#C89B6E] bg-[#C89B6E] font-bold text-[#09090B]"
                  : "border-white/10 bg-[#15151A] text-zinc-300 hover:border-white/30"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-[#121216] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] text-[#C89B6E]">
          <span>{current.period}</span>
          <span className="text-zinc-400">{current.stack}</span>
        </div>
        <h3 className="mt-2 font-display text-2xl font-extrabold uppercase text-[#F4F1EA]">
          {current.label}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {current.summary}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. AIRGESTURE: 21-KEYPOINT HAND GESTURE RIG                               */
/* -------------------------------------------------------------------------- */
function AirGestureLab() {
  const gestures = [
    { id: "pinch", label: "PINCH", action: "LEFT CLICK // SELECT SLIDE", spread: 0.25 },
    { id: "palm", label: "OPEN PALM", action: "PAUSE // FREEZE CURSOR", spread: 1.0 },
    { id: "swipe", label: "SWIPE RIGHT", action: "KEY_RIGHT -> NEXT SLIDE", spread: 0.72 },
    { id: "fist", label: "CLOSED FIST", action: "RESET // IDLE STATE", spread: 0.12 },
  ];
  const [active, setActive] = useState(0);

  return (
    <div className="rounded-3xl border border-white/[0.1] bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Hand className="h-4 w-4" />
          <span>CLASSROOM HCI // 21-LANDMARK GESTURE SIMULATOR</span>
        </div>
        <span className="font-mono text-[10px] text-zinc-400">
          BUILT ON LECTURER&apos;S REQUEST
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="flex flex-wrap gap-2 md:col-span-5 md:flex-col">
          {gestures.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setActive(idx);
              }}
              className={`rounded-xl border px-4 py-3 text-left font-mono text-xs transition-colors cursor-pointer ${
                active === idx
                  ? "border-[#C89B6E] bg-[#1A1612] text-[#F4F1EA]"
                  : "border-white/10 bg-[#121216] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <div className="font-bold tracking-[0.14em] text-[#D6B48C]">
                {g.label}
              </div>
              <div className="mt-0.5 text-[10px] text-zinc-400">{g.action}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#08080A] p-6 font-mono md:col-span-7">
          <div className="flex items-end gap-3">
            {[0.65, 0.9, 1.0, 0.85, 0.6].map((h, i) => (
              <div
                key={i}
                className="w-3 rounded-full bg-[#C89B6E] transition-all duration-300"
                style={{
                  height: `${Math.round(h * gestures[active].spread * 92 + 18)}px`,
                  opacity: 0.45 + gestures[active].spread * 0.55,
                }}
              />
            ))}
          </div>
          <div className="mt-6 rounded-full border border-[#C89B6E]/40 bg-[#141210] px-4 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#F4F1EA]">
            OS HOOK :: {gestures[active].action}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05. LOCAL AI INFRASTRUCTURE: MCP SSE BUS MONITOR                           */
/* -------------------------------------------------------------------------- */
function LocalAiBusLab() {
  const channels = [
    {
      name: "#handoffs",
      packets: [
        "@antigravity -> @hermes :: Delegate batch verification (SQLite WAL)",
        "@hermes -> #handoffs :: Completed 12/12 checks locally (0 cloud cost)",
      ],
    },
    {
      name: "#tasks",
      packets: [
        "@claude_code -> @antigravity :: Schema migration ready on :8000",
        "@openclaw -> #tasks :: Browser CDP heartbeat OK",
      ],
    },
    {
      name: "#memory",
      packets: [
        "FACT [lesson] :: Filter hidden SPA DOM nodes before click",
        "EVENT :: Mission Control synced 4 active local workers",
      ],
    },
  ];
  const [tab, setTab] = useState(0);

  return (
    <div className="rounded-3xl border border-white/[0.1] bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Terminal className="h-4 w-4" />
          <span>FIRST AI ORCHESTRATION // MCP SSE BUS (:8001)</span>
        </div>
        <div className="flex gap-1.5">
          {channels.map((ch, i) => (
            <button
              key={ch.name}
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setTab(i);
              }}
              className={`rounded-full border px-3 py-1 font-mono text-[10px] cursor-pointer ${
                tab === i
                  ? "border-[#C89B6E] bg-[#C89B6E] font-bold text-[#09090B]"
                  : "border-white/10 bg-[#15151A] text-zinc-300"
              }`}
            >
              {ch.name}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 space-y-2.5 font-mono text-xs">
        {channels[tab].packets.map((pkt) => (
          <div
            key={pkt}
            className="rounded-xl border border-white/10 bg-[#08080A] px-4 py-3 text-zinc-200"
          >
            <span className="mr-2 text-[#C89B6E]">SSE &gt;</span>
            {pkt}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06. AGENTIP: HTTP 402 -> BASE L2 USDC HANDSHAKE SIMULATOR                  */
/* -------------------------------------------------------------------------- */
function AgenTipLab() {
  const [stage, setStage] = useState(0);
  const stages = [
    "1. GET /api/v1/infer -> Agent requests gated resource",
    "2. HTTP 402 Payment Required -> 0.002 USDC on Base L2",
    "3. X-PAYMENT Header -> Agent signs EIP-3009 USDC authorization",
    "4. HTTP 200 OK -> Settled on Base L2 (tx: 0x7a9c...4e21)",
  ];

  return (
    <div className="rounded-3xl border border-[#C89B6E]/35 bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Cpu className="h-4 w-4" />
          <span>HACKATHON &amp; BLOCKCHAIN // X402 HANDSHAKE</span>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setStage((s) => (s + 1) % stages.length);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C89B6E] px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#09090B] cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>STEP HANDSHAKE ({stage + 1}/4)</span>
        </button>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-2.5 font-mono text-xs">
        {stages.map((label, idx) => (
          <div
            key={label}
            className={`rounded-xl border px-4 py-3 transition-colors ${
              idx <= stage
                ? "border-[#C89B6E]/60 bg-[#17130F] text-[#F4F1EA]"
                : "border-white/8 bg-[#09090B] text-zinc-600"
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07. CUSTOMISED AI TUTORS: CAPABILITIES & REQUEST BOT CTA                   */
/* -------------------------------------------------------------------------- */
function CustomisedTutorsLab() {
  const [missedDays, setMissedDays] = useState(0);
  const baseTopics = 3;
  const adjustedTopics = baseTopics + missedDays;

  const offerings = [
    "Textbook-Grounded RAG (zero hallucination outside your PDFs)",
    "Auto-Rebalancing PostgreSQL Schedule when days slip",
    "Active-Recall Flashcards + Mastery Scoring",
    "Two-Way Telegram Bot + Web Workspace Sync",
    "Isolated Per-Client Deployment & Custom Persona",
  ];

  return (
    <div className="rounded-3xl border border-[#C89B6E]/40 bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Bot className="h-4 w-4" />
          <span>WHAT A CUSTOMISED TUTOR OFFERS</span>
        </div>
        <a
          href="mailto:ayush.avarch@gmail.com?subject=Customised%20AI%20Tutor%20Bot%20Request"
          data-cursor="OPEN"
          onClick={() => audioEngine.playClickHarmonic()}
          className="inline-flex items-center gap-2 rounded-full bg-[#F4F1EA] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#09090B] transition-colors hover:bg-[#D6B48C]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>REQUEST A CUSTOMISED BOT</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ul className="space-y-2.5 lg:col-span-7">
          {offerings.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#121216] px-4 py-3 text-sm text-zinc-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C89B6E]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#08080A] p-5 font-mono lg:col-span-5">
          <div>
            <div className="text-[9px] tracking-[0.18em] text-zinc-500">
              LIVE SCHEDULE REBALANCER DEMO
            </div>
            <div className="mt-2 text-2xl font-bold text-[#D6B48C]">
              {adjustedTopics} TOPICS / DAY
            </div>
            <p className="mt-1 text-[11px] text-zinc-400">
              Missed sessions: {missedDays} day(s). Engine redistributes syllabus load automatically.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setMissedDays((d) => Math.min(4, d + 1));
              }}
              className="flex-1 rounded-full border border-[#C89B6E]/50 bg-[#191511] px-3 py-2 text-[10px] font-bold text-[#D6B48C] cursor-pointer"
            >
              + MISS A DAY
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setMissedDays(0);
              }}
              className="rounded-full border border-white/10 bg-[#141418] px-3 py-2 text-[10px] text-zinc-400 cursor-pointer"
            >
              RESET
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08. DIECAST HOTWHEELS: 1:64 GARAGE BLUEPRINT                               */
/* -------------------------------------------------------------------------- */
function DieCastGarageLab() {
  const tiers = [
    { id: "STH", name: "Super Treasure Hunt", spec: "Spectraflame + Real Riders · Rarity Index 98" },
    { id: "RLC", name: "Red Line Club", spec: "Numbered Chassis · Metal/Metal · Rarity Index 95" },
    { id: "TT", name: "Team Transport", spec: "Car Culture Hauler + 1:64 · Rarity Index 84" },
  ];
  const [tier, setTier] = useState(0);

  return (
    <div className="rounded-3xl border border-white/[0.1] bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Car className="h-4 w-4" />
          <span>1:64 GARAGE BLUEPRINT // RARITY INDEXING</span>
        </div>
        <div className="flex gap-1.5">
          {tiers.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.playClickHarmonic();
                setTier(i);
              }}
              className={`rounded-full border px-3 py-1 font-mono text-[10px] cursor-pointer ${
                tier === i
                  ? "border-[#C89B6E] bg-[#C89B6E] font-bold text-[#09090B]"
                  : "border-white/10 bg-[#15151A] text-zinc-300"
              }`}
            >
              {t.id}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 rounded-2xl border border-white/10 bg-[#121216] p-5 font-mono">
        <div className="text-[10px] tracking-[0.16em] text-[#C89B6E]">
          SQL SERVER SKU FILTER :: {tiers[tier].id}
        </div>
        <div className="mt-1 text-lg font-bold text-[#F4F1EA]">
          {tiers[tier].name}
        </div>
        <div className="mt-1 text-xs text-zinc-400">{tiers[tier].spec}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* W1. CITYOS: URBAN CIVIC TRIAGE RADAR                                       */
/* -------------------------------------------------------------------------- */
function CityOsRadarLab() {
  const wards = [
    { id: "ROAD", label: "ROADWAY / POTHOLE", sla: "48H SLA", status: "ROUTED TO PWD" },
    { id: "DRAIN", label: "STORM DRAINAGE", sla: "24H SLA", status: "INSPECTOR ASSIGNED" },
    { id: "GRID", label: "STREETLIGHT / GRID", sla: "12H SLA", status: "CREW DISPATCHED" },
  ];
  const [selected, setSelected] = useState(0);

  return (
    <div className="rounded-3xl border border-[#C89B6E]/35 bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
          <Radio className="h-4 w-4 animate-pulse" />
          <span>CITYOS // ACTIVE CIVIC TRIAGE SIMULATION</span>
        </div>
        <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 font-mono text-[9px] text-amber-300">
          WORK IN PROGRESS
        </span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {wards.map((w, i) => (
          <button
            key={w.id}
            type="button"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setSelected(i);
            }}
            className={`rounded-2xl border p-4 text-left font-mono transition-colors cursor-pointer ${
              selected === i
                ? "border-[#C89B6E] bg-[#191511]"
                : "border-white/10 bg-[#121216] hover:border-white/25"
            }`}
          >
            <div className="text-[10px] text-[#C89B6E]">{w.sla}</div>
            <div className="mt-1 text-xs font-bold text-[#F4F1EA]">{w.label}</div>
            <div className="mt-2 text-[10px] text-emerald-300">{w.status}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* W2. TRACEGRID: OSINT & CYBERCRIME ENTITY GRAPH                             */
/* -------------------------------------------------------------------------- */
function TraceGridLab() {
  const nodes = [
    { id: "DOMAIN", val: "phish-relay[.]example", link: "WHOIS + ASN Cluster" },
    { id: "WALLET", val: "0x4F2a...91D8 (Base)", link: "2 Hop Exit Trace" },
    { id: "IP", val: "185.220.xxx.xx", link: "Shared TLS Fingerprint" },
  ];
  const [idx, setIdx] = useState(0);

  return (
    <div className="rounded-3xl border border-white/[0.14] bg-[#0D0D11] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA]">
          <ShieldAlert className="h-4 w-4 text-[#C89B6E]" />
          <span>TRACEGRID // OSINT ENTITY CORRELATION LAB</span>
        </div>
        <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 font-mono text-[9px] text-amber-300">
          WORK IN PROGRESS
        </span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {nodes.map((n, i) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              audioEngine.playClickHarmonic();
              setIdx(i);
            }}
            className={`rounded-2xl border p-4 text-left font-mono transition-colors cursor-pointer ${
              idx === i
                ? "border-[#C89B6E] bg-[#181512]"
                : "border-white/10 bg-[#121216]"
            }`}
          >
            <div className="flex items-center justify-between text-[9px] text-[#C89B6E]">
              <span>NODE // {n.id}</span>
              <Activity className="h-3 w-3" />
            </div>
            <div className="mt-1.5 truncate text-xs font-bold text-[#F4F1EA]">
              {n.val}
            </div>
            <div className="mt-1 text-[10px] text-zinc-400">{n.link}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProjectCustomExperience({
  projectId,
}: ProjectCustomExperienceProps) {
  switch (projectId) {
    case "job-apply-pilot":
      return <JobApplyPilotLab />;
    case "facial-keygen":
      return <FacialKeygenLab />;
    case "avarch-tenure":
      return <AvarchChronicleLab />;
    case "airgesture":
      return <AirGestureLab />;
    case "local-ai-infrastructure":
      return <LocalAiBusLab />;
    case "agentip":
      return <AgenTipLab />;
    case "customised-tutors":
      return <CustomisedTutorsLab />;
    case "diecast-hotwheels-market":
      return <DieCastGarageLab />;
    case "cityos":
      return <CityOsRadarLab />;
    case "tracegrid":
      return <TraceGridLab />;
    default:
      return (
        <div className="rounded-3xl border border-white/10 bg-[#0D0D11] p-6 font-mono text-xs text-zinc-400">
          <Layers className="mb-2 h-4 w-4 text-[#C89B6E]" />
          Interactive telemetry module loaded.
        </div>
      );
  }
}
