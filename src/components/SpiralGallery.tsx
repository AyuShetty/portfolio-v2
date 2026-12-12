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
  Dna,
  Gauge,
  MapPin,
  Move,
  Pause,
  Play,
  RefreshCw,
  X,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

export interface HelixPlate {
  id: string;
  index: string;
  title: string;
  serifAccent: string;
  category: string;
  location: string;
  year: string;
  medium: string;
  caption: string;
  image: string;
  objectPosition?: string;
}

const HELIX_PLATES: HelixPlate[] = [
  {
    id: "ayush-atelier-portrait",
    index: "01",
    title: "Ayush Shetty",
    serifAccent: "Atelier",
    category: "STUDIO PORTRAIT",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Obsidian & Copper Portrait",
    caption:
      "Lead systems architect and full-stack product engineer operating out of Bengaluru, crafting high-precision web, AI, and Web3 instruments.",
    image: "/images/ayush-portrait.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "ethglobal-main-stage",
    index: "02",
    title: "ETHGlobal",
    serifAccent: "Main Stage",
    category: "ETHGLOBAL",
    location: "Global Stage",
    year: "2025",
    medium: "EIPsInsight · Ethereum ESP",
    caption:
      "Showcasing protocol governance intelligence and live EIP research tooling to global Ethereum core contributors and builders.",
    image: "/images/ethglobal-stage.jpg",
    objectPosition: "50% 35%",
  },
  {
    id: "ethmumbai-crew",
    index: "03",
    title: "ETHMumbai",
    serifAccent: "Crew",
    category: "ETHMUMBAI",
    location: "Mumbai, India",
    year: "2026",
    medium: "Base L2 · x402 Rail",
    caption:
      "Shipping agent-native HTTP 402 micropayment proofs on Base L2 with friends and fellow builders during ETHMumbai.",
    image: "/images/ethmumbai-team.jpg",
    objectPosition: "50% 30%",
  },
  {
    id: "devcon-india-dispatch",
    index: "04",
    title: "Devcon",
    serifAccent: "India",
    category: "DEVCON INDIA",
    location: "India",
    year: "2025",
    medium: "EtherWorld · 250+ Essays",
    caption:
      "Representing EtherWorld and EIPsInsight across Ethereum protocol workshops, client diversity panels, and research dialogues.",
    image: "/images/devcon-india.jpeg",
    objectPosition: "50% 30%",
  },
  {
    id: "golden-hour-study",
    index: "05",
    title: "Copper",
    serifAccent: "Light Study",
    category: "PORTRAIT STUDY",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Golden Hour Framing",
    caption:
      "Warm burnished copper highlights balanced against deep obsidian shadows for quiet architectural contrast.",
    image: "/images/golden-portrait.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "hackathon-studio-sprint",
    index: "06",
    title: "Hackathon",
    serifAccent: "Studio",
    category: "HACKATHON",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Full-Stack & AI Prototyping",
    caption:
      "Rapid systems prototyping in live sprint rooms, turning whiteboard architectures into shipping full-stack deployments.",
    image: "/images/hackathon-studio.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "ethglobal-avarch-booth",
    index: "07",
    title: "Avarch LLC",
    serifAccent: "Showcase",
    category: "ETHGLOBAL BOOTH",
    location: "Ecosystem Showcase",
    year: "2025",
    medium: "Protocol Analytics & Tooling",
    caption:
      "Presenting Ethereum analytics, developer tooling, and community infrastructure alongside core Avarch contributors.",
    image: "/images/ethglobal-booth.jpg",
    objectPosition: "50% 35%",
  },
  {
    id: "ethmumbai-duo-frame",
    index: "08",
    title: "ETHMumbai",
    serifAccent: "Aftermath",
    category: "ETHMUMBAI",
    location: "Mumbai, India",
    year: "2026",
    medium: "On-Chain Product Sprint",
    caption:
      "Post-demo moments in Mumbai after shipping live smart contract integrations and interactive Web3 frontends.",
    image: "/images/ethmumbai-duo.jpg",
    objectPosition: "50% 22%",
  },
  {
    id: "diya-ghar-mentorship",
    index: "09",
    title: "Diya Ghar",
    serifAccent: "Mentorship",
    category: "COMMUNITY",
    location: "Bengaluru, India",
    year: "2024",
    medium: "Education & Outreach",
    caption:
      "Foundational learning mentorship and storytelling sessions with children at Diya Ghar, grounded in patience and presence.",
    image: "/images/diya-ghar.jpeg",
    objectPosition: "50% 25%",
  },
  {
    id: "campus-nmamit-portrait",
    index: "10",
    title: "NMAMIT",
    serifAccent: "Campus Frame",
    category: "CAMPUS LIFE",
    location: "Nitte, Karnataka",
    year: "2025",
    medium: "Club Rachana & Vista",
    caption:
      "Creative direction and campus storytelling across student organizations, photography circles, and design initiatives.",
    image: "/images/campus-portrait.jpeg",
    objectPosition: "50% 18%",
  },
  {
    id: "monochrome-portrait-study",
    index: "11",
    title: "Monochrome",
    serifAccent: "Study",
    category: "PORTRAIT STUDY",
    location: "Studio Archive",
    year: "2025",
    medium: "High-Contrast Grain",
    caption:
      "Stripped back to light, geometry, and stillness. Quiet studio reflection between heavy engineering sprints.",
    image: "/images/monochrome-study.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "conference-hall-keynote",
    index: "12",
    title: "Protocol",
    serifAccent: "Auditorium",
    category: "SUMMIT HALL",
    location: "Main Auditorium",
    year: "2025",
    medium: "Developer Conference",
    caption:
      "Inside the main hall during systems architecture sessions, protocol upgrades, and ecosystem keynotes.",
    image: "/images/conference-hall.jpeg",
    objectPosition: "50% 40%",
  },
  {
    id: "tech-summit-trio",
    index: "13",
    title: "Tech Summit",
    serifAccent: "Trio",
    category: "SUMMIT",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Founders & Engineers",
    caption:
      "Comparing notes on AI infrastructure, developer tools, and startup velocity with peers between summit tracks.",
    image: "/images/tech-summit-trio.jpeg",
    objectPosition: "50% 25%",
  },
  {
    id: "studio-coworking-desk",
    index: "14",
    title: "Atelier",
    serifAccent: "Co-Working",
    category: "STUDIO",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Deep Focus Session",
    caption:
      "Long-form architecture sessions wiring multi-agent orchestration, clean interfaces, and zero-latency pipelines.",
    image: "/images/studio-coworking.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "blockchain-club-nitte",
    index: "15",
    title: "Blockchain",
    serifAccent: "Collective",
    category: "CAMPUS LEADERSHIP",
    location: "NMAMIT Nitte",
    year: "2025",
    medium: "Club Inauguration",
    caption:
      "Building campus developer culture through workshops, hackathons, and hands-on Web3 engineering sessions.",
    image: "/images/blockchain-club.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "builder-cohort-nitte",
    index: "16",
    title: "Builder",
    serifAccent: "Cohort",
    category: "CAMPUS LEADERS",
    location: "NMAMIT Nitte",
    year: "2025",
    medium: "CSI & GDG Collaborations",
    caption:
      "Collaborating with student organizers, designers, and engineers to launch campus-wide technical events.",
    image: "/images/builder-cohort.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "bengaluru-after-hours",
    index: "17",
    title: "Bengaluru",
    serifAccent: "After Hours",
    category: "STUDIO COORDS",
    location: "12.9716° N · 77.5946° E",
    year: "2026",
    medium: "Night City Dispatch",
    caption:
      "Evening builder dispatches from Bengaluru, blending disciplined systems craft with local startup energy.",
    image: "/images/bengaluru-night.jpeg",
    objectPosition: "50% 40%",
  },
  {
    id: "eth-neon-night-sprint",
    index: "18",
    title: "Midnight",
    serifAccent: "Hackathon",
    category: "ETHGLOBAL NIGHT",
    location: "Hackathon Floor",
    year: "2025",
    medium: "Live Sprint Session",
    caption:
      "Late-night hackathon sprint shipping smart contracts, frontend shaders, and live demos under tight clock pressure.",
    image: "/images/eth-neon-night.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "engineering-trio-frame",
    index: "19",
    title: "Systems",
    serifAccent: "Trio",
    category: "BUILDERS",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Product & Infra Crew",
    caption:
      "Side-by-side with fellow engineers dissecting distributed backends, LLM pipelines, and crisp UI ergonomics.",
    image: "/images/engineering-trio.jpeg",
    objectPosition: "50% 22%",
  },
  {
    id: "pizza-connections-meetup",
    index: "20",
    title: "Pizza",
    serifAccent: "Connections",
    category: "COMMUNITY",
    location: "Mumbai & Bengaluru",
    year: "2025",
    medium: "Web3 Builders Meetup",
    caption:
      "Late-evening conversations and community dinners uniting engineers, founders, and protocol researchers.",
    image: "/images/pizza-connections.jpeg",
    objectPosition: "50% 40%",
  },
];

