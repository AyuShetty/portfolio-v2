"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Layers,
  Terminal as TerminalIcon,
  Trash2,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { audioEngine } from "@/lib/audio";
import { trackEvent } from "@/lib/analytics";
import { scrollToSection } from "@/components/SmoothScroll";

interface TerminalLine {
  id: string;
  type: "input" | "output" | "accent" | "muted" | "link";
  text: string;
  href?: string;
}

interface TerminalEntry {
  id: string;
  command: string;
  lines: TerminalLine[];
}

const PRESET_COMMANDS = [
  "whoami",
  "experience",
  "projects",
  "stack",
  "resume",
  "contact",
  "help",
] as const;

const ALL_COMMANDS = [...PRESET_COMMANDS, "clear"] as const;

function buildCommandOutput(raw: string): TerminalLine[] {
  const cmd = raw.trim().toLowerCase();

  if (cmd === "help" || cmd === "?") {
    return [
      { id: "h1", type: "accent", text: "AVAILABLE COMMANDS" },
      { id: "h2", type: "output", text: "  whoami       Profile, engineering focus & current status" },
      { id: "h3", type: "output", text: "  experience   Work history, Avarch LLC & shipped systems" },
      { id: "h4", type: "output", text: "  projects     Index of 8 shipped artifacts (clickable)" },
      { id: "h5", type: "output", text: "  stack        Core languages, frameworks, AI & infra" },
      { id: "h6", type: "output", text: "  resume       Direct link to Ayush-N-Shetty-Resume.pdf" },
      { id: "h7", type: "output", text: "  contact      Email, GitHub, LinkedIn & X handles" },
      { id: "h8", type: "output", text: "  clear        Clear terminal history" },
      { id: "h9", type: "muted", text: "TIP: Use Tab to autocomplete and Up/Down arrows for history." },
    ];
  }

  if (cmd === "whoami") {
    return [
      { id: "w1", type: "accent", text: "AYUSH N SHETTY // SYSTEMS & PRODUCT ENGINEER" },
      { id: "w2", type: "output", text: "Base      : Bengaluru, India (UTC+05:30)" },
      { id: "w3", type: "output", text: "Focus     : Full-Stack TypeScript/Next.js, Python/FastAPI AI Agents, Web3" },
      { id: "w4", type: "output", text: "Recent    : Product Engineering Intern @ Avarch LLC (EIPsInsight v2.0)" },
      { id: "w5", type: "output", text: "Status    : Open to full-time Software / AI / Full-Stack Engineer roles" },
    ];
  }

  if (cmd === "experience") {
    return [
      { id: "e1", type: "accent", text: "ENGINEERING TIMELINE" },
      { id: "e2", type: "output", text: "2025        Avarch LLC — Product Engineering Intern" },
      { id: "e3", type: "muted", text: "            Built EIPsInsight v2.0 (ETH ESP backed) & Eth.Ed modules with Next.js + PostgreSQL." },
      { id: "e4", type: "output", text: "2026        Sankalpa BDA Gunjuru — Lead Full-Stack Engineer" },
      { id: "e5", type: "muted", text: "            Shipped live civic work-review portal with strict RBAC & PostgreSQL serverless APIs." },
      { id: "e6", type: "output", text: "2025–2026   Independent AI & Systems Builds" },
      { id: "e7", type: "muted", text: "            Customised AI Tutors (Grounded RAG), InterTalk (MCP SSE), AgenTip (x402), DieCast." },
    ];
  }

  if (cmd === "projects") {
    return [
      { id: "p0", type: "accent", text: `SHIPPED ARTIFACTS (${PROJECTS.length}) — CLICK TO OPEN PAGE` },
      ...PROJECTS.map((p) => ({
        id: `proj-${p.id}`,
        type: "link" as const,
        text: `  [${p.index}] ${p.title.padEnd(28, " ")} :: ${p.categoryGroup}`,
        href: `/projects/${p.id}`,
      })),
    ];
  }

  if (cmd === "stack") {
    return [
      { id: "s1", type: "accent", text: "PRODUCTION STACK MATRIX" },
      { id: "s2", type: "output", text: "Frontend  : TypeScript, Next.js, React, Tailwind CSS, Three.js, GSAP" },
      { id: "s3", type: "output", text: "Backend   : Python, FastAPI, Node.js, C#, ASP.NET Core MVC, REST / SSE" },
      { id: "s4", type: "output", text: "Data      : PostgreSQL, SQL Server, Prisma, SQLite WAL, Entity Framework" },
      { id: "s5", type: "output", text: "AI & Web3 : Gemini API, RAG Pipelines, MCP, OpenCV/MediaPipe, Base L2, x402" },
    ];
  }

  if (cmd === "resume") {
    return [
      { id: "r1", type: "accent", text: "RESUME ARTIFACT" },
      { id: "r2", type: "link", text: "  -> Open /Ayush-N-Shetty-Resume.pdf", href: "/Ayush-N-Shetty-Resume.pdf" },
      { id: "r3", type: "muted", text: "Includes Job Apply Pilot, Facial-Keygen, Avarch LLC, Customised AI Tutors & DieCast." },
    ];
  }

  if (cmd === "contact") {
    return [
      { id: "c1", type: "accent", text: "DIRECT CHANNELS" },
      { id: "c2", type: "output", text: "Email     : ayush.avarch@gmail.com" },
      { id: "c3", type: "link", text: "GitHub    : github.com/AyuShetty", href: "https://github.com/AyuShetty" },
      { id: "c4", type: "link", text: "LinkedIn  : linkedin.com/in/ayushetty", href: "https://linkedin.com/in/ayushetty" },
      { id: "c5", type: "link", text: "X         : x.com/AyuShettyEth", href: "https://x.com/AyuShettyEth" },
      { id: "c6", type: "link", text: "Instagram : instagram.com/ayushetty.eth", href: "https://instagram.com/ayushetty.eth" },
    ];
  }

  return [
    {
      id: "err",
      type: "muted",
      text: `Command not found: "${raw.trim()}". Type "help" to list available commands.`,
    },
  ];
}

