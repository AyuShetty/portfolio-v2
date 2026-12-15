"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Move,
  RotateCcw,
  X,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

type ArtMotif =
  | "ripples"
  | "meridian"
  | "constellation"
  | "strata"
  | "orbital"
  | "contour";

interface DomePlate {
  id: string;
  index: string;
  title: string;
  serifAccent: string;
  category: string;
  year: string;
  medium: string;
  caption: string;
  image?: string;
  objectPosition?: string;
  motif: ArtMotif;
  bgHex: string;
  primaryHex: string;
  secondaryHex: string;
}

const DOME_PLATES: DomePlate[] = [
  {
    id: "titanium-monolith",
    index: "01",
    title: "Ayush Shetty",
    serifAccent: "Atelier",
    category: "STUDIO PORTRAIT",
    year: "2026",
    medium: "Obsidian & Copper Portrait",
    caption:
      "Lead systems architect and full-stack product engineer operating out of Bengaluru, crafting high-precision web, AI, and Web3 instruments.",
    image: "/images/ayush-portrait.jpeg",
    objectPosition: "50% 20%",
    motif: "ripples",
    bgHex: "#111114",
    primaryHex: "#E4E4E7",
    secondaryHex: "#A1A1AA",
  },
  {
    id: "airgesture",
    index: "02",
    title: "AirGesture",
    serifAccent: "Vision",
    category: "COMPUTER VISION",
    year: "2025",
    medium: "Python · MediaPipe · OpenCV",
    caption:
      "Touchless real-time computer-vision classroom and screen controller translating 21 hand landmarks into smooth OS pointer and presentation events.",
    image: "/images/hackathon-studio.jpeg",
    motif: "strata",
    bgHex: "#121215",
    primaryHex: "#D6B48C",
    secondaryHex: "#E4E4E7",
  },
  {
    id: "eipsinsight-v2",
    index: "03",
    title: "EIPsInsight",
    serifAccent: "Governance",
    category: "ETHGLOBAL STAGE",
    year: "2025",
    medium: "Next.js · PostgreSQL · ETH ESP",
    caption:
      "Ethereum Improvement Proposals intelligence engine normalizing live protocol state transitions, editorial velocity, and core research metrics.",
    image: "/images/ethglobal-stage.jpg",
    motif: "orbital",
    bgHex: "#141210",
    primaryHex: "#F4F1EA",
    secondaryHex: "#C89B6E",
  },
  {
    id: "intertalk-bus",
    index: "04",
    title: "InterTalk",
    serifAccent: "Control Plane",
    category: "MULTI-AGENT",
    year: "2026",
    medium: "FastAPI · MCP SSE · SQLite WAL",
    caption:
      "Cross-agent coordination hub uniting Antigravity, Hermes, and local LLM workers with shared memory graphs and live handoff telemetry.",
    image: "/images/sky-telemetry.png",
    motif: "constellation",
    bgHex: "#101114",
    primaryHex: "#D6B48C",
    secondaryHex: "#A1A1AA",
  },
  {
    id: "alabaster-porcelain",
    index: "05",
    title: "Copper",
    serifAccent: "Light Study",
    category: "PORTRAIT STUDY",
    year: "2026",
    medium: "Golden Hour Framing",
    caption:
      "Warm burnished copper highlights balanced against deep obsidian shadow tones for quiet architectural contrast.",
    image: "/images/golden-portrait.jpeg",
    objectPosition: "50% 20%",
    motif: "meridian",
    bgHex: "#1A1815",
    primaryHex: "#F4F1EA",
    secondaryHex: "#D6B48C",
  },
  {
    id: "facial-keygen",
    index: "06",
    title: "Facial",
    serifAccent: "Keygen",
    category: "BIOMETRIC CRYPTO",
    year: "2025",
    medium: "Python CV · Facial Geometry · KDF",
    caption:
      "Biometric cryptographic key generation deriving deterministic salted keys from normalized real-time facial geometry ratios.",
    image: "/images/conference-hall.jpeg",
    motif: "strata",
    bgHex: "#111114",
    primaryHex: "#E4E4E7",
    secondaryHex: "#C89B6E",
  },
  {
    id: "diecast-chassis",
    index: "07",
    title: "DieCast",
    serifAccent: "Precision",
    category: "MONOCHROME",
    year: "2025",
    medium: "C# · ASP.NET Core · SQL Server",
    caption:
      "Relational collector e-commerce architecture engineered with EF Core migrations, RBAC inventory mutations, and indexed catalog search.",
    image: "/images/monochrome-study.jpeg",
    motif: "contour",
    bgHex: "#14110E",
    primaryHex: "#C89B6E",
    secondaryHex: "#F4F1EA",
  },
  {
    id: "agentip-x402",
    index: "08",
    title: "ETHMumbai",
    serifAccent: "x402 Rail",
    category: "BASE L2 PAYMENTS",
    year: "2026",
    medium: "HTTP 402 · USDC · Prisma",
    caption:
      "Agent-native micropayment protocol on Base L2 allowing autonomous workers and humans to negotiate and settle instant USDC proofs.",
    image: "/images/ethmumbai-team.jpg",
    motif: "orbital",
    bgHex: "#101013",
    primaryHex: "#D6B48C",
    secondaryHex: "#E4E4E7",
  },
  {
    id: "bengaluru-horizon",
    index: "09",
    title: "Bengaluru",
    serifAccent: "After Hours",
    category: "STUDIO COORDS",
    year: "2026",
    medium: "12.9716° N · 77.5946° E",
    caption:
      "Evening builder dispatches from Bengaluru, blending disciplined systems craft with local startup energy.",
    image: "/images/bengaluru-night.jpeg",
    motif: "contour",
    bgHex: "#121110",
    primaryHex: "#F4F1EA",
    secondaryHex: "#A1A1AA",
  },
  {
    id: "oinkymd-tutor",
    index: "10",
    title: "OinkyMD",
    serifAccent: "Recall Engine",
    category: "HEALTHCARE EDTECH",
    year: "2026",
    medium: "FastAPI · CBME RAG · Telegram",
    caption:
      "Textbook-grounded adaptive medical study companion with automated missed-session rescheduling and dual web-Telegram flashcard sync.",
    image: "/images/studio-coworking.jpeg",
    motif: "ripples",
    bgHex: "#151210",
    primaryHex: "#D6B48C",
    secondaryHex: "#F4F1EA",
  },
  {
    id: "sankalpa-civic",
    index: "11",
    title: "Sankalpa",
    serifAccent: "Civic Portal",
    category: "PRODUCTION RBAC",
    year: "2026",
    medium: "PostgreSQL · Serverless API",
    caption:
      "Live BDA Gunjuru community work-review platform enforcing auditable state histories and strict committee permission boundaries.",
    image: "/images/sankalpa-og.png",
    motif: "meridian",
    bgHex: "#111214",
    primaryHex: "#E4E4E7",
    secondaryHex: "#D6B48C",
  },
  {
    id: "obsidian-eclipse",
    index: "12",
    title: "Midnight",
    serifAccent: "Hackathon",
    category: "ETHGLOBAL NIGHT",
    year: "2025",
    medium: "Live Sprint Session",
    caption:
      "Late-night hackathon sprint shipping smart contracts, frontend shaders, and live demos under tight clock pressure.",
    image: "/images/eth-neon-night.jpeg",
    motif: "orbital",
    bgHex: "#0B0B0D",
    primaryHex: "#C89B6E",
    secondaryHex: "#71717A",
  },
  {
    id: "etherworld-250",
    index: "13",
    title: "Devcon",
    serifAccent: "India",
    category: "PUBLICATIONS",
    year: "2025",
    medium: "EtherWorld · 250+ Essays",
    caption:
      "Over 250 technical explainers breaking down Ethereum improvement proposals, client diversity, and protocol upgrades for global builders.",
    image: "/images/devcon-india.jpeg",
    motif: "strata",
    bgHex: "#131211",
    primaryHex: "#F4F1EA",
    secondaryHex: "#C89B6E",
  },
  {
    id: "rigid-body-arena",
    index: "14",
    title: "Avarch LLC",
    serifAccent: "Showcase",
    category: "ECOSYSTEM",
    year: "2025",
    medium: "ETHGlobal · Protocol Tooling",
    caption:
      "Presenting Ethereum analytics, developer tooling, and community infrastructure alongside core contributors.",
    image: "/images/ethglobal-booth.jpg",
    motif: "constellation",
    bgHex: "#101114",
    primaryHex: "#E4E4E7",
    secondaryHex: "#D6B48C",
  },
  {
    id: "burnished-bronze",
    index: "15",
    title: "Pizza",
    serifAccent: "Connections",
    category: "COMMUNITY",
    year: "2025",
    medium: "Web3 Builders Meetup",
    caption:
      "Community gathering connecting engineers, founders, and protocol researchers across ecosystems.",
    image: "/images/pizza-connections.jpeg",
    motif: "meridian",
    bgHex: "#16110C",
    primaryHex: "#D6B48C",
    secondaryHex: "#C89B6E",
  },
  {
    id: "local-llm-cluster",
    index: "16",
    title: "Dockerized",
    serifAccent: "Inference",
    category: "INFRASTRUCTURE",
    year: "2026",
    medium: "Local LLMs · Container Mesh",
    caption:
      "Self-hosted inference pipelines orchestrated with deterministic tool boundaries, persistent telemetry logs, and low-latency routing.",
    image: "/images/nova-mascot.webp",
    motif: "constellation",
    bgHex: "#0F1013",
    primaryHex: "#A1A1AA",
    secondaryHex: "#E4E4E7",
  },
  {
    id: "diya-ghar",
    index: "17",
    title: "Diya Ghar",
    serifAccent: "Mentorship",
    category: "COMMUNITY",
    year: "2024",
    medium: "Education & Outreach",
    caption:
      "Foundational learning mentorship and community coordination focused on curiosity, clarity, and enduring human impact.",
    image: "/images/diya-ghar.jpeg",
    motif: "ripples",
    bgHex: "#141210",
    primaryHex: "#F4F1EA",
    secondaryHex: "#C89B6E",
  },
  {
    id: "atelier-edition-02",
    index: "18",
    title: "Blockchain",
    serifAccent: "Collective",
    category: "CAMPUS LEADERSHIP",
    year: "2025",
    medium: "NMAMIT Club Inauguration",
    caption:
      "Building campus developer culture through workshops, hackathons, and hands-on Web3 engineering sessions.",
    image: "/images/blockchain-club.jpeg",
    motif: "contour",
    bgHex: "#111114",
    primaryHex: "#D6B48C",
    secondaryHex: "#F4F1EA",
  },
];

