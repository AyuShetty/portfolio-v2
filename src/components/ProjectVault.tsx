"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Cpu,
  ExternalLink,
  FolderGit2,
  LayoutGrid,
  Orbit,
  X,
} from "lucide-react";
import {
  PROJECTS,
  WIP_PROJECTS,
  type ProjectArtifact,
  type ProjectCategoryGroup,
  type ProjectPattern,
} from "@/data/projects";
import { getProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

type VaultFilter = "ALL" | ProjectCategoryGroup | "WIP";

const FILTERS: VaultFilter[] = [
  "ALL",
  "AI / AGENTS",
  "FULL-STACK",
  "WEB3 / SYSTEMS",
  "WIP",
];

const STEP_Z = 560;
const PIN_DISTANCE_PER_BAY = 340;
const BASE_Z = 200;
const WALL_ANGLES = [0, 90, 180, 270] as const;
const SURFACE_LABELS = [
  "FLOOR 0°",
  "WALL 90°",
  "CEILING 180°",
  "WALL 270°",
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

interface ProceduralPreviewProps {
  pattern: ProjectPattern;
  accentColor: string;
  secondaryColor: string;
  active?: boolean;
  large?: boolean;
}

function ProceduralShaderPreview({
  pattern,
  accentColor,
  secondaryColor,
  active = false,
  large = false,
}: ProceduralPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const [r1, g1, b1] = hexToRgb(accentColor);
    const [r2, g2, b2] = hexToRgb(secondaryColor);

    let rafId = 0;
    let t = Math.random() * 10;

    const draw = () => {
      if (!visibleRef.current && !active) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(draw);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      if (
        canvas.width !== Math.floor(w * dpr) ||
        canvas.height !== Math.floor(h * dpr)
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      t += active ? 0.026 : 0.014;

      ctx.fillStyle = "#0C0C0F";
      ctx.fillRect(0, 0, w, h);

      const bgGrad = ctx.createRadialGradient(
        w * (0.5 + Math.sin(t * 0.4) * 0.15),
        h * (0.5 + Math.cos(t * 0.35) * 0.12),
        10,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.75
      );
      bgGrad.addColorStop(
        0,
        `rgba(${r1}, ${g1}, ${b1}, ${active ? 0.18 : 0.11})`
      );
      bgGrad.addColorStop(0.55, `rgba(${r2}, ${g2}, ${b2}, 0.05)`);
      bgGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (pattern === "telemetry-grid") {
        const cols = 14;
        const rows = 8;
        ctx.lineWidth = 1;
        for (let r = 0; r <= rows; r++) {
          ctx.beginPath();
          for (let c = 0; c <= cols; c++) {
            const nx = c / cols;
            const ny = r / rows;
            const wave =
              Math.sin(nx * 5 + t * 1.4 + ny * 2.5) * 10 +
              Math.cos(ny * 4 - t) * 6;
            const x = nx * w;
            const y = ny * h + wave;
            if (c === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            r % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.34)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.18)`;
          ctx.stroke();
        }
      } else if (pattern === "agent-mesh") {
        const count = large ? 14 : 10;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + t * 0.25;
          const radX = w * (0.22 + (i % 3) * 0.09) + Math.sin(t + i) * 10;
          const radY =
            h * (0.2 + ((i + 1) % 3) * 0.1) + Math.cos(t * 1.2 + i) * 8;
          pts.push({
            x: w * 0.5 + Math.cos(angle) * radX,
            y: h * 0.5 + Math.sin(angle) * radY,
          });
        }
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
            if (d < w * 0.38) {
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, ${
                (1 - d / (w * 0.38)) * 0.48
              })`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
        for (let i = 0; i < pts.length; i++) {
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, i % 3 === 0 ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.85)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.75)`;
          ctx.fill();
        }
      } else if (pattern === "neural-cards") {
        const layers = [3, 4, 3];
        const nodes: { x: number; y: number }[][] = [];
        layers.forEach((count, li) => {
          const col: { x: number; y: number }[] = [];
          const lx = w * (0.2 + (li / (layers.length - 1)) * 0.6);
          for (let ni = 0; ni < count; ni++) {
            const ly =
              h * ((ni + 1) / (count + 1)) + Math.sin(t * 1.3 + li + ni) * 6;
            col.push({ x: lx, y: ly });
          }
          nodes.push(col);
        });
        for (let l = 0; l < nodes.length - 1; l++) {
          for (const a of nodes[l]) {
            for (const b of nodes[l + 1]) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.24)`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
        nodes.flat().forEach((n, idx) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle =
            idx % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.85)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.75)`;
          ctx.fill();
        });
      } else if (pattern === "chassis-wire") {
        const cx = w * 0.5;
        const cy = h * 0.5;
        ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.35)`;
        ctx.lineWidth = 1.2;
        for (let i = -2; i <= 2; i++) {
          const offset = Math.sin(t * 0.9 + i * 0.6) * 8;
          ctx.strokeRect(
            cx - w * (0.32 - Math.abs(i) * 0.04) + offset,
            cy - h * (0.24 - Math.abs(i) * 0.03),
            w * (0.64 - Math.abs(i) * 0.08),
            h * (0.48 - Math.abs(i) * 0.06)
          );
        }
        ctx.beginPath();
        ctx.moveTo(w * 0.12, cy);
        ctx.lineTo(w * 0.88, cy);
        ctx.strokeStyle = `rgba(${r2}, ${g2}, ${b2}, 0.32)`;
        ctx.stroke();
      } else if (pattern === "civic-topo") {
        ctx.lineWidth = 1.1;
        for (let i = 1; i <= 6; i++) {
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
            const rx = w * 0.07 * i + Math.sin(a * 3 + t + i) * 6;
            const ry = h * 0.055 * i + Math.cos(a * 2 - t + i) * 5;
            const px = w * 0.5 + Math.cos(a) * rx;
            const py = h * 0.5 + Math.sin(a) * ry;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.36)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.25)`;
          ctx.stroke();
        }
      } else if (pattern === "citation-prism") {
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let k = 0; k < 5; k++) {
          const ang = t * 0.35 + (k * Math.PI) / 5;
          const rad = Math.min(w, h) * 0.32;
          ctx.beginPath();
          for (let s = 0; s <= 3; s++) {
            const a = ang + (s * Math.PI * 2) / 3;
            const px = cx + Math.cos(a) * rad;
            const py = cy + Math.sin(a) * rad;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            k % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.38)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.24)`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      } else if (pattern === "x402-pulse") {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.min(w, h) * 0.45;
        for (let i = 0; i < 4; i++) {
          const phase = ((t * 0.45 + i * 0.25) % 1);
          const rad = phase * maxR;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, ${(1 - phase) * 0.55})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r2}, ${g2}, ${b2}, 0.9)`;
        ctx.fill();
      } else {
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let ring = 1; ring <= 4; ring++) {
          const rad = Math.min(w, h) * (0.14 * ring);
          ctx.beginPath();
          ctx.arc(
            cx,
            cy,
            rad,
            t * (ring % 2 === 0 ? 0.5 : -0.4) + ring,
            t * (ring % 2 === 0 ? 0.5 : -0.4) + ring + Math.PI * 1.35
          );
          ctx.strokeStyle =
            ring % 2 === 0
              ? `rgba(${r2}, ${g2}, ${b2}, 0.5)`
              : `rgba(${r1}, ${g1}, ${b1}, 0.55)`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? false;
        visibleRef.current = nextVisible;
        if ((nextVisible || active) && !rafId) {
          rafId = window.requestAnimationFrame(draw);
        } else if (!nextVisible && !active && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    if (active) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [pattern, accentColor, secondaryColor, active, large]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0C0C0F]">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

interface ProjectVisualPreviewProps {
  project: ProjectArtifact;
  active?: boolean;
  large?: boolean;
}

function ProjectVisualPreview({
  project,
  active = false,
  large = false,
}: ProjectVisualPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgFailed = Boolean(project.image && failedSrc === project.image);

  if (!project.image || imgFailed) {
    return (
      <div className="h-full w-full">
        <ProceduralShaderPreview
          pattern={project.pattern}
          accentColor={project.accentColor}
          secondaryColor={project.secondaryColor}
          active={active}
          large={large}
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0C0C0F]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={project.image}
        alt={`${project.title} :: ${project.category}`}
        loading={large ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onError={() => setFailedSrc(project.image ?? null)}
        style={{ objectPosition: project.imagePosition ?? "center" }}
        className={`h-full w-full object-cover select-none ${
          large
            ? "brightness-[0.86] contrast-[1.06]"
            : active
              ? "brightness-[0.9] contrast-[1.06] transition-[filter] duration-500"
              : "brightness-[0.65] contrast-[1.04]"
        }`}
      />

      {/* Luxury Obsidian + Copper Studio Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: large
            ? "linear-gradient(180deg, rgba(9, 9, 11, 0.55) 0%, rgba(9, 9, 11, 0.18) 42%, rgba(9, 9, 11, 0.94) 100%)"
            : "linear-gradient(180deg, rgba(9, 9, 11, 0.48) 0%, rgba(9, 9, 11, 0.15) 45%, rgba(9, 9, 11, 0.92) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: active ? 0.42 : 0.18,
          background: `radial-gradient(circle at 75% 22%, ${project.accentColor}30 0%, transparent 62%)`,
        }}
      />

      {/* Precision Corner Reticle Overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="none"
      >
        <line
          x1="14"
          y1="14"
          x2="28"
          y2="14"
          stroke={project.accentColor}
          strokeWidth="1"
        />
        <line
          x1="14"
          y1="14"
          x2="14"
          y2="28"
          stroke={project.accentColor}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

export function ProjectVault() {
  const [filter, setFilter] = useState<VaultFilter>("ALL");
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedProject, setSelectedProject] =
    useState<ProjectArtifact | null>(null);
  const [viewMode, setViewMode] = useState<"corridor" | "grid">("corridor");
  const [activeArchStep, setActiveArchStep] = useState<number | null>(null);
  const [tunnelRadius, setTunnelRadius] = useState(285);

  const sectionRef = useRef<HTMLElement>(null);
  const pinViewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lookPivotRef = useRef<HTMLDivElement>(null);
  const corridorPivotRef = useRef<HTMLDivElement>(null);
  const cardsPivotRef = useRef<HTMLDivElement>(null);
  const telemetryReadoutRef = useRef<HTMLSpanElement>(null);
  const drawerCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElRef = useRef<HTMLElement | null>(null);
  const archBulletRefs = useRef<Record<number, HTMLLIElement | null>>({});
  const mountRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const slabRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const plinthRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Respect user's reduced-motion preference by defaulting to flat grid
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rafId = window.requestAnimationFrame(() => {
      if (mq.matches) setViewMode("grid");
    });
    const onChange = (e: MediaQueryListEvent) => {
      setViewMode(e.matches ? "grid" : "corridor");
    };
    mq.addEventListener("change", onChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const openCaseStudy = useCallback((project: ProjectArtifact) => {
    lastFocusedElRef.current = document.activeElement as HTMLElement | null;
    setActiveArchStep(null);
    setSelectedProject(project);
    trackEvent("case_study_open", {
      project_id: project.id,
      project_title: project.title,
    });
  }, []);

  const closeCaseStudy = useCallback(() => {
    setSelectedProject(null);
    setActiveArchStep(null);
    window.requestAnimationFrame(() => {
      lastFocusedElRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (selectedProject) {
      const raf = window.requestAnimationFrame(() => {
        drawerCloseBtnRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    if (filter === "ALL") return PROJECTS;
    if (filter === "WIP") return WIP_PROJECTS;
    return PROJECTS.filter((p) => p.categoryGroup === filter);
  }, [filter]);

  const safeActiveIdx = Math.min(
    activeIdx,
    Math.max(0, filteredProjects.length - 1)
  );

  // Refs synced inside effects/handlers for zero-re-render 60fps RAF physics
  const filteredRef = useRef(filteredProjects);
  const targetIdxRef = useRef(safeActiveIdx);
  const scrollProgressRef = useRef(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const isScrollDrivenRef = useRef(false);
  const lastScrollBayRef = useRef(safeActiveIdx);
  const isVisibleRef = useRef(false);
  const isHoveringStageRef = useRef(false);
  const startRafRef = useRef<(() => void) | null>(null);

  const cameraRef = useRef({
    z: safeActiveIdx * STEP_Z,
    rollZ: -safeActiveIdx * 90,
    lookX: 0,
    lookY: 0,
    targetLookX: 0,
    targetLookY: 0,
    dragZ: 0,
    dragRoll: 0,
  });

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    lastDx: number;
    moved: boolean;
    suppressClickUntil: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    lastDx: 0,
    moved: false,
    suppressClickUntil: 0,
  });

  useEffect(() => {
    filteredRef.current = filteredProjects;
    targetIdxRef.current = safeActiveIdx;
    startRafRef.current?.();
  }, [filteredProjects, safeActiveIdx]);

  // Responsive tunnel radius via ResizeObserver
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateRadius = () => {
      const rect = stage.getBoundingClientRect();
      const nextR = Math.min(
        380,
        Math.max(190, Math.round(Math.min(rect.width * 0.34, rect.height * 0.44)))
      );
      setTunnelRadius((prev) => (prev === nextR ? prev : nextR));
    };

    const ro = new ResizeObserver(() => {
      updateRadius();
    });
    ro.observe(stage);
    window.addEventListener("resize", updateRadius);
    const initRaf = window.requestAnimationFrame(updateRadius);

    return () => {
      window.cancelAnimationFrame(initRaf);
      ro.disconnect();
      window.removeEventListener("resize", updateRadius);
    };
  }, []);

  // 60 FPS Non-Euclidean Corridor Gravity Roll & Camera Flight RAF Loop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;
    let lastTime = performance.now();

    const stepFrame = (now: number) => {
      if (!isVisibleRef.current) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const cam = cameraRef.current;
      const list = filteredRef.current;
      const maxIdx = Math.max(0, list.length - 1);
      const continuousIdx = isScrollDrivenRef.current
        ? scrollProgressRef.current * maxIdx
        : targetIdxRef.current;
      const goalZ = continuousIdx * STEP_Z + cam.dragZ;
      const goalRoll = -continuousIdx * 90 + cam.dragRoll;

      const motionAlpha = 1 - Math.exp(-8.5 * dt);
      const lookAlpha = 1 - Math.exp(-10 * dt);

      cam.z += (goalZ - cam.z) * motionAlpha;
      cam.rollZ += (goalRoll - cam.rollZ) * motionAlpha;
      cam.lookX += (cam.targetLookX - cam.lookX) * lookAlpha;
      cam.lookY += (cam.targetLookY - cam.lookY) * lookAlpha;

      if (Math.abs(goalZ - cam.z) < 0.08 && !dragStateRef.current.active) {
        cam.z = goalZ;
      }
      if (Math.abs(goalRoll - cam.rollZ) < 0.04 && !dragStateRef.current.active) {
        cam.rollZ = goalRoll;
      }

      if (lookPivotRef.current) {
        lookPivotRef.current.style.transform = `rotateX(${cam.lookX.toFixed(
          2
        )}deg) rotateY(${cam.lookY.toFixed(2)}deg)`;
      }

      if (corridorPivotRef.current) {
        const rollStr = Number.isInteger(cam.rollZ)
          ? `${cam.rollZ}deg`
          : `${cam.rollZ.toFixed(2)}deg`;
        corridorPivotRef.current.style.transform = `rotateZ(${rollStr}) translate3d(0px, 0px, ${cam.z.toFixed(
          2
        )}px)`;
      }

      if (cardsPivotRef.current) {
        cardsPivotRef.current.style.transform = `translate3d(0px, 0px, ${cam.z.toFixed(
          2
        )}px)`;
      }

      if (telemetryReadoutRef.current) {
        const roundedRoll = Math.round(cam.rollZ);
        const roundedZ = Math.round(cam.z);
        telemetryReadoutRef.current.textContent = `ROLL:${roundedRoll}° // Z:${roundedZ}PX`;
      }

      // Depth-based atmospheric visibility & culling (apply opacity ONLY to leaf nodes so preserve-3d never flattens!)
      const activeIndex = isScrollDrivenRef.current
        ? Math.min(maxIdx, Math.max(0, Math.round(continuousIdx)))
        : targetIdxRef.current;
      for (let i = 0; i < list.length; i++) {
        const id = list[i].id;
        const mount = mountRefs.current[id];
        const slab = slabRefs.current[id];
        const plinth = plinthRefs.current[id];
        if (!mount) continue;

        const worldZ = -(BASE_Z + i * STEP_Z) + cam.z;
        const isCurrent = i === activeIndex;
        if (worldZ > 95) {
          // Passed behind camera: fade cleanly out so it never blocks active view
          const fade = Math.max(0, 1 - (worldZ - 95) / 140);
          mount.style.visibility = fade <= 0.02 ? "hidden" : "visible";
          mount.style.pointerEvents = "none";
          if (slab) {
            slab.style.opacity = fade.toFixed(3);
            slab.style.pointerEvents = "none";
          }
          if (plinth) plinth.style.opacity = fade.toFixed(3);
        } else {
          // Active bay (-200) -> 1.0, deeper bays recede smoothly into obsidian distance
          const distFromFocus = Math.max(0, -(worldZ + BASE_Z));
          const depthOpacity = isCurrent
            ? 1
            : Math.max(0.28, 0.86 - (distFromFocus / (STEP_Z * 3.4)) * 0.58);
          const allowPointer = isCurrent || i <= activeIndex + 2;
          mount.style.visibility = "visible";
          mount.style.pointerEvents = allowPointer ? "auto" : "none";
          if (slab) {
            slab.style.opacity = depthOpacity.toFixed(3);
            slab.style.pointerEvents = allowPointer ? "auto" : "none";
          }
          if (plinth) plinth.style.opacity = depthOpacity.toFixed(3);
        }
      }

      rafId = window.requestAnimationFrame(stepFrame);
    };

    const startLoopIfVisible = () => {
      if (isVisibleRef.current && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(stepFrame);
      }
    };
    startRafRef.current = startLoopIfVisible;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isVisibleRef.current = visible;
        if (visible) {
          startLoopIfVisible();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    observer.observe(section);

    return () => {
      startRafRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Continuous GSAP ScrollTrigger Pin & Scrub (Desktop >= 768px, Corridor mode only)
  useEffect(() => {
    const viewport = pinViewportRef.current;
    if (!viewport || viewMode !== "corridor") {
      isScrollDrivenRef.current = false;
      scrollTriggerRef.current = null;
      ScrollTrigger.refresh();
      return;
    }

    const len = filteredProjects.length;
    const maxIdx = Math.max(0, len - 1);
    const scrollDistance = Math.max(1, len - 1) * PIN_DISTANCE_PER_BAY;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      isScrollDrivenRef.current = true;
      let isInitialized = false;

      const st = ScrollTrigger.create({
        trigger: viewport,
        start: "top top",
        end: () => `+=${scrollDistance}`,
        pin: true,
        scrub: true,
        snap:
          len > 1
            ? {
                snapTo: 1 / (len - 1),
                duration: { min: 0.16, max: 0.38 },
                delay: 0.08,
                ease: "power2.out",
              }
            : undefined,
        anticipatePin: 1,
        fastScrollEnd: true,
        preventOverlaps: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollTriggerRef.current = self;
          scrollProgressRef.current = self.progress;
          if (self.isActive) {
            isVisibleRef.current = true;
            startRafRef.current?.();
          }

          const nextBay = Math.min(
            maxIdx,
            Math.max(0, Math.round(self.progress * maxIdx))
          );
          if (nextBay !== lastScrollBayRef.current) {
            lastScrollBayRef.current = nextBay;
            targetIdxRef.current = nextBay;
            if (isInitialized && self.isActive) {
              audioEngine.playModeSwitchSweep();
            }
            setActiveIdx(nextBay);
          }
        },
      });

      scrollTriggerRef.current = st;
      scrollProgressRef.current = st.progress;
      const initBay = Math.min(
        maxIdx,
        Math.max(0, Math.round(st.progress * maxIdx))
      );
      lastScrollBayRef.current = initBay;
      targetIdxRef.current = initBay;
      isInitialized = true;
      startRafRef.current?.();

      return () => {
        isScrollDrivenRef.current = false;
        scrollTriggerRef.current = null;
      };
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
      isScrollDrivenRef.current = false;
      scrollTriggerRef.current = null;
    };
  }, [filteredProjects.length, filter, viewMode]);

  const rollToIndex = useCallback(
    (nextIndex: number) => {
      const len = filteredProjects.length;
      if (len === 0) return;
      const wrapped = ((nextIndex % len) + len) % len;
      const st = scrollTriggerRef.current;

      if (st && len > 1) {
        const targetScroll =
          st.start + (wrapped / (len - 1)) * (st.end - st.start);
        if (wrapped === safeActiveIdx) {
          audioEngine.playClickHarmonic();
        }
        window.scrollTo({ top: targetScroll, behavior: "smooth" });
        return;
      }

      if (wrapped !== safeActiveIdx) {
        audioEngine.playModeSwitchSweep();
      } else {
        audioEngine.playClickHarmonic();
      }
      setActiveIdx(wrapped);
    },
    [filteredProjects.length, safeActiveIdx]
  );

  const handleStepCorridor = useCallback(
    (dir: -1 | 1) => {
      rollToIndex(safeActiveIdx + dir);
    },
    [rollToIndex, safeActiveIdx]
  );

  const handleFilterChange = useCallback(
    (nextFilter: VaultFilter) => {
      if (nextFilter === filter) return;
      audioEngine.playClickHarmonic();
      const st = scrollTriggerRef.current;
      if (st && st.isActive) {
        window.scrollTo({ top: st.start, behavior: "auto" });
      }
      scrollProgressRef.current = 0;
      lastScrollBayRef.current = 0;
      targetIdxRef.current = 0;
      cameraRef.current.z = 0;
      cameraRef.current.rollZ = 0;
      setFilter(nextFilter);
      setActiveIdx(0);
    },
    [filter]
  );

  // Pointer Look-Around (±6deg) & Horizontal Drag to Roll
  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      // Ignore clicks starting directly on interactive controls outside slabs
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-corridor-control='true']")) return;

      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        lastDx: 0,
        moved: false,
        suppressClickUntil: dragStateRef.current.suppressClickUntil,
      };
    },
    []
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      if (!stage) return;

      if (e.pointerType !== "touch") {
        const rect = stage.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = Math.max(
            -1,
            Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1)
          );
          const ny = Math.max(
            -1,
            Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1)
          );
          cameraRef.current.targetLookY = nx * 6;
          cameraRef.current.targetLookX = -ny * 5.5;
        }
      }

      const drag = dragStateRef.current;
      if (drag.active && drag.pointerId === e.pointerId) {
        const dx = e.clientX - drag.startX;
        drag.lastDx = dx;
        if (Math.abs(dx) > 10) {
          drag.moved = true;
        }
        if (drag.moved) {
          const clampedRatio = Math.max(-1.05, Math.min(1.05, dx / 190));
          cameraRef.current.dragRoll = clampedRatio * 90;
          cameraRef.current.dragZ = -clampedRatio * STEP_Z * 0.65;
        }
      }
    },
    []
  );

  const finishStageDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const dx = drag.lastDx;
      const didMove = drag.moved;
      drag.active = false;
      drag.pointerId = -1;
      cameraRef.current.dragRoll = 0;
      cameraRef.current.dragZ = 0;

      if (didMove) {
        drag.suppressClickUntil = performance.now() + 260;
        if (dx < -48) {
          handleStepCorridor(1);
        } else if (dx > 48) {
          handleStepCorridor(-1);
        }
      }
    },
    [handleStepCorridor]
  );

  const handleStagePointerLeave = useCallback(() => {
    isHoveringStageRef.current = false;
    cameraRef.current.targetLookX = 0;
    cameraRef.current.targetLookY = 0;
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      cameraRef.current.dragRoll = 0;
      cameraRef.current.dragZ = 0;
    }
  }, []);

  const handleStepDrawer = useCallback(
    (dir: -1 | 1) => {
      if (!selectedProject) return;
      audioEngine.playClickHarmonic();
      const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
      const nextIdx = (idx + dir + PROJECTS.length) % PROJECTS.length;
      const nextProj = PROJECTS[nextIdx];
      setActiveArchStep(null);
      setSelectedProject(nextProj);
      trackEvent("case_study_open", {
        project_id: nextProj.id,
        project_title: nextProj.title,
      });

      const inFiltered = filteredProjects.findIndex((p) => p.id === nextProj.id);
      if (inFiltered !== -1) {
        const st = scrollTriggerRef.current;
        if (st && filteredProjects.length > 1) {
          const targetScroll =
            st.start +
            (inFiltered / (filteredProjects.length - 1)) * (st.end - st.start);
          window.scrollTo({ top: targetScroll, behavior: "smooth" });
        } else {
          setActiveIdx(inFiltered);
        }
      }
    },
    [selectedProject, filteredProjects]
  );

  // Keyboard Navigation: Esc closes drawer, Left/Right steps drawer or rolls corridor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject) {
        if (e.key === "Escape") {
          audioEngine.playClickHarmonic();
          closeCaseStudy();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handleStepDrawer(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          handleStepDrawer(-1);
        }
        return;
      }

      if (viewMode !== "corridor") return;

      const activeEl = document.activeElement;
      const isFocusedInSection =
        Boolean(sectionRef.current && activeEl && sectionRef.current.contains(activeEl));
      if (!isHoveringStageRef.current && !isFocusedInSection) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleStepCorridor(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleStepCorridor(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, viewMode, handleStepCorridor, handleStepDrawer, closeCaseStudy]);

  const activeProject = filteredProjects[safeActiveIdx] ?? filteredProjects[0];
  const activeTheme = getProjectTheme(activeProject?.id ?? "");
  const activeSurface = SURFACE_LABELS[safeActiveIdx % 4];

  // Corridor structural dimensions derived from tunnelRadius (capped for Safari CoreAnimation perf)
  const R = tunnelRadius;
  const tunnelDiameter = R * 2;
  const tunnelFrontZ = 420;
  const tunnelBackZ = -Math.min(2800, Math.max(filteredProjects.length, 4) * STEP_Z + 800);
  const tunnelLength = tunnelFrontZ - tunnelBackZ;
  const tunnelMidZ = (tunnelFrontZ + tunnelBackZ) / 2;

  const ribCount = Math.min(12, Math.ceil((Math.max(filteredProjects.length, 4) * STEP_Z + 840) / 280));
  const slabWidth = Math.min(540, Math.round(R * 1.58));
  const slabHeight = Math.min(340, Math.max(255, Math.round(R * 1.08)));
  const slabCenterY = Math.round(R * 0.13);
  const plinthHeight = Math.max(24, R - (slabCenterY + slabHeight / 2));

  return (
    <section
      ref={sectionRef}
      id="act-03"
      className="relative overflow-x-clip border-t border-white/[0.08] bg-[#09090B]"
    >
      <div
        ref={pinViewportRef}
        className={`relative flex w-full flex-col justify-between px-5 py-20 md:px-10 md:pb-6 md:pt-24 ${
          viewMode === "corridor" ? "md:h-screen" : "min-h-screen"
        }`}
      >
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col justify-between">
          {/* Section Header + Corridor Orientation HUD & Category Filters */}
          <div className="flex shrink-0 flex-col justify-between gap-4 border-b border-white/[0.08] pb-4 xl:flex-row xl:items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
                <Compass className="h-3.5 w-3.5" />
                <span>ACT 03 // THE INCEPTION CORRIDOR</span>
              </div>
              <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-5xl">
                SHIPPED{" "}
                <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  Artifacts
                </span>
              </h2>
              <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
                {filteredProjects.length} PRODUCTION SYSTEMS MOUNTED ALONG A
                NON-EUCLIDEAN 3D CORRIDOR. SCROLL OR ROLL GRAVITY 90° PER BAY
                TO SWING WALLS AND CEILINGS INTO THE FLOOR.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
              {/* Corridor Orientation Telemetry Pill */}
              {viewMode === "corridor" && (
                <div className="flex flex-wrap items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#111114] px-3.5 py-1.5">
                  <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#D6B48C]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
                    <span>{activeSurface}</span>
                  </span>
                  <span className="text-zinc-700">|</span>
                  <span
                    ref={telemetryReadoutRef}
                    data-corridor-telemetry="true"
                    className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 tabular-nums"
                  >
                    ROLL:0° // Z:0PX
                  </span>
                </div>
              )}

              {/* View Mode Toggle: 3D Corridor vs Flat Grid */}
              <div
                className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#111114] p-1"
                role="group"
                aria-label="Vault view mode"
              >
                <button
                  type="button"
                  data-cursor="MODE"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setViewMode("corridor");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
                    viewMode === "corridor"
                      ? "bg-[#C89B6E] font-bold text-[#09090B]"
                      : "text-zinc-400 hover:text-[#F4F1EA]"
                  }`}
                >
                  <Orbit className="h-3 w-3" />
                  <span>3D</span>
                </button>
                <button
                  type="button"
                  data-cursor="MODE"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setViewMode("grid");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#C89B6E] font-bold text-[#09090B]"
                      : "text-zinc-400 hover:text-[#F4F1EA]"
                  }`}
                >
                  <LayoutGrid className="h-3 w-3" />
                  <span>GRID</span>
                </button>
              </div>

              {/* Category Filters */}
              <div
                className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114] p-1.5"
                role="group"
                aria-label="Filter projects"
              >
                {FILTERS.map((item) => {
                  const active = item === filter;
                  return (
                    <button
                      key={item}
                      type="button"
                      data-cursor="FILTER"
                      onMouseEnter={() => audioEngine.playHoverTick()}
                      onClick={() => handleFilterChange(item)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-all cursor-pointer ${
                        active
                          ? "bg-[#F4F1EA] font-bold text-[#09090B]"
                          : "text-zinc-400 hover:text-[#F4F1EA]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Flat Grid Fallback / Reduced-Motion View */}
          {viewMode === "grid" ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0E0E12] transition-colors hover:border-[#C89B6E]/65"
                >
                  <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08]">
                    <ProjectVisualPreview project={project} active />
                    <div className="pointer-events-none absolute inset-x-4 top-3 flex items-center justify-between font-mono text-[9px] tracking-[0.2em]">
                      <span className="rounded border border-[#C89B6E]/35 bg-[#09090B]/90 px-2 py-0.5 text-[#D6B48C]">
                        {`${project.index} // ${project.year}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {project.liveUrl && (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-400/35 bg-[#09090B]/90 px-2 py-0.5 text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            LIVE
                          </span>
                        )}
                        <span className="rounded border border-white/10 bg-[#09090B]/90 px-2 py-0.5 text-zinc-300">
                          {project.categoryGroup}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                        {project.category}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-extrabold uppercase tracking-tight text-[#F4F1EA]">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {project.tagline}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {project.metrics[0] && (
                          <span className="rounded-full border border-[#C89B6E]/35 bg-[#161310] px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-[#D6B48C]">
                            {project.metrics[0].value}
                          </span>
                        )}
                        {project.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/10 bg-[#141418] px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/projects/${project.id}`}
                          data-cursor="OPEN"
                          onClick={() => audioEngine.playClickHarmonic()}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#141418] px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-zinc-200 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C]"
                        >
                          <span>PAGE</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          data-cursor="OPEN"
                          onClick={() => {
                            audioEngine.playClickHarmonic();
                            openCaseStudy(project);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#C89B6E] px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#09090B] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
                        >
                          <span>CASE STUDY →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            /* 3D Non-Euclidean Rotating Architectural Corridor Viewport */
            <div
              ref={stageRef}
              tabIndex={0}
              aria-label="Inception Corridor 3D Project Vault"
              onPointerEnter={() => {
                isHoveringStageRef.current = true;
              }}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={finishStageDrag}
              onPointerCancel={finishStageDrag}
              onPointerLeave={handleStagePointerLeave}
              style={{
                touchAction: "pan-y",
              }}
              className="relative mt-6 h-[500px] overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#09090B] select-none focus:outline-none focus-visible:border-[#C89B6E]/60 sm:h-[560px] md:mt-4 md:h-auto md:min-h-[380px] md:flex-1"
            >
              {/* Ambient Tunnel Depth Vignette + Active Bay Theme Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle at 50% 58%, ${activeTheme.accent}1C 0%, transparent 46%), radial-gradient(circle at 50% 50%, transparent 32%, rgba(9, 9, 11, 0.58) 78%, rgba(9, 9, 11, 0.94) 100%)`,
                }}
              />

              {/* Top Calibration HUD Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-4 z-20 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] text-zinc-500"
              >
                <span>
                  INCEPTION CORRIDOR // BAY {activeProject?.index ?? "01"} OF{" "}
                  {String(filteredProjects.length).padStart(2, "0")}
                </span>
                <span className="sm:hidden text-[#C89B6E]/80">
                  SWIPE OR TAP CONTROLS
                </span>
                <span className="hidden sm:inline text-[#C89B6E]/80">
                  SCROLL, DRAG OR ARROWS TO ROLL 90°
                </span>
              </div>

            {/* Inner Unclipped Perspective Wrapper (prevents Safari overflow:hidden from flattening preserve-3d) */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                perspective: "1100px",
                WebkitPerspective: "1100px",
                perspectiveOrigin: "50% 50%",
                transform: "translateZ(0)",
                WebkitTransform: "translateZ(0)",
              }}
            >
            {/* 3D Look-Around Pivot (centered at viewer focus) */}
            <div
              ref={lookPivotRef}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 0,
                height: 0,
                transformStyle: "preserve-3d",
                WebkitTransformStyle: "preserve-3d",
                willChange: "transform",
              }}
            >
              {/* 3D Corridor Gravity-Roll & Camera-Flight Pivot */}
              <div
                ref={corridorPivotRef}
                data-corridor-pivot="true"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 0,
                  height: 0,
                  transformStyle: "preserve-3d",
                  WebkitTransformStyle: "preserve-3d",
                  willChange: "transform",
                  transform: "rotateZ(0deg) translate3d(0px, 0px, 0px)",
                }}
              >
              {/* 4 Structural Tunnel Surfaces: Floor (0°), Right Wall (90°), Ceiling (180°), Left Wall (270°) */}
              {WALL_ANGLES.map((wallDeg, wallIdx) => (
                <div
                  key={`wall-${wallDeg}`}
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: 0,
                    height: 0,
                    transformStyle: "preserve-3d",
                    WebkitTransformStyle: "preserve-3d",
                    transform: `rotateZ(${wallDeg}deg)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: -R,
                      top: -tunnelLength / 2,
                      width: tunnelDiameter,
                      height: tunnelLength,
                      transformOrigin: "50% 50%",
                      transform: `translate3d(0px, ${R}px, ${tunnelMidZ}px) rotateX(90deg)`,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      backgroundColor: wallIdx % 2 === 0 ? "#09090C" : "#0B0B10",
                      borderLeft: "1px solid rgba(200, 155, 110, 0.28)",
                      borderRight: "1px solid rgba(200, 155, 110, 0.28)",
                      backgroundImage: [
                        // Copper center structural spine
                        "linear-gradient(to right, transparent 48.5%, rgba(200, 155, 110, 0.18) 49.8%, rgba(200, 155, 110, 0.18) 50.2%, transparent 51.5%)",
                        // Transverse architectural ribs along tunnel depth
                        "repeating-linear-gradient(to bottom, rgba(228, 228, 231, 0.085) 0px, rgba(228, 228, 231, 0.085) 1px, transparent 1px, transparent 140px)",
                        // Longitudinal titanium grid lines
                        `repeating-linear-gradient(to right, rgba(228, 228, 231, 0.055) 0px, rgba(228, 228, 231, 0.055) 1px, transparent 1px, transparent ${Math.max(
                          48,
                          Math.round(R / 3)
                        )}px)`,
                      ].join(", "),
                    }}
                  />
                </div>
              ))}

              {/* Architectural Square Portal Ribs along Corridor Depth */}
              {Array.from({ length: ribCount }, (_, k) => {
                const ribZ = 80 - k * 280;
                const isMajorBay = k % 2 === 0;
                return (
                  <div
                    key={`rib-${k}`}
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: -R,
                      top: -R,
                      width: tunnelDiameter,
                      height: tunnelDiameter,
                      transform: `translate3d(0px, 0px, ${ribZ}px)`,
                      border: isMajorBay
                        ? "1px solid rgba(200, 155, 110, 0.18)"
                        : "1px solid rgba(228, 228, 231, 0.06)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      pointerEvents: "none",
                    }}
                  >
                    {isMajorBay && (
                      <>
                        <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-[#C89B6E]/60" />
                        <span className="absolute -right-px -top-px h-3 w-3 border-r border-t border-[#C89B6E]/60" />
                        <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#C89B6E]/60" />
                        <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[#C89B6E]/60" />
                      </>
                    )}
                  </div>
                );
              })}

              {/* Vanishing-Point Horizon Portal at Far End of Corridor */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: -R * 0.45,
                  top: -R * 0.45,
                  width: R * 0.9,
                  height: R * 0.9,
                  transform: `translate3d(0px, 0px, ${
                    -(filteredProjects.length * STEP_Z + 760)
                  }px)`,
                  border: "1px solid rgba(200, 155, 110, 0.25)",
                  background:
                    "radial-gradient(circle, rgba(200, 155, 110, 0.16) 0%, rgba(9, 9, 11, 0) 70%)",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  pointerEvents: "none",
                }}
              />

              {/* Project Slabs Mounted Upright Along Corridor Z-Axis (only surrounding tunnel rotates) */}
            </div>

            <div
              ref={cardsPivotRef}
              data-cards-pivot="true"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 0,
                height: 0,
                transformStyle: "preserve-3d",
                WebkitTransformStyle: "preserve-3d",
                willChange: "transform",
                transform: "translate3d(0px, 0px, 0px)",
              }}
            >
              {filteredProjects.map((project, index) => {
                const isActive = index === safeActiveIdx;
                const bayTheme = getProjectTheme(project.id);
                const slotZ = -(BASE_Z + index * STEP_Z);
                const depthOffsetX = isActive ? 0 : index % 2 === 0 ? -28 : 28;
                const depthScale = isActive ? 1 : 0.92;
                const surfaceTag = SURFACE_LABELS[index % 4];

                return (
                  <div
                    key={project.id}
                    ref={(el) => {
                      mountRefs.current[project.id] = el;
                    }}
                    data-corridor-bay={project.index}
                    data-bay-active={isActive ? "true" : "false"}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: 0,
                      height: 0,
                      transformStyle: "preserve-3d",
                      WebkitTransformStyle: "preserve-3d",
                      transform: `translate3d(${depthOffsetX}px, 0px, ${slotZ}px) scale(${depthScale})`,
                      transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
                      zIndex: isActive ? 100 : Math.max(1, 50 - index),
                    }}
                  >
                    {/* Architectural Anchoring Plinth Bolted Directly to the Surface at y = +R */}
                    <div
                      ref={(el) => {
                        plinthRefs.current[project.id] = el;
                      }}
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: -Math.round(slabWidth * 0.36),
                        top: slabCenterY + slabHeight / 2,
                        width: Math.round(slabWidth * 0.72),
                        height: plinthHeight,
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        pointerEvents: "none",
                      }}
                      className="flex flex-col items-center justify-between"
                    >
                      <div className="flex w-full justify-between px-8">
                        <span
                          className={`block h-full w-px ${
                            isActive ? "bg-[#C89B6E]/75" : "bg-white/15"
                          }`}
                          style={{ height: plinthHeight - 4 }}
                        />
                        <span
                          className={`block h-full w-px ${
                            isActive ? "bg-[#C89B6E]/75" : "bg-white/15"
                          }`}
                          style={{ height: plinthHeight - 4 }}
                        />
                      </div>
                      <div
                        className={`flex w-full items-center justify-between border-t px-3 py-1 font-mono text-[8px] tracking-[0.22em] ${
                          isActive
                            ? "border-[#C89B6E]/70 bg-[#141210] text-[#D6B48C]"
                            : "border-white/15 bg-[#0C0C0F] text-zinc-500"
                        }`}
                      >
                        <span>BAY {project.index}</span>
                        <span>{surfaceTag}</span>
                      </div>
                    </div>

                    {/* Suspended Project Slab (zero backdrop-blur on 3D surface) */}
                    <div
                      ref={(el) => {
                        slabRefs.current[project.id] = el;
                      }}
                      role="button"
                      tabIndex={0}
                      data-cursor={isActive ? "PEEK" : "ROLL"}
                      data-project-slab={project.id}
                      onMouseEnter={() => audioEngine.playHoverTick()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isActive) {
                            audioEngine.playClickHarmonic();
                            openCaseStudy(project);
                          } else {
                            rollToIndex(index);
                          }
                        }
                      }}
                      onClick={() => {
                        if (performance.now() < dragStateRef.current.suppressClickUntil) {
                          return;
                        }
                        if (isActive) {
                          audioEngine.playClickHarmonic();
                          openCaseStudy(project);
                        } else {
                          rollToIndex(index);
                        }
                      }}
                      style={{
                        position: "absolute",
                        left: -slabWidth / 2,
                        top: slabCenterY - slabHeight / 2,
                        width: slabWidth,
                        height: slabHeight,
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        borderColor: isActive ? `${bayTheme.accent}CC` : "rgba(255, 255, 255, 0.14)",
                        backgroundColor: isActive ? bayTheme.surface : "#0B0B0E",
                        boxShadow: isActive
                          ? `0 24px 70px rgba(0, 0, 0, 0.85), 0 0 38px ${bayTheme.accent}28`
                          : "0 16px 40px rgba(0, 0, 0, 0.75)",
                      }}
                      className="group flex flex-col overflow-hidden rounded-2xl border text-left transition-colors duration-300 cursor-pointer"
                    >
                      {/* Top Theme Hairline Accent */}
                      <div
                        aria-hidden="true"
                        className="h-[2px] w-full shrink-0"
                        style={{
                          background: isActive
                            ? `linear-gradient(90deg, transparent, ${bayTheme.accent}, ${bayTheme.secondary}, ${bayTheme.accent}, transparent)`
                            : "linear-gradient(90deg, transparent, rgba(228,228,231,0.2), transparent)",
                        }}
                      />

                      {/* Upper Visual Preview (50% height for 16:9 UI framing) */}
                      <div className="relative h-[50%] w-full shrink-0 overflow-hidden border-b border-white/[0.08]">
                        <ProjectVisualPreview project={project} active={isActive} />
                        <div className="pointer-events-none absolute inset-x-3.5 top-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.2em]">
                          <span
                            className="rounded border bg-[#09090B]/90 px-2 py-0.5"
                            style={{
                              borderColor: `${bayTheme.accent}55`,
                              color: bayTheme.secondary,
                            }}
                          >
                            {`${project.index} // ${project.year}`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {project.liveUrl && (
                              <span className="inline-flex items-center gap-1 rounded border border-emerald-400/35 bg-[#09090B]/90 px-2 py-0.5 text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                LIVE
                              </span>
                            )}
                            <span className="rounded bg-[#09090B]/90 px-2 py-0.5 text-zinc-300 border border-white/10">
                              {project.isWip ? "WIP" : project.categoryGroup}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Lower Architectural Content & Action Strip */}
                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div>
                          <div className="truncate font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                            {project.category}
                          </div>
                          <h3 className="mt-1 truncate font-display text-lg font-extrabold uppercase tracking-tight text-[#F4F1EA] sm:text-xl">
                            {project.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-400 sm:text-xs">
                            {project.tagline}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
                          <div className="flex flex-wrap items-center gap-1.5 overflow-hidden">
                            {isActive && project.metrics[0] && (
                              <span
                                className="rounded-full border bg-[#09090B]/70 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em]"
                                style={{
                                  borderColor: `${bayTheme.accent}66`,
                                  color: bayTheme.secondary,
                                }}
                              >
                                {project.metrics[0].value}
                              </span>
                            )}
                            {project.stack.slice(0, isActive ? 2 : 3).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/10 bg-[#141418] px-2 py-0.5 font-mono text-[9px] tracking-[0.1em] text-zinc-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          {isActive ? (
                            <div className="flex shrink-0 items-center gap-1.5">
                              <span className="hidden sm:inline-flex items-center rounded-full border border-white/15 bg-[#141418] px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-zinc-300">
                                PEEK
                              </span>
                              <Link
                                href={`/projects/${project.id}`}
                                data-cursor="OPEN"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  audioEngine.playClickHarmonic();
                                }}
                                className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#09090B] transition-opacity hover:opacity-90"
                                style={{ backgroundColor: bayTheme.accent }}
                              >
                                <span>OPEN PAGE</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            </div>
                          ) : (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#141418] px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-zinc-300">
                              <span>FOCUS →</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        </div>
          )}

        {/* Intuitive Corridor Controls: PREV / Direct Project Rail (01–08) / NEXT */}
        {viewMode === "corridor" && (
        <div
          data-corridor-control="true"
          className="mt-5 flex shrink-0 flex-col items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] px-4 py-3 sm:flex-row sm:px-5 md:mt-4"
        >
          <button
            type="button"
            data-cursor="PREV"
            data-corridor-prev="true"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => handleStepCorridor(-1)}
            aria-label="Previous project roll"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-[#18181C] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4F1EA] transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] sm:w-auto cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>PREV</span>
          </button>

          {/* Direct Project Rail (01–08) */}
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Corridor project bays"
          >
            {filteredProjects.map((project, idx) => {
              const isCurrent = idx === safeActiveIdx;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Roll to ${project.index} ${project.title}`}
                  data-cursor="ROLL"
                  data-corridor-index={project.index}
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  onClick={() => rollToIndex(idx)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-all cursor-pointer ${
                    isCurrent
                      ? "border-[#C89B6E] bg-[#C89B6E] font-bold text-[#09090B]"
                      : "border-white/10 bg-[#16161B] text-zinc-400 hover:border-white/30 hover:text-[#F4F1EA]"
                  }`}
                >
                  <span>{project.index}</span>
                  {isCurrent && (
                    <span className="hidden md:inline max-w-[140px] truncate text-[9px]">
                      {`// ${project.title}`}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-cursor="NEXT"
            data-corridor-next="true"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => handleStepCorridor(1)}
            aria-label="Next project roll"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-[#18181C] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4F1EA] transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C] sm:w-auto cursor-pointer"
          >
            <span>NEXT</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        )}
        </div>
      </div>

      {/* Full-Bleed Case Study Drawer */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
          onClick={() => {
            audioEngine.playClickHarmonic();
            closeCaseStudy();
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProject.title} case study`}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-white/[0.08] bg-[#111114] shadow-2xl"
          >
            {/* Top Sticky Drawer Controls */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#111114]/92 px-6 py-4 backdrop-blur-md">
              <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: selectedProject.accentColor }}
                />
                <span className="text-zinc-300">
                  ARTIFACT // {selectedProject.index}
                </span>
                <span className="hidden sm:inline text-zinc-600">::</span>
                <span className="hidden sm:inline text-zinc-400">
                  {selectedProject.category}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    aria-label="Open live deployment"
                    className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-emerald-300 transition-colors hover:bg-emerald-500/20"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>LIVE</span>
                  </a>
                )}
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    aria-label="Open source repository"
                    className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C]"
                  >
                    <FolderGit2 className="h-3 w-3" />
                    <span>REPO</span>
                  </a>
                )}
                <Link
                  href={`/projects/${selectedProject.id}`}
                  data-cursor="OPEN"
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C89B6E]/45 bg-[#191511] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#D6B48C] transition-colors hover:bg-[#C89B6E] hover:text-[#09090B]"
                >
                  <span>FULL PAGE</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  data-cursor="PREV"
                  onClick={() => handleStepDrawer(-1)}
                  aria-label="Previous project"
                  className="rounded-full border border-white/10 bg-white/[0.03] p-2 text-zinc-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  data-cursor="NEXT"
                  onClick={() => handleStepDrawer(1)}
                  aria-label="Next project"
                  className="rounded-full border border-white/10 bg-white/[0.03] p-2 text-zinc-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  ref={drawerCloseBtnRef}
                  type="button"
                  data-cursor="CLOSE"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    closeCaseStudy();
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-200 transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C] cursor-pointer"
                >
                  <span>CLOSE</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 3-Column JetBrains Mono Telemetry Proof Strip */}
            <div
              data-telemetry-proof="true"
              className="grid grid-cols-1 gap-3 border-b border-white/[0.08] bg-[#0B0B0E] px-6 py-4 font-mono sm:grid-cols-3"
            >
              <div className="space-y-1">
                <div className="text-[9px] tracking-[0.2em] text-zinc-500">
                  ROLE &amp; OWNERSHIP
                </div>
                <div className="text-[11px] font-semibold leading-snug tracking-[0.06em] text-[#F4F1EA]">
                  {selectedProject.telemetryProof.roleOwnership}
                </div>
              </div>
              <div className="space-y-1 sm:border-l sm:border-white/[0.08] sm:pl-4">
                <div className="text-[9px] tracking-[0.2em] text-zinc-500">
                  SYSTEM ARCHITECTURE
                </div>
                <div className="text-[11px] font-semibold leading-snug tracking-[0.06em] text-[#D6B48C]">
                  {selectedProject.telemetryProof.systemArchitecture}
                </div>
              </div>
              <div className="space-y-1 sm:border-l sm:border-white/[0.08] sm:pl-4">
                <div className="text-[9px] tracking-[0.2em] text-zinc-500">
                  MEASURED IMPACT / LATENCY
                </div>
                <div className="text-[11px] font-semibold leading-snug tracking-[0.06em] text-[#E4E4E7]">
                  {selectedProject.telemetryProof.measuredImpact}
                </div>
              </div>
            </div>

            {/* Architectural System Flow Diagram */}
            <div
              data-arch-flow="true"
              className="border-b border-white/[0.08] bg-[#09090C] px-6 py-4 font-mono"
            >
              <div className="mb-3 flex items-center justify-between gap-2 text-[9px] tracking-[0.2em] text-zinc-500">
                <div className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: selectedProject.accentColor }}
                  />
                  <span>SYSTEM ARCHITECTURE // TOPOLOGY FLOW</span>
                </div>
                <span className="text-[#D6B48C]/80">4-NODE PIPELINE</span>
              </div>

              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-1.5">
                {selectedProject.archFlow.map((node, idx) => (
                  <div
                    key={`${selectedProject.id}-flow-${idx}`}
                    className="flex flex-1 flex-col items-center sm:flex-row sm:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playClickHarmonic();
                        setActiveArchStep(idx);
                        archBulletRefs.current[idx]?.scrollIntoView({
                          behavior: "smooth",
                          block: "nearest",
                        });
                      }}
                      className={`w-full flex-1 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                        activeArchStep === idx
                          ? "border-[#C89B6E] bg-[#1A1612]"
                          : "border-white/10 bg-[#111114] hover:border-[#C89B6E]/55"
                      }`}
                      style={{
                        boxShadow: "inset 0 1px 0 rgba(214, 180, 140, 0.08)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 text-[8px] tracking-[0.18em] text-[#C89B6E]">
                        <span>NODE 0{idx + 1}</span>
                        <span className="h-1 w-1 rounded-full bg-[#D6B48C]/70" />
                      </div>
                      <div className="mt-1 truncate text-[10.5px] font-semibold tracking-[0.04em] text-[#F4F1EA]">
                        {node}
                      </div>
                    </button>

                    {idx < selectedProject.archFlow.length - 1 && (
                      <>
                        {/* Desktop Animated Copper Hairline Arrow */}
                        <div
                          aria-hidden="true"
                          className="hidden sm:flex items-center px-1 shrink-0"
                        >
                          <div className="relative h-px w-5 overflow-hidden bg-[#C89B6E]/35">
                            <span className="animate-arch-flow absolute inset-y-0 left-0 w-2.5 bg-[#F4F1EA]" />
                          </div>
                          <ArrowRight className=" -ml-1 h-3 w-3 text-[#C89B6E]" />
                        </div>

                        {/* Mobile Vertical Copper Connector */}
                        <div
                          aria-hidden="true"
                          className="flex sm:hidden flex-col items-center py-0.5"
                        >
                          <div className="h-2.5 w-px bg-[#C89B6E]/45" />
                          <ArrowDown className="-mt-1 h-3 w-3 text-[#C89B6E]" />
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Case Study Hero Banner */}
            <div className="relative h-56 w-full shrink-0 border-b border-white/10 sm:h-68">
              <ProjectVisualPreview project={selectedProject} active large />
              <div className="pointer-events-none absolute inset-x-6 bottom-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-zinc-300">
                    YEAR // {selectedProject.year}
                  </div>
                  <h3 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                    {selectedProject.title}
                  </h3>
                </div>
              </div>
            </div>

            {/* Case Study Details */}
            <div className="space-y-8 p-6 sm:p-8">
              <div className="space-y-3">
                <p
                  className="font-mono text-xs font-semibold tracking-[0.14em]"
                  style={{ color: selectedProject.accentColor }}
                >
                  {selectedProject.tagline}
                </p>
                <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {selectedProject.description}
                </p>
              </div>

              {/* Telemetry Metrics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {selectedProject.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                      {metric.label}
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold tracking-[0.1em] text-white">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* System Architecture Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-zinc-400">
                  <Cpu
                    className="h-3.5 w-3.5"
                    style={{ color: selectedProject.accentColor }}
                  />
                  <span>SYSTEM ARCHITECTURE</span>
                </div>
                <ul className="space-y-2.5">
                  {selectedProject.architecture.map((point, idx) => (
                    <li
                      key={point}
                      ref={(el) => {
                        archBulletRefs.current[idx] = el;
                      }}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm leading-relaxed text-zinc-300 transition-colors ${
                        activeArchStep === idx
                          ? "border-[#C89B6E]/70 bg-[#181410]"
                          : "border-white/8 bg-white/[0.02]"
                      }`}
                    >
                      <span
                        className="mt-0.5 font-mono text-[10px] font-bold tracking-[0.14em]"
                        style={{ color: selectedProject.accentColor }}
                      >
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack Matrix */}
              <div className="space-y-3">
                <div className="font-mono text-[11px] tracking-[0.2em] text-zinc-400">
                  STACK MATRIX
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C]"
                  >
                    <FolderGit2 className="h-4 w-4" />
                    <span>SOURCE REPOSITORY</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}

                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: selectedProject.accentColor }}
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>LIVE DEPLOYMENT</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