const TOTAL_PLATES = HELIX_PLATES.length;
const PAIR_COUNT = TOTAL_PLATES / 2;
const HELIX_TURNS = 2;
const PERSPECTIVE_PX = 1450;

interface HelixGeometry {
  radiusX: number;
  radiusZ: number;
  loopHeight: number;
  plateW: number;
  plateH: number;
  stageW: number;
  stageH: number;
}

const DEFAULT_GEOMETRY: HelixGeometry = {
  radiusX: 270,
  radiusZ: 210,
  loopHeight: 1480,
  plateW: 174,
  plateH: 216,
  stageW: 1200,
  stageH: 700,
};

function computeHelixPoint(
  pairIdx: number,
  strand: number,
  phase: number,
  spin: number,
  geom: HelixGeometry
) {
  const baseT = pairIdx / PAIR_COUNT;
  const t = (((baseT - phase) % 1) + 1) % 1;
  const y = (t - 0.5) * geom.loopHeight;
  const theta =
    t * HELIX_TURNS * Math.PI * 2 + spin + (strand === 1 ? Math.PI : 0);

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const x = sinT * geom.radiusX;
  const z = cosT * geom.radiusZ;

  // Keep facing angle within ±34 deg so WebkitBackfaceVisibility: hidden never hides back plates
  const facingAngle = sinT * 34;
  const depthNorm = (cosT + 1) * 0.5;
  const depthScale = 0.7 + depthNorm * 0.36;

  // Front (z > 0): 0.72 -> 1.00 | Back (z < 0): 0.26 -> 0.55
  const depthOpacity =
    cosT >= 0
      ? 0.62 + cosT * 0.38
      : 0.26 + Math.pow(1 + cosT, 1.4) * 0.36;

  // Soft fade near the wrap seam outside the visible viewport
  const edgeNorm = Math.abs(t - 0.5) * 2; // 0 at center, 1 at wrap boundary
  const edgeFade =
    edgeNorm > 0.74 ? Math.max(0, 1 - (edgeNorm - 0.74) / 0.26) : 1;

  return {
    x,
    y,
    z,
    facingAngle,
    depthNorm,
    depthScale,
    opacity: depthOpacity * edgeFade,
    zIndex: Math.round(100 + depthNorm * 100),
  };
}