function PlateArtwork({
  plate,
  large = false,
}: {
  plate: DomePlate;
  large?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgFailed = Boolean(plate.image && failedSrc === plate.image);

  if (plate.image && !imgFailed) {
    return (
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ backgroundColor: plate.bgHex }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={plate.image}
          alt={`${plate.title} ${plate.serifAccent}`}
          loading={large ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(plate.image ?? null)}
          style={
            large
              ? undefined
              : { objectPosition: plate.objectPosition ?? "center" }
          }
          className={
            large
              ? "h-full w-full bg-[#09090B] object-contain p-3 select-none"
              : "pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
          }
        />

        {/* Subtle Obsidian Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: large
              ? "linear-gradient(to top, rgba(9, 9, 11, 0.72) 0%, transparent 28%, rgba(9, 9, 11, 0.45) 100%)"
              : "linear-gradient(to top, rgba(9, 9, 11, 0.88) 0%, rgba(9, 9, 11, 0.14) 45%, rgba(9, 9, 11, 0.46) 100%)",
          }}
        />
      </div>
    );
  }

  const seed = Number(plate.index) || 1;
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: plate.bgHex }}
    >
      {/* Subtle Radial Studio Lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${30 + (seed % 4) * 14}% ${
            28 + (seed % 3) * 15
          }%, ${plate.primaryHex}1C 0%, transparent 65%)`,
        }}
      />

      {/* Procedural Architectural SVG Motif */}
      <svg
        viewBox="0 0 240 300"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Hairline framing ticks */}
        <rect
          x="12"
          y="12"
          width="216"
          height="276"
          fill="none"
          stroke={plate.primaryHex}
          strokeOpacity="0.12"
          strokeWidth="0.75"
        />

        {plate.motif === "ripples" &&
          Array.from({ length: 7 }).map((_, idx) => (
            <circle
              key={idx}
              cx={120 + Math.sin(seed + idx) * 14}
              cy={138 + Math.cos(seed + idx) * 10}
              r={20 + idx * 17}
              fill="none"
              stroke={idx % 2 === 0 ? plate.primaryHex : plate.secondaryHex}
              strokeOpacity={0.42 - idx * 0.045}
              strokeWidth={large ? 1.2 : 0.95}
            />
          ))}

        {plate.motif === "orbital" && (
          <g>
            {Array.from({ length: 5 }).map((_, idx) => (
              <ellipse
                key={idx}
                cx="120"
                cy="145"
                rx={36 + idx * 18}
                ry={18 + idx * 11}
                transform={`rotate(${seed * 18 + idx * 24} 120 145)`}
                fill="none"
                stroke={idx % 2 === 0 ? plate.primaryHex : plate.secondaryHex}
                strokeOpacity={0.45 - idx * 0.06}
                strokeWidth="0.95"
              />
            ))}
            <circle
              cx="120"
              cy="145"
              r="5"
              fill={plate.primaryHex}
              fillOpacity="0.85"
            />
          </g>
        )}

        {plate.motif === "meridian" && (
          <g>
            {Array.from({ length: 6 }).map((_, idx) => (
              <ellipse
                key={idx}
                cx="120"
                cy="148"
                rx={16 + idx * 15}
                ry="86"
                fill="none"
                stroke={plate.primaryHex}
                strokeOpacity={0.32 - idx * 0.03}
                strokeWidth="0.85"
              />
            ))}
            <line
              x1="28"
              y1="148"
              x2="212"
              y2="148"
              stroke={plate.secondaryHex}
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
          </g>
        )}

        {plate.motif === "strata" &&
          Array.from({ length: 12 }).map((_, idx) => {
            const y = 52 + idx * 16;
            const curve = Math.sin(idx * 0.65 + seed) * 18;
            return (
              <path
                key={idx}
                d={`M 24 ${y} Q 120 ${y + curve} 216 ${y}`}
                fill="none"
                stroke={idx % 3 === 0 ? plate.primaryHex : plate.secondaryHex}
                strokeOpacity={0.4 - idx * 0.02}
                strokeWidth="1"
              />
            );
          })}

        {plate.motif === "constellation" && (() => {
          const pts = Array.from({ length: 8 }).map((_, idx) => {
            const angle = (idx / 8) * Math.PI * 2 + seed * 0.5;
            const r = 42 + ((idx * 19 + seed * 7) % 44);
            return {
              x: 120 + Math.cos(angle) * r,
              y: 145 + Math.sin(angle) * r * 1.15,
            };
          });
          return (
            <g>
              {pts.map((p, i) =>
                pts.slice(i + 1).map((q, j) => (
                  <line
                    key={`${i}-${j}`}
                    x1={p.x}
                    y1={p.y}
                    x2={q.x}
                    y2={q.y}
                    stroke={plate.secondaryHex}
                    strokeOpacity="0.22"
                    strokeWidth="0.75"
                  />
                ))
              )}
              {pts.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r={i % 2 === 0 ? 3.5 : 2.2}
                  fill={i % 2 === 0 ? plate.primaryHex : plate.secondaryHex}
                  fillOpacity="0.88"
                />
              ))}
            </g>
          );
        })()}

        {plate.motif === "contour" &&
          Array.from({ length: 7 }).map((_, idx) => {
            const r = 22 + idx * 14;
            const dx = Math.sin(seed + idx) * 8;
            const dy = Math.cos(seed + idx * 0.8) * 8;
            return (
              <path
                key={idx}
                d={`M ${120 + dx} ${145 - r + dy} C ${120 + r + dx} ${
                  145 - r * 0.6 + dy
                }, ${120 + r * 0.9 + dx} ${145 + r + dy}, ${120 + dx} ${
                  145 + r + dy
                } C ${120 - r + dx} ${145 + r * 0.7 + dy}, ${120 - r * 0.9 + dx} ${
                  145 - r * 0.6 + dy
                }, ${120 + dx} ${145 - r + dy} Z`}
                fill="none"
                stroke={idx % 2 === 0 ? plate.primaryHex : plate.secondaryHex}
                strokeOpacity={0.42 - idx * 0.04}
                strokeWidth="0.9"
              />
            );
          })}
      </svg>

      {/* Bottom Vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
        style={{
          background: `linear-gradient(to top, ${plate.bgHex}F5 15%, transparent 100%)`,
        }}
      />
    </div>
  );
}

// Precompute uniform Fibonacci sphere positions for 18 curated plates
const SPHERE_COORDS = DOME_PLATES.map((_, i) => {
  const n = DOME_PLATES.length;
  const y = 1 - ((i + 0.5) / n) * 2;
  const latDeg = (Math.asin(y) * 180) / Math.PI;
  const lonDeg = (i * 137.507764) % 360;
  return { latDeg, lonDeg };
});

export function DomeGallery() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);

  const [radius, setRadius] = useState(375);
  const [tileSize, setTileSize] = useState({ w: 164, h: 204 });
  const [selectedPlate, setSelectedPlate] = useState<DomePlate | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const rotationRef = useRef({ yaw: 18, pitch: -10 });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const dragStateRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    totalMove: number;
  }>({
    active: false,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
  });
  const selectedRef = useRef<DomePlate | null>(null);

  useEffect(() => {
    selectedRef.current = selectedPlate;
  }, [selectedPlate]);

  // Responsive sphere radius & tile proportions
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateLayout = () => {
      const w = el.clientWidth;
      if (w < 540) {
        setRadius(225);
        setTileSize({ w: 118, h: 152 });
      } else if (w < 960) {
        setRadius(310);
        setTileSize({ w: 146, h: 184 });
      } else {
        setRadius(390);
        setTileSize({ w: 166, h: 208 });
      }
    };

    updateLayout();
    const ro = new ResizeObserver(updateLayout);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 60fps inertial momentum + gentle idle drift loop (paused when offscreen)
  useEffect(() => {
    const stageEl = viewportRef.current;
    if (!stageEl) return;

    let rafId = 0;
    let isVisible = true;

    const tick = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const drag = dragStateRef.current;
      const rot = rotationRef.current;
      const vel = velocityRef.current;

      if (!drag.active) {
        rot.yaw += vel.vx;
        rot.pitch = Math.max(-60, Math.min(60, rot.pitch + vel.vy));

        vel.vx *= 0.955;
        vel.vy *= 0.955;

        if (Math.abs(vel.vx) < 0.01) vel.vx = 0;
        if (Math.abs(vel.vy) < 0.01) vel.vy = 0;

        // Gentle idle auto-drift when stationary & modal closed
        if (!selectedRef.current && vel.vx === 0 && vel.vy === 0) {
          rot.yaw += 0.075;
        }
      }

      if (sphereRef.current) {
        sphereRef.current.style.transform = `rotateX(${rot.pitch.toFixed(
          2
        )}deg) rotateY(${rot.yaw.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!isVisible) {
            isVisible = true;
            if (!rafId) {
              rafId = window.requestAnimationFrame(tick);
            }
          }
        } else {
          isVisible = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(stageEl);

    rafId = window.requestAnimationFrame(tick);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Window-level pointer move / up listeners for seamless dragging across tiles
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag.active) return;

      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.totalMove += Math.hypot(dx, dy);

      const yawDelta = dx * 0.28;
      const pitchDelta = -dy * 0.24;

      rotationRef.current.yaw += yawDelta;
      rotationRef.current.pitch = Math.max(
        -60,
        Math.min(60, rotationRef.current.pitch + pitchDelta)
      );

      velocityRef.current.vx = velocityRef.current.vx * 0.35 + yawDelta * 0.65;
      velocityRef.current.vy = velocityRef.current.vy * 0.35 + pitchDelta * 0.65;
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  // Esc key & arrow navigation for Lightbox Modal
  useEffect(() => {
    if (!selectedPlate) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.playClickHarmonic();
        setSelectedPlate(null);
      } else if (e.key === "ArrowRight") {
        const idx = DOME_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(DOME_PLATES[(idx + 1) % DOME_PLATES.length]);
      } else if (e.key === "ArrowLeft") {
        const idx = DOME_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(
          DOME_PLATES[(idx - 1 + DOME_PLATES.length) % DOME_PLATES.length]
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlate]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragStateRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      totalMove: 0,
    };
    velocityRef.current = { vx: 0, vy: 0 };
    setIsDragging(true);
  };

  const handlePlateClick = (plate: DomePlate) => {
    // Only open modal on deliberate click, not after a spin drag
    if (dragStateRef.current.totalMove > 6) return;
    audioEngine.playClickHarmonic();
    setSelectedPlate(plate);
  };

  const handleResetOrbit = () => {
    audioEngine.playClickHarmonic();
    rotationRef.current = { yaw: 18, pitch: -10 };
    velocityRef.current = { vx: 0.45, vy: 0 };
  };

  const handleStepPlate = useCallback(
    (dir: -1 | 1) => {
      if (!selectedPlate) return;
      audioEngine.playClickHarmonic();
      const idx = DOME_PLATES.findIndex((p) => p.id === selectedPlate.id);
      const nextIdx = (idx + dir + DOME_PLATES.length) % DOME_PLATES.length;
      setSelectedPlate(DOME_PLATES[nextIdx]);
    },
    [selectedPlate]
  );

  return (
    <section
      id="act-04"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-25" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <Compass className="h-3.5 w-3.5" />
              <span>ACT 04 // INTERACTIVE 3D DOME GALLERY</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              CURATED{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Sphere
              </span>{" "}
              ARCHIVE
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              18 GEODESIC PLATES SPANNING SHADER STUDIES, SHIPPED SYSTEMS, AND
              ATELIER ARTIFACTS. DRAG IN ANY DIRECTION WITH INERTIAL SPIN OR
              SELECT ANY PLATE TO INSPECT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/90 px-4 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300">
              <Move className="h-3.5 w-3.5 text-[#C89B6E]" />
              <span>{isDragging ? "ORBITING SPHERE" : "DRAG TO SPIN · CLICK PLATE"}</span>
            </div>

            <button
              type="button"
              data-cursor="RESET"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={handleResetOrbit}
              className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114]/90 px-4 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>RESET ORBIT</span>
            </button>
          </div>
        </div>

        {/* 3D Spherical Dome Stage */}
        <div
          ref={viewportRef}
          onPointerDown={handleStagePointerDown}
          data-cursor={isDragging ? "SPIN" : "DRAG"}
          className="relative mt-10 flex h-[540px] w-full items-center justify-center overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B0B0E] select-none sm:h-[620px] md:h-[680px]"
          style={{
            perspective: "1450px",
            WebkitPerspective: "1450px",
            touchAction: "none",
          }}
        >
          {/* Ambient Luxury Studio Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(214, 180, 140, 0.08) 0%, rgba(17, 17, 20, 0.5) 48%, #09090B 82%)",
            }}
          />

          {/* Subtle Equatorial Architectural Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-white/[0.05] sm:h-[580px] sm:w-[580px] md:h-[720px] md:w-[720px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[300px] w-[300px] rounded-full border border-dashed border-[#C89B6E]/15 sm:h-[420px] sm:w-[420px] md:h-[520px] md:w-[520px]"
          />

          {/* Top Stage Telemetry */}
          <div className="pointer-events-none absolute inset-x-5 top-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-500">
            <span>PLATES :: {DOME_PLATES.length} / GEODESIC</span>
            <span>PERSPECTIVE :: 1450PX</span>
          </div>

          {/* 3D Preserved Sphere Pivot */}
          <div
            ref={sphereRef}
            className="relative h-0 w-0"
            style={{
              transformStyle: "preserve-3d",
              WebkitTransformStyle: "preserve-3d",
              willChange: "transform",
              transform: "rotateX(-10deg) rotateY(18deg)",
            }}
          >
            {DOME_PLATES.map((plate, idx) => {
              const coord = SPHERE_COORDS[idx];
              return (
                <button
                  key={plate.id}
                  type="button"
                  data-cursor="OPEN"
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => handlePlateClick(plate)}
                  style={{
                    width: `${tileSize.w}px`,
                    height: `${tileSize.h}px`,
                    transform: `translate(-50%, -50%) rotateY(${coord.lonDeg.toFixed(
                      2
                    )}deg) rotateX(${coord.latDeg.toFixed(
                      2
                    )}deg) translateZ(${radius}px)`,
                    transformStyle: "preserve-3d",
                    WebkitTransformStyle: "preserve-3d",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    willChange: "transform",
                  }}
                  className="group absolute left-0 top-0 flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111114] text-left transition-colors duration-300 hover:border-[#D6B48C]/75 cursor-pointer"
                >
                  <div className="relative flex-1 w-full overflow-hidden">
                    <PlateArtwork plate={plate} />
                    <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-zinc-300">
                      <span className="rounded-full border border-white/10 bg-[#09090B]/75 px-2 py-0.5">
                        {plate.index}
                      </span>
                      <span className="text-[#D6B48C] opacity-85">
                        {plate.year}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.08] bg-[#0D0D10] px-3 py-2.5">
                    <div className="truncate font-mono text-[8.5px] tracking-[0.16em] text-zinc-500">
                      {plate.category}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D6B48C]">
                      <span className="font-display uppercase">{plate.title}</span>{" "}
                      <span className="font-serif italic font-normal text-zinc-300 group-hover:text-[#F4F1EA]">
                        {plate.serifAccent}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Stage Hint */}
          <div className="pointer-events-none absolute inset-x-5 bottom-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-zinc-500">
            <span>POINTER DRAG + MOMENTUM INERTIA</span>
            <span>CLICK ANY TILE FOR LIGHTBOX</span>
          </div>
        </div>

        {/* Accessible Quick-Select Index Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
          <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
            DIRECT PLATE INDEX
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {DOME_PLATES.map((plate) => (
              <button
                key={plate.id}
                type="button"
                data-cursor="OPEN"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setSelectedPlate(plate);
                }}
                title={`${plate.title} ${plate.serifAccent}`}
                className="rounded-full border border-white/[0.08] bg-[#111114] px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] text-zinc-400 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
              >
                {plate.index}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sleek Lightbox Modal */}
      {selectedPlate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/88 px-4 py-8 backdrop-blur-lg"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setSelectedPlate(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedPlate.title} ${selectedPlate.serifAccent}`}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111114] shadow-[0_30px_90px_rgba(0,0,0,0.85)] md:grid-cols-12"
          >
            {/* Visual Plate Canvas */}
            <div className="relative h-80 border-b border-white/[0.08] bg-[#09090B] md:col-span-6 md:h-[490px] md:border-b-0 md:border-r">
              <PlateArtwork plate={selectedPlate} large />
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/10 bg-[#09090B]/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
                <span>PLATE {selectedPlate.index} / 18</span>
              </div>
            </div>

            {/* Editorial Lightbox Details */}
            <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#D6B48C]">
                    {selectedPlate.category}
                  </span>
                  <button
                    type="button"
                    data-cursor="CLOSE"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setSelectedPlate(null);
                    }}
                    aria-label="Close lightbox"
                    className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:border-[#D6B48C] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <span>ESC</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-6 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#F4F1EA] sm:text-4xl">
                  {selectedPlate.title}{" "}
                  <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                    {selectedPlate.serifAccent}
                  </span>
                </h3>

                <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {selectedPlate.caption}
                </p>
              </div>

              <div className="mt-8 space-y-5">
                <div className="grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 font-mono">
                  <div>
                    <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                      MEDIUM
                    </div>
                    <div className="mt-1 text-xs text-[#F4F1EA]">
                      {selectedPlate.medium}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                      ARCHIVE YEAR
                    </div>
                    <div className="mt-1 text-xs text-[#D6B48C]">
                      {selectedPlate.year}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-cursor="PREV"
                      onClick={() => handleStepPlate(-1)}
                      aria-label="Previous plate"
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] p-2.5 text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      data-cursor="NEXT"
                      onClick={() => handleStepPlate(1)}
                      aria-label="Next plate"
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] p-2.5 text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-500">
                    CURATED SPHERE PLATE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