const INITIAL_ENTRIES: TerminalEntry[] = [
  {
    id: "boot-whoami",
    command: "whoami",
    lines: buildCommandOutput("whoami"),
  },
  {
    id: "boot-exp",
    command: "experience",
    lines: buildCommandOutput("experience"),
  },
];

export function AtelierTerminal() {
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_ENTRIES);
  const [inputValue, setInputValue] = useState("");
  const [history, setHistory] = useState<string[]>(["whoami", "experience"]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = outputRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [entries]);

  const executeCommand = useCallback((rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    audioEngine.playClickHarmonic();
    trackEvent("terminal_command", { command: trimmed.toLowerCase() });

    if (trimmed.toLowerCase() === "clear") {
      setEntries([]);
      setInputValue("");
      setHistoryIdx(-1);
      return;
    }

    const lines = buildCommandOutput(trimmed);
    setEntries((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: trimmed,
        lines,
      },
    ]);
    setHistory((prev) => [...prev, trimmed]);
    setHistoryIdx(-1);
    setInputValue("");
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCommand(inputValue);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputValue(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= history.length - 1) {
        setHistoryIdx(-1);
        setInputValue("");
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInputValue(history[nextIdx]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const lower = inputValue.trim().toLowerCase();
      if (!lower) return;
      const match = ALL_COMMANDS.find((c) => c.startsWith(lower));
      if (match) {
        setInputValue(match);
      }
    }
  };

  const handleCopyEmail = async () => {
    audioEngine.playClickHarmonic();
    try {
      await navigator.clipboard.writeText("ayush.avarch@gmail.com");
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      id="act-04"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <TerminalIcon className="h-3.5 w-3.5" />
              <span>ACT 04 // ATELIER TERMINAL</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl">
              SYSTEMS{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Console
              </span>
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              QUERY EXPERIENCE, ARCHITECTURE STACK, OR DIRECT ARTIFACT ROUTES
              FROM THE COMMAND LINE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114] px-3.5 py-1.5 text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>SHELL READY // TAB AUTOCOMPLETE</span>
            </span>
          </div>
        </div>

        {/* Two-Column Console + Live Telemetry */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Terminal Window */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0D0D11] shadow-2xl lg:col-span-8">
            {/* Terminal Title Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C89B6E]" />
                </div>
                <span className="font-mono text-[11px] tracking-[0.14em] text-zinc-400">
                  ayush@atelier:~
                </span>
              </div>

              <button
                type="button"
                data-cursor="CLEAR"
                onClick={() => executeCommand("clear")}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#18181D] px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-zinc-400 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>CLEAR</span>
              </button>
            </div>

            {/* Quick Command Chips */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] bg-[#101014] px-4 py-2.5 sm:px-5">
              <span className="mr-1 font-mono text-[9px] tracking-[0.18em] text-zinc-500">
                PRESETS:
              </span>
              {PRESET_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  data-cursor="RUN"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => {
                    executeCommand(cmd);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-white/10 bg-[#17171C] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-zinc-300 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Scrollable Output */}
            <div
              ref={outputRef}
              data-lenis-prevent
              onClick={() => inputRef.current?.focus()}
              className="h-[340px] space-y-4 overflow-y-auto px-4 py-4 font-mono text-xs leading-relaxed sm:h-[380px] sm:px-6"
            >
              {entries.length === 0 ? (
                <div className="text-zinc-500">
                  Session cleared. Type <span className="text-[#D6B48C]">help</span> or click a preset above.
                </div>
              ) : (
                entries.map((entry) => (
                  <div key={entry.id} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#F4F1EA]">
                      <span className="text-[#C89B6E]">$</span>
                      <span className="font-semibold">{entry.command}</span>
                    </div>
                    <div className="space-y-1 pl-4">
                      {entry.lines.map((line) => {
                        if (line.type === "link" && line.href) {
                          const isExternal = line.href.startsWith("http") || line.href.endsWith(".pdf");
                          return isExternal ? (
                            <div key={line.id}>
                              <a
                                href={line.href}
                                target="_blank"
                                rel="noreferrer"
                                data-cursor="OPEN"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  audioEngine.playClickHarmonic();
                                }}
                                className="inline-flex items-center gap-1.5 whitespace-pre text-[#D6B48C] underline-offset-4 hover:underline"
                              >
                                <span>{line.text}</span>
                                <ArrowUpRight className="h-3 w-3 shrink-0" />
                              </a>
                            </div>
                          ) : (
                            <div key={line.id}>
                              <Link
                                href={line.href}
                                data-cursor="OPEN"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  audioEngine.playClickHarmonic();
                                }}
                                className="inline-flex items-center gap-1.5 whitespace-pre text-[#D6B48C] underline-offset-4 hover:underline"
                              >
                                <span>{line.text}</span>
                                <ArrowUpRight className="h-3 w-3 shrink-0" />
                              </Link>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={line.id}
                            className={`whitespace-pre-wrap ${
                              line.type === "accent"
                                ? "font-bold tracking-[0.14em] text-[#C89B6E]"
                                : line.type === "muted"
                                  ? "text-zinc-500"
                                  : "text-zinc-300"
                            }`}
                          >
                            {line.text}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Interactive Prompt Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/[0.08] bg-[#111115] px-4 py-3 font-mono text-xs sm:px-6"
            >
              <span className="font-bold text-[#C89B6E]">$</span>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Type a command (e.g. "projects", "stack", "help")...'
                aria-label="Atelier terminal command input"
                className="w-full bg-transparent text-[#F4F1EA] placeholder:text-zinc-600 focus:outline-none"
              />
              <button
                type="submit"
                data-cursor="RUN"
                className="shrink-0 rounded-full bg-[#C89B6E] px-3.5 py-1 text-[10px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
              >
                RUN
              </button>
            </form>
          </div>

          {/* Right Column: Live Telemetry & Quick Actions */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            <div className="rounded-3xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                RUNTIME TELEMETRY
              </div>
              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <span className="text-zinc-500">PRIMARY FOCUS</span>
                  <span className="text-[#F4F1EA]">AI + FULL-STACK</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <span className="text-zinc-500">EXPERIENCE</span>
                  <span className="text-[#F4F1EA]">AVARCH LLC + PROD</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <span className="text-zinc-500">SHIPPED SYSTEMS</span>
                  <span className="text-[#D6B48C]">{PROJECTS.length} ARTIFACTS</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">AVAILABILITY</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    IMMEDIATE
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-3xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-400">
                DIRECT ACTIONS
              </div>

              <a
                href="/Ayush-N-Shetty-Resume.pdf"
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center justify-between rounded-2xl bg-[#F4F1EA] px-4 py-3 font-mono text-[11px] font-bold tracking-[0.14em] text-[#09090B] transition-colors hover:bg-[#D6B48C]"
              >
                <span className="flex items-center gap-2">
                  <FileDown className="h-4 w-4" />
                  <span>DOWNLOAD RESUME</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <Link
                href="/projects"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#18181D] px-4 py-3 font-mono text-[11px] tracking-[0.14em] text-[#F4F1EA] transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C]"
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#C89B6E]" />
                  <span>ALL PROJECT PAGES</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-cursor="COPY"
                  onClick={handleCopyEmail}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#18181D] px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-300">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>COPY EMAIL</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  data-cursor="SCROLL"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    scrollToSection("#act-06");
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#18181D] px-3 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] cursor-pointer"
                >
                  <span>CONTACT</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