export function SpiralGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rungRefs = useRef<(SVGLineElement | null)[]>([]);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const strandARef = useRef<SVGPathElement>(null);
  const strandBRef = useRef<SVGPathElement>(null);

  const [geometry, setGeometry] = useState<HelixGeometry>(DEFAULT_GEOMETRY);
  const geometryRef = useRef<HelixGeometry>(DEFAULT_GEOMETRY);

  const [selectedPlate, setSelectedPlate] = useState<HelixPlate | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);

  const pausedRef = useRef(false);
  const reversedRef = useRef(false);
  const speedRef = useRef<1 | 2>(1);
  const selectedRef = useRef<HelixPlate | null>(null);
  const hoveringPlateRef = useRef(false);
  const hoverFactorRef = useRef(1);

  // Continuous pipeline state
  const phaseRef = useRef(0.08);
  const spinRef = useRef(0.32);
  const phaseVelRef = useRef(0);
  const spinVelRef = useRef(0);

  const dragStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
  });

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    reversedRef.current = isReversed;
  }, [isReversed]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    selectedRef.current = selectedPlate;
  }, [selectedPlate]);

  // Responsive helix dimensions synced to stage container
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateLayout = () => {
      const w = el.clientWidth || 1200;
      const h = el.clientHeight || 700;

      let next: HelixGeometry;
      if (w < 540) {
        next = {
          radiusX: Math.min(125, Math.max(96, w * 0.28)),
          radiusZ: 112,
          loopHeight: 1180,
          plateW: 126,
          plateH: 158,
          stageW: w,
          stageH: h,
        };
      } else if (w < 960) {
        next = {
          radiusX: Math.min(210, w * 0.26),
          radiusZ: 165,
          loopHeight: 1340,
          plateW: 152,
          plateH: 190,
          stageW: w,
          stageH: h,
        };
      } else {
        next = {
          radiusX: Math.min(280, w * 0.24),
          radiusZ: 210,
          loopHeight: 1480,
          plateW: 174,
          plateH: 216,
          stageW: w,
          stageH: h,
        };
      }

      geometryRef.current = next;
      setGeometry(next);
    };

    updateLayout();
    const ro = new ResizeObserver(updateLayout);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 60fps direct-DOM double-helix animation loop (pauses cleanly when offscreen)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const geom = geometryRef.current;
      const drag = dragStateRef.current;

      // Smoothly decelerate on plate hover so inspection & click feel effortless
      const targetHover = hoveringPlateRef.current ? 0.16 : 1;
      hoverFactorRef.current +=
        (targetHover - hoverFactorRef.current) * Math.min(1, dt * 8);

      if (!drag.active) {
        // Apply inertial drag momentum
        phaseRef.current += phaseVelRef.current;
        spinRef.current += spinVelRef.current;

        const damping = Math.pow(0.935, dt * 60);
        phaseVelRef.current *= damping;
        spinVelRef.current *= damping;

        if (Math.abs(phaseVelRef.current) < 0.00001) phaseVelRef.current = 0;
        if (Math.abs(spinVelRef.current) < 0.00005) spinVelRef.current = 0;

        // Auto-rise (bottom -> top) & auto-twist when unpaused and lightbox closed
        if (!pausedRef.current && !selectedRef.current) {
          const dir = reversedRef.current ? -1 : 1;
          const mult = speedRef.current * hoverFactorRef.current;
          phaseRef.current += dt * 0.036 * dir * mult;
          spinRef.current += dt * 0.28 * dir * mult;
        }
      }

      const phase = phaseRef.current;
      const spin = spinRef.current;

      // Update all 20 3D plates directly via DOM refs (zero React re-renders)
      const projectedPairs: Array<{
        xA: number;
        yA: number;
        xB: number;
        yB: number;
        opacity: number;
      }> = [];

      for (let p = 0; p < PAIR_COUNT; p++) {
        const ptA = computeHelixPoint(p, 0, phase, spin, geom);
        const ptB = computeHelixPoint(p, 1, phase, spin, geom);

        const elA = plateRefs.current[p * 2];
        if (elA) {
          elA.style.transform = `translate3d(${ptA.x.toFixed(
            2
          )}px, ${ptA.y.toFixed(2)}px, ${ptA.z.toFixed(
            2
          )}px) rotateY(${ptA.facingAngle.toFixed(
            2
          )}deg) scale(${ptA.depthScale.toFixed(4)})`;
          elA.style.opacity = ptA.opacity.toFixed(3);
          elA.style.zIndex = String(ptA.zIndex);
          elA.style.pointerEvents = ptA.opacity > 0.14 ? "auto" : "none";
        }

        const elB = plateRefs.current[p * 2 + 1];
        if (elB) {
          elB.style.transform = `translate3d(${ptB.x.toFixed(
            2
          )}px, ${ptB.y.toFixed(2)}px, ${ptB.z.toFixed(
            2
          )}px) rotateY(${ptB.facingAngle.toFixed(
            2
          )}deg) scale(${ptB.depthScale.toFixed(4)})`;
          elB.style.opacity = ptB.opacity.toFixed(3);
          elB.style.zIndex = String(ptB.zIndex);
          elB.style.pointerEvents = ptB.opacity > 0.14 ? "auto" : "none";
        }

        const sA = PERSPECTIVE_PX / Math.max(200, PERSPECTIVE_PX - ptA.z);
        const sB = PERSPECTIVE_PX / Math.max(200, PERSPECTIVE_PX - ptB.z);
        const yFade = Math.max(
          0,
          1 - Math.abs(ptA.y) / (geom.stageH * 0.52)
        );

        projectedPairs.push({
          xA: ptA.x * sA,
          yA: ptA.y * sA,
          xB: ptB.x * sB,
          yB: ptB.y * sB,
          opacity: yFade * 0.42,
        });
      }

      // Sync horizontal DNA base-pair connector rungs
      for (let p = 0; p < PAIR_COUNT; p++) {
        const pair = projectedPairs[p];
        const rung = rungRefs.current[p];
        if (rung) {
          rung.setAttribute("x1", pair.xA.toFixed(1));
          rung.setAttribute("y1", pair.yA.toFixed(1));
          rung.setAttribute("x2", pair.xB.toFixed(1));
          rung.setAttribute("y2", pair.yB.toFixed(1));
          rung.setAttribute("stroke-opacity", pair.opacity.toFixed(3));
        }

        const node = nodeRefs.current[p];
        if (node) {
          const midY = (pair.yA + pair.yB) * 0.5;
          node.setAttribute("cy", midY.toFixed(1));
          node.setAttribute("fill-opacity", (pair.opacity * 1.4).toFixed(3));
        }
      }

      // Sync twin helical strand curves across visible stage height
      const samples = 40;
      const spanY = geom.stageH * 0.92;
      let dA = "";
      let dB = "";

      for (let s = 0; s <= samples; s++) {
        const u = s / samples;
        const y = (u - 0.5) * spanY;
        const tCurve = y / geom.loopHeight + 0.5;
        const baseTheta = tCurve * HELIX_TURNS * Math.PI * 2 + spin;

        const xA = Math.sin(baseTheta) * geom.radiusX;
        const zA = Math.cos(baseTheta) * geom.radiusZ;
        const pScaleA = PERSPECTIVE_PX / Math.max(200, PERSPECTIVE_PX - zA);

        const xB = Math.sin(baseTheta + Math.PI) * geom.radiusX;
        const zB = Math.cos(baseTheta + Math.PI) * geom.radiusZ;
        const pScaleB = PERSPECTIVE_PX / Math.max(200, PERSPECTIVE_PX - zB);

        const cmd = s === 0 ? "M" : "L";
        dA += `${cmd} ${(xA * pScaleA).toFixed(1)} ${(y * pScaleA).toFixed(
          1
        )} `;
        dB += `${cmd} ${(xB * pScaleB).toFixed(1)} ${(y * pScaleB).toFixed(
          1
        )} `;
      }

      if (strandARef.current) strandARef.current.setAttribute("d", dA);
      if (strandBRef.current) strandBRef.current.setAttribute("d", dB);

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!isVisible) {
            isVisible = true;
            lastTime = performance.now();
            if (!rafId) {
              rafId = window.requestAnimationFrame(renderFrame);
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

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Window-level pointer move/up listeners for smooth drag-to-spin & vertical scrub
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag.active) return;

      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.totalMove += Math.hypot(dx, dy);

      const geom = geometryRef.current;
      const spinDelta = dx * 0.0055;
      const phaseDelta = -dy / Math.max(700, geom.loopHeight);

      spinRef.current += spinDelta;
      phaseRef.current += phaseDelta;

      spinVelRef.current = spinVelRef.current * 0.35 + spinDelta * 0.65;
      phaseVelRef.current = phaseVelRef.current * 0.35 + phaseDelta * 0.65;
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

  // Lightbox keyboard shortcuts (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!selectedPlate) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.playClickHarmonic();
        setSelectedPlate(null);
      } else if (e.key === "ArrowRight") {
        const idx = HELIX_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(HELIX_PLATES[(idx + 1) % TOTAL_PLATES]);
      } else if (e.key === "ArrowLeft") {
        const idx = HELIX_PLATES.findIndex((p) => p.id === selectedPlate.id);
        setSelectedPlate(
          HELIX_PLATES[(idx - 1 + TOTAL_PLATES) % TOTAL_PLATES]
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlate]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-helix-control]")) return;

    dragStateRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      totalMove: 0,
    };
    phaseVelRef.current = 0;
    spinVelRef.current = 0;
    setIsDragging(true);
  };

  const handlePlateClick = (plate: HelixPlate) => {
    if (dragStateRef.current.totalMove > 6) return;
    audioEngine.playClickHarmonic();
    setSelectedPlate(plate);
  };

  const handleStepPlate = useCallback(
    (dir: -1 | 1) => {
      if (!selectedPlate) return;
      audioEngine.playClickHarmonic();
      const idx = HELIX_PLATES.findIndex((p) => p.id === selectedPlate.id);
      const nextIdx = (idx + dir + TOTAL_PLATES) % TOTAL_PLATES;
      setSelectedPlate(HELIX_PLATES[nextIdx]);
    },
    [selectedPlate]
  );

  return (
    <section
      id="act-04"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#07080B] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-20" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <Dna className="h-3.5 w-3.5" />
              <span>ACT 04 // 3D DOUBLE-HELIX IMAGE PIPELINE</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              INFINITE{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Helix
              </span>{" "}
              ARCHIVE
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              20 VERIFIED FIELD &amp; STUDIO PHOTOGRAPHS RISING ALONG AN
              ENDLESS DOUBLE-HELIX PIPELINE. DRAG TO SPIN OR SCRUB, HOVER TO
              DECELERATE, OR CLICK ANY PLATE.
            </p>
          </div>

          {/* Minimal Luxury Pill Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0E1118]/90 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300">
              <Move className="h-3.5 w-3.5 text-[#C89B6E]" />
              <span>{isDragging ? "SCRUBBING HELIX" : "DRAG · HOVER · OPEN"}</span>
            </div>

            <button
              type="button"
              data-cursor={isPaused ? "PLAY" : "PAUSE"}
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => {
                audioEngine.playClickHarmonic();
                setIsPaused((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
                isPaused
                  ? "border-[#D6B48C]/60 bg-[#D6B48C]/15 text-[#F4F1EA]"
                  : "border-white/[0.08] bg-[#0E1118]/90 text-zinc-300 hover:border-[#D6B48C]/60 hover:text-[#F4F1EA]"
              }`}
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5 text-[#D6B48C]" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#C89B6E]" />
              )}
              <span>{isPaused ? "PLAY" : "PAUSE"}</span>
            </button>

            <button
              type="button"
              data-cursor="REVERSE"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => {
                audioEngine.playClickHarmonic();
                setIsReversed((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
                isReversed
                  ? "border-[#D6B48C]/60 bg-[#D6B48C]/15 text-[#F4F1EA]"
                  : "border-white/[0.08] bg-[#0E1118]/90 text-zinc-300 hover:border-[#D6B48C]/60 hover:text-[#F4F1EA]"
              }`}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  isReversed ? "-rotate-180 text-[#D6B48C]" : "text-zinc-400"
                }`}
              />
              <span>REVERSE</span>
            </button>

            <button
              type="button"
              data-cursor="SPEED"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={() => {
                audioEngine.playClickHarmonic();
                setSpeedMultiplier((prev) => (prev === 1 ? 2 : 1));
              }}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
                speedMultiplier === 2
                  ? "border-[#D6B48C]/60 bg-[#D6B48C]/15 text-[#F4F1EA]"
                  : "border-white/[0.08] bg-[#0E1118]/90 text-zinc-300 hover:border-[#D6B48C]/60 hover:text-[#F4F1EA]"
              }`}
            >
              <Gauge className="h-3.5 w-3.5 text-[#C89B6E]" />
              <span>{speedMultiplier === 1 ? "1× SPEED" : "2× SPEED"}</span>
            </button>
          </div>
        </div>

        {/* 3D Double-Helix Atmospheric Stage */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          data-cursor={isDragging ? "SPIN" : "DRAG"}
          className="relative mt-10 h-[560px] w-full overflow-hidden rounded-3xl border border-white/[0.08] select-none sm:h-[640px] md:h-[720px]"
          style={{
            background:
              "linear-gradient(180deg, #07080B 0%, #0E1118 50%, #07080B 100%)",
            perspective: `${PERSPECTIVE_PX}px`,
            WebkitPerspective: `${PERSPECTIVE_PX}px`,
            transformStyle: "preserve-3d",
            WebkitTransformStyle: "preserve-3d",
            touchAction: "none",
          }}
        >
          {/* Multi-layered Obsidian Volumetric Depth Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(200, 155, 110, 0.11) 0%, rgba(228, 228, 231, 0.04) 36%, rgba(14, 17, 24, 0.4) 64%, rgba(7, 8, 11, 0.94) 100%)",
            }}
          />

          {/* Subtle Vertical Structural Spine Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(214, 180, 140, 0.24) 24%, rgba(228, 228, 231, 0.22) 50%, rgba(214, 180, 140, 0.24) 76%, transparent 100%)",
            }}
          />

          {/* Top Stage Telemetry */}
          <div className="pointer-events-none absolute inset-x-5 top-4 z-30 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-500">
            <span>PIPELINE :: {TOTAL_PLATES} PLATES / DOUBLE-HELIX</span>
            <span>
              {isPaused
                ? "STATE :: PAUSED"
                : `${isReversed ? "DOWNFLOW" : "UPFLOW"} · ${speedMultiplier}×`}
            </span>
          </div>

          {/* 3D Centered Pivot for Spine Connectors + Helical Plates */}
          <div
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{
              transformStyle: "preserve-3d",
              WebkitTransformStyle: "preserve-3d",
            }}
          >
            {/* Dynamic Spine, Strand Ribbons & Horizontal Base-Pair Rungs (z = 0) */}
            <svg
              aria-hidden="true"
              width={geometry.stageW}
              height={geometry.stageH}
              viewBox={`${-geometry.stageW / 2} ${-geometry.stageH / 2} ${
                geometry.stageW
              } ${geometry.stageH}`}
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              style={{
                marginLeft: `${-geometry.stageW / 2}px`,
                marginTop: `${-geometry.stageH / 2}px`,
                transform: "translate3d(0, 0, 0)",
                zIndex: 150,
              }}
            >
              <defs>
                <linearGradient
                  id="helix-spine-grad"
                  x1="0"
                  y1="-1"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#C89B6E" stopOpacity="0" />
                  <stop offset="20%" stopColor="#C89B6E" stopOpacity="0.28" />
                  <stop offset="50%" stopColor="#E4E4E7" stopOpacity="0.34" />
                  <stop offset="80%" stopColor="#C89B6E" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#C89B6E" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id="helix-rung-grad"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#C89B6E" stopOpacity="0.55" />
                  <stop offset="50%" stopColor="#E4E4E7" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#C89B6E" stopOpacity="0.55" />
                </linearGradient>
              </defs>

              {/* Central Vertical Titanium / Copper Axis */}
              <line
                x1="0"
                y1={-geometry.stageH / 2}
                x2="0"
                y2={geometry.stageH / 2}
                stroke="url(#helix-spine-grad)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />

              {/* Twin Continuous Helical Strand Guides */}
              <path
                ref={strandARef}
                fill="none"
                stroke="#C89B6E"
                strokeOpacity="0.2"
                strokeWidth="1.15"
              />
              <path
                ref={strandBRef}
                fill="none"
                stroke="#A1A1AA"
                strokeOpacity="0.16"
                strokeWidth="1.15"
              />

              {/* Horizontal Base-Pair Connector Rails */}
              {Array.from({ length: PAIR_COUNT }).map((_, p) => (
                <g key={p}>
                  <line
                    ref={(el) => {
                      rungRefs.current[p] = el;
                    }}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="0"
                    stroke="url(#helix-rung-grad)"
                    strokeWidth="1"
                    strokeOpacity="0.25"
                  />
                  <circle
                    ref={(el) => {
                      nodeRefs.current[p] = el;
                    }}
                    cx="0"
                    cy="0"
                    r="2.2"
                    fill="#D6B48C"
                    fillOpacity="0.45"
                  />
                </g>
              ))}
            </svg>

            {/* 20 Photo Plates on Opposing Helical Strands */}
            {HELIX_PLATES.map((plate, idx) => {
              const pairIdx = Math.floor(idx / 2);
              const strand = idx % 2;
              const initial = computeHelixPoint(
                pairIdx,
                strand,
                0.08,
                0.32,
                geometry
              );

              return (
                <button
                  key={plate.id}
                  ref={(el) => {
                    plateRefs.current[idx] = el;
                  }}
                  type="button"
                  data-cursor="OPEN"
                  aria-label={`Open ${plate.title} ${plate.serifAccent}`}
                  onPointerEnter={() => {
                    hoveringPlateRef.current = true;
                    audioEngine.playHoverTick();
                  }}
                  onPointerLeave={() => {
                    hoveringPlateRef.current = false;
                  }}
                  onClick={() => handlePlateClick(plate)}
                  style={{
                    width: `${geometry.plateW}px`,
                    height: `${geometry.plateH}px`,
                    marginLeft: `${-geometry.plateW / 2}px`,
                    marginTop: `${-geometry.plateH / 2}px`,
                    transform: `translate3d(${initial.x.toFixed(
                      2
                    )}px, ${initial.y.toFixed(2)}px, ${initial.z.toFixed(
                      2
                    )}px) rotateY(${initial.facingAngle.toFixed(
                      2
                    )}deg) scale(${initial.depthScale.toFixed(4)})`,
                    opacity: initial.opacity,
                    zIndex: initial.zIndex,
                    transformStyle: "preserve-3d",
                    WebkitTransformStyle: "preserve-3d",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    willChange: "transform, opacity",
                  }}
                  className="group absolute left-0 top-0 flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0D12] text-left shadow-[0_18px_48px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-300 hover:border-[#D6B48C]/80 hover:shadow-[0_22px_56px_rgba(200,155,110,0.18)] cursor-pointer"
                >
                  <div className="relative flex-1 w-full overflow-hidden bg-[#09090B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={plate.image}
                      alt={`${plate.title} ${plate.serifAccent}`}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      style={{
                        objectPosition: plate.objectPosition ?? "center",
                      }}
                      className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(7, 8, 11, 0.86) 0%, rgba(7, 8, 11, 0.1) 46%, rgba(7, 8, 11, 0.42) 100%)",
                      }}
                    />

                    <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-zinc-200">
                      <span className="rounded-full border border-white/15 bg-[#07080B]/85 px-2 py-0.5">
                        {plate.index}
                      </span>
                      <span className="text-[#D6B48C] opacity-90">
                        {plate.year}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.08] bg-[#0A0C10] px-3 py-2.5">
                    <div className="truncate font-mono text-[8.5px] tracking-[0.16em] text-zinc-500">
                      {plate.category}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D6B48C]">
                      <span className="font-display uppercase">
                        {plate.title}
                      </span>{" "}
                      <span className="font-serif italic font-normal text-zinc-300 group-hover:text-[#F4F1EA]">
                        {plate.serifAccent}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Top & Bottom Atmospheric Abyss Fade Masks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 sm:h-36"
            style={{
              background:
                "linear-gradient(to bottom, #07080B 12%, rgba(7, 8, 11, 0.72) 56%, transparent 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 sm:h-36"
            style={{
              background:
                "linear-gradient(to top, #07080B 12%, rgba(7, 8, 11, 0.72) 56%, transparent 100%)",
            }}
          />

          {/* Bottom Stage Hint & Compact Floating Control Pill */}
          <div className="pointer-events-none absolute inset-x-5 bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.16em] text-zinc-500">
            <span>HORIZ DRAG TO SPIN · VERT DRAG TO SCRUB</span>
            <div
              data-helix-control="true"
              className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0B0D12]/90 px-2.5 py-1 backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setIsPaused((prev) => !prev);
                }}
                className="px-2 py-0.5 text-[9.5px] text-zinc-300 transition-colors hover:text-[#D6B48C] cursor-pointer"
              >
                {isPaused ? "PLAY" : "PAUSE"}
              </button>
              <span className="text-zinc-700">/</span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setIsReversed((prev) => !prev);
                }}
                className={`px-2 py-0.5 text-[9.5px] transition-colors cursor-pointer ${
                  isReversed
                    ? "text-[#D6B48C]"
                    : "text-zinc-300 hover:text-[#D6B48C]"
                }`}
              >
                REV
              </button>
              <span className="text-zinc-700">/</span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setSpeedMultiplier((prev) => (prev === 1 ? 2 : 1));
                }}
                className={`px-2 py-0.5 text-[9.5px] transition-colors cursor-pointer ${
                  speedMultiplier === 2
                    ? "text-[#D6B48C]"
                    : "text-zinc-300 hover:text-[#D6B48C]"
                }`}
              >
                {speedMultiplier}×
              </button>
            </div>
          </div>
        </div>

        {/* Accessible Direct Plate Index Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
          <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
            HELIX STRAND INDEX ({TOTAL_PLATES} PLATES)
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {HELIX_PLATES.map((plate) => (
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
                className="rounded-full border border-white/[0.08] bg-[#0E1118] px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] text-zinc-400 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
              >
                {plate.index}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Click-to-Expand Full-Bleed Lightbox Modal */}
      {selectedPlate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080B]/90 px-4 py-8 backdrop-blur-lg"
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
            className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0E1118] shadow-[0_32px_96px_rgba(0,0,0,0.88)] md:grid-cols-12"
          >
            {/* High-Res Object-Contain Image View */}
            <div className="relative h-80 border-b border-white/[0.08] bg-[#07080B] md:col-span-7 md:h-[540px] md:border-b-0 md:border-r">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPlate.image}
                alt={`${selectedPlate.title} ${selectedPlate.serifAccent}`}
                draggable={false}
                className="h-full w-full bg-[#07080B] object-contain p-3 sm:p-4 select-none"
              />
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/10 bg-[#07080B]/85 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
                <span>
                  HELIX PLATE {selectedPlate.index} / {TOTAL_PLATES}
                </span>
              </div>
            </div>

            {/* Lightbox Editorial Metadata */}
            <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-8">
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

                <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-[#C89B6E]" />
                  <span>
                    {selectedPlate.location} · {selectedPlate.year}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {selectedPlate.caption}
                </p>
              </div>

              <div className="mt-8 space-y-5">
                <div className="grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 font-mono">
                  <div>
                    <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                      CONTEXT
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
                    DOUBLE-HELIX ARCHIVE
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
