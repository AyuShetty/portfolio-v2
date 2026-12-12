"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  ExternalLink,
  FolderGit2,
  Orbit,
  X,
} from "lucide-react";
import {
  PROJECTS,
  type ProjectArtifact,
  type ProjectCategoryGroup,
  type ProjectPattern,
} from "@/data/projects";
import { audioEngine } from "@/lib/audio";

type LensMode = "ATTRACT" | "REPEL";

const FILTERS: Array<"ALL" | ProjectCategoryGroup> = [
  "ALL",
  "AI / AGENTS",
  "FULL-STACK",
  "WEB3 / SYSTEMS",
];

const GRID_COLS = 25; // 26 vertices horizontally
const GRID_ROWS = 15; // 16 vertices vertically

interface CardLayoutMetric {
  cx: number;
  cy: number;
  width: number;
  height: number;
}

interface CardPhysicsState {
  tx: number;
  ty: number;
  rx: number;
  ry: number;
  scale: number;
  imgX: number;
  imgY: number;
  pull: number;
}

interface CardDomRefs {
  slot: HTMLDivElement | null;
  card: HTMLButtonElement | null;
  innerImg: HTMLDivElement | null;
  copperRim: HTMLDivElement | null;
  titaniumRim: HTMLDivElement | null;
}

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
        const scanX = ((t * 55) % (w + 80)) - 40;
        const scanGrad = ctx.createLinearGradient(
          scanX - 30,
          0,
          scanX + 30,
          0
        );
        scanGrad.addColorStop(0, "transparent");
        scanGrad.addColorStop(0.5, `rgba(${r1}, ${g1}, ${b1}, 0.45)`);
        scanGrad.addColorStop(1, "transparent");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 30, 0, 60, h);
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
            const dx = pts[i].x - pts[j].x;
            const dy = pts[i].y - pts[j].y;
            const d = Math.hypot(dx, dy);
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
        pts.forEach((p, idx) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, idx % 3 === 0 ? 4.2 : 2.6, 0, Math.PI * 2);
          ctx.fillStyle =
            idx % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.95)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.9)`;
          ctx.fill();
        });
      } else if (pattern === "protocol-nodes") {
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
        const s = 18 + Math.sin(t * 2) * 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy - s * 1.4);
        ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx, cy + s * 1.4);
        ctx.lineTo(cx - s, cy);
        ctx.closePath();
        ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.9)`;
        ctx.fillStyle = `rgba(${r1}, ${g1}, ${b1}, 0.16)`;
        ctx.fill();
        ctx.stroke();
      } else if (pattern === "neural-cards") {
        for (let line = 0; line < 6; line++) {
          ctx.beginPath();
          const amp = 14 + line * 5;
          for (let x = 0; x <= w; x += 6) {
            const nx = x / w;
            const y =
              h * 0.5 +
              Math.sin(nx * 7 + t * 1.5 + line * 0.65) *
                amp *
                Math.sin(nx * Math.PI);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            line % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, ${0.5 - line * 0.05})`
              : `rgba(${r2}, ${g2}, ${b2}, ${0.42 - line * 0.04})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } else if (pattern === "chassis-wire") {
        const ribbons = 7;
        for (let i = 0; i < ribbons; i++) {
          const offset = ((t * 90 + i * 55) % (w + 160)) - 80;
          ctx.beginPath();
          ctx.moveTo(offset - 60, h);
          ctx.lineTo(offset + 20, h * 0.5);
          ctx.lineTo(offset - 30, 0);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.45)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.25)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else if (pattern === "civic-topo") {
        const rings = 7;
        for (let i = 1; i <= rings; i++) {
          ctx.beginPath();
          const baseR = i * (Math.min(w, h) * 0.085);
          for (let a = 0; a <= Math.PI * 2 + 0.15; a += 0.15) {
            const distort =
              Math.sin(a * 3 + t + i) * 7 + Math.cos(a * 2 - t * 0.8) * 5;
            const r = baseR + distort;
            const x = w * 0.5 + Math.cos(a) * r * 1.45;
            const y = h * 0.5 + Math.sin(a) * r;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(${r1}, ${g1}, ${b1}, 0.38)`
              : `rgba(${r2}, ${g2}, ${b2}, 0.24)`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      } else if (pattern === "citation-prism") {
        const slabs = 5;
        for (let i = 0; i < slabs; i++) {
          const px = w * 0.18 + i * (w * 0.14);
          const py = h * 0.28 + Math.sin(t + i * 0.9) * 10;
          const sw = w * 0.14;
          const sh = h * 0.44;
          ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, ${0.28 + i * 0.1})`;
          ctx.fillStyle = `rgba(${r1}, ${g1}, ${b1}, 0.05)`;
          ctx.lineWidth = 1.2;
          ctx.fillRect(px, py, sw, sh);
          ctx.strokeRect(px, py, sw, sh);
        }
        const rayY = h * (0.5 + Math.sin(t * 1.3) * 0.18);
        ctx.beginPath();
        ctx.moveTo(0, rayY);
        ctx.lineTo(w, rayY);
        ctx.strokeStyle = `rgba(${r2}, ${g2}, ${b2}, 0.72)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let k = 0; k < 4; k++) {
          const phase = (t * 0.45 + k * 0.25) % 1;
          const rad = phase * Math.max(w, h) * 0.55;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, ${(1 - phase) * 0.65})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r2}, ${g2}, ${b2}, 0.95)`;
        ctx.fill();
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
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        preserveAspectRatio="none"
      >
        <line
          x1="16"
          y1="16"
          x2="32"
          y2="16"
          stroke={accentColor}
          strokeWidth="1"
        />
        <line
          x1="16"
          y1="16"
          x2="16"
          y2="32"
          stroke={accentColor}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

interface ProjectVisualPreviewProps {
  project: ProjectArtifact;
  active?: boolean;
  large?: boolean;
  parallaxRef?: (el: HTMLDivElement | null) => void;
}

function ProjectVisualPreview({
  project,
  active = false,
  large = false,
  parallaxRef,
}: ProjectVisualPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgFailed = Boolean(project.image && failedSrc === project.image);

  if (!project.image || imgFailed) {
    return (
      <div
        ref={parallaxRef}
        className="h-full w-full will-change-transform"
        style={
          large
            ? undefined
            : { transform: "translate3d(0px, 0px, 0) scale(1.08)" }
        }
      >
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
      <div
        ref={parallaxRef}
        className="h-full w-full will-change-transform"
        style={
          large
            ? undefined
            : { transform: "translate3d(0px, 0px, 0) scale(1.08)" }
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.image}
          alt={`${project.title} :: ${project.category}`}
          loading={large ? "eager" : "lazy"}
          draggable={false}
          onError={() => setFailedSrc(project.image ?? null)}
          style={{ objectPosition: project.imagePosition ?? "center" }}
          className={`h-full w-full object-cover select-none ${
            large
              ? "brightness-[0.86] contrast-[1.06]"
              : "brightness-[0.84] contrast-[1.06] transition-[filter] duration-500 group-hover:brightness-95"
          }`}
        />
      </div>

      {/* Luxury Obsidian + Copper Studio Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: large
            ? "linear-gradient(180deg, rgba(9, 9, 11, 0.55) 0%, rgba(9, 9, 11, 0.18) 42%, rgba(9, 9, 11, 0.94) 100%)"
            : "linear-gradient(180deg, rgba(9, 9, 11, 0.62) 0%, rgba(9, 9, 11, 0.16) 45%, rgba(9, 9, 11, 0.92) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: active ? 0.42 : 0.2,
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

interface MonolithCardProps {
  project: ProjectArtifact;
  indexInGrid: number;
  onRegisterRefs: (id: string, refs: CardDomRefs | null) => void;
  onSelect: (project: ProjectArtifact) => void;
}

function GravitationalMonolithCard({
  project,
  indexInGrid,
  onRegisterRefs,
  onSelect,
}: MonolithCardProps) {
  const [hovered, setHovered] = useState(false);
  const slotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const innerImgRef = useRef<HTMLDivElement | null>(null);
  const copperRimRef = useRef<HTMLDivElement>(null);
  const titaniumRimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onRegisterRefs(project.id, {
      slot: slotRef.current,
      card: cardRef.current,
      innerImg: innerImgRef.current,
      copperRim: copperRimRef.current,
      titaniumRim: titaniumRimRef.current,
    });
    return () => {
      onRegisterRefs(project.id, null);
    };
  }, [project.id, onRegisterRefs]);

  // Asymmetric editorial vertical stagger on desktop columns
  const asymmetricOffset =
    indexInGrid % 2 === 1 ? "md:mt-16" : indexInGrid === 0 ? "md:mt-0" : "md:mt-2";

  return (
    <div
      ref={slotRef}
      className={`relative ${asymmetricOffset}`}
    >
      <button
        ref={cardRef}
        type="button"
        data-cursor="OPEN"
        data-monolith-card={project.id}
        onClick={() => {
          audioEngine.playClickHarmonic();
          onSelect(project);
        }}
        onMouseEnter={() => {
          setHovered(true);
          audioEngine.playHoverTick();
        }}
        onMouseLeave={() => {
          setHovered(false);
        }}
        className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111114]/95 text-left transition-colors duration-300 cursor-pointer will-change-transform"
        style={{
          borderColor: hovered
            ? "rgba(214, 180, 140, 0.42)"
            : "rgba(255, 255, 255, 0.08)",
          boxShadow: hovered
            ? "0 28px 64px rgba(0, 0, 0, 0.72), 0 0 36px rgba(200, 155, 110, 0.14)"
            : "0 14px 38px rgba(0, 0, 0, 0.44)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Prismatic Copper (#C89B6E) + Titanium (#E4E4E7) Edge Refraction Rims */}
        <div
          ref={copperRimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-3xl border border-[#C89B6E]/70 opacity-0 will-change-transform"
        />
        <div
          ref={titaniumRimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-3xl border border-[#E4E4E7]/55 opacity-0 will-change-transform"
        />

        {/* Subtle Champagne Architectural Top Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            boxShadow: "inset 0 1px 0 rgba(244, 241, 234, 0.18)",
          }}
        />

        {/* Project Visual Viewport with Optical Glass Counter-Parallax */}
        <div className="relative h-56 w-full overflow-hidden border-b border-white/[0.08] sm:h-64">
          <ProjectVisualPreview
            project={project}
            active={hovered}
            parallaxRef={(el) => {
              innerImgRef.current = el;
            }}
          />

          {/* Floating Index + Year Pill */}
          <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/10 bg-[#09090B]/92 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#F4F1EA]">
              ARTIFACT // {project.index}
            </span>
            <span
              className="rounded-full border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em]"
              style={{
                borderColor: `${project.accentColor}45`,
                backgroundColor: "rgba(9, 9, 11, 0.92)",
                color: project.accentColor,
              }}
            >
              {project.year}
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-zinc-300">
            <span className="rounded bg-[#09090B]/90 px-2 py-0.5">
              {project.category}
            </span>
            <span className="flex items-center gap-1 rounded bg-[#09090B]/85 px-2 py-0.5 text-[#D6B48C] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              CASE STUDY <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <div>
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D6B48C]">
              {project.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {project.tagline}
            </p>
          </div>

          {/* Metrics + Stack Footer */}
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-3 gap-2 border-y border-white/8 py-3">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <div className="font-mono text-[9px] tracking-[0.16em] text-zinc-500">
                    {m.label}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-bold tracking-[0.08em] text-zinc-200">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
              {project.stack.length > 4 && (
                <span className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-zinc-500">
                  +{project.stack.length - 4}
                </span>
              )}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export function ProjectVault() {
  const [filter, setFilter] = useState<"ALL" | ProjectCategoryGroup>("ALL");
  const [lensMode, setLensMode] = useState<LensMode>("ATTRACT");
  const [selectedProject, setSelectedProject] =
    useState<ProjectArtifact | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement>(null);
  const coordsReadoutRef = useRef<HTMLSpanElement>(null);

  const cardDomRefs = useRef<Record<string, CardDomRefs>>({});
  const cardLayoutCache = useRef<Record<string, CardLayoutMetric>>({});
  const cardPhysicsCache = useRef<Record<string, CardPhysicsState>>({});

  const registerCardRefs = useCallback(
    (id: string, refs: CardDomRefs | null) => {
      if (refs) {
        cardDomRefs.current[id] = refs;
      } else {
        delete cardDomRefs.current[id];
      }
    },
    []
  );

  const lensModeRef = useRef<LensMode>("ATTRACT");
  useEffect(() => {
    lensModeRef.current = lensMode;
  }, [lensMode]);

  const filteredProjects = useMemo(() => {
    if (filter === "ALL") return PROJECTS;
    return PROJECTS.filter((p) => p.categoryGroup === filter);
  }, [filter]);

  const filteredProjectsRef = useRef<ProjectArtifact[]>(filteredProjects);
  useEffect(() => {
    filteredProjectsRef.current = filteredProjects;
  }, [filteredProjects]);

  // Cached stage geometry (updated outside RAF via ResizeObserver + scroll)
  const stageGeoRef = useRef({
    width: 0,
    height: 0,
    clientLeft: 0,
    clientTop: 0,
  });

  // Live gravitational singularity state (zero React state updates)
  const wellStateRef = useRef({
    pointerInside: false,
    targetX: 480,
    targetY: 360,
    x: 480,
    y: 360,
    vx: 0,
    vy: 0,
    speed: 0,
    orbitTime: 0,
    initialized: false,
  });

  const measureStageAndCards = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    stageGeoRef.current.width = stageRect.width;
    stageGeoRef.current.height = stageRect.height;
    stageGeoRef.current.clientLeft = stageRect.left;
    stageGeoRef.current.clientTop = stageRect.top;

    if (!wellStateRef.current.initialized && stageRect.width > 0) {
      wellStateRef.current.x = stageRect.width * 0.5;
      wellStateRef.current.y = stageRect.height * 0.45;
      wellStateRef.current.targetX = wellStateRef.current.x;
      wellStateRef.current.targetY = wellStateRef.current.y;
      wellStateRef.current.initialized = true;
    }

    const projects = filteredProjectsRef.current;
    for (let i = 0; i < projects.length; i++) {
      const id = projects[i].id;
      const slot = cardDomRefs.current[id]?.slot;
      if (!slot) continue;
      const r = slot.getBoundingClientRect();
      cardLayoutCache.current[id] = {
        cx: r.left - stageRect.left + r.width * 0.5,
        cy: r.top - stageRect.top + r.height * 0.5,
        width: r.width,
        height: r.height,
      };
    }
  }, []);

  // Re-measure when filter changes
  useEffect(() => {
    const id = window.requestAnimationFrame(measureStageAndCards);
    return () => window.cancelAnimationFrame(id);
  }, [filteredProjects, measureStageAndCards]);

  // Unified Gravitational Lens RAF Loop (Space-Time Canvas + Monolith Physics)
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = meshCanvasRef.current;
    if (!section || !stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-allocate deformed vertex grid buffers (26 x 16 = 416 vertices)
    const numCols = GRID_COLS + 1;
    const numRows = GRID_ROWS + 1;
    const gridX = new Float32Array(numCols * numRows);
    const gridY = new Float32Array(numCols * numRows);

    let isVisible = false;
    let rafId = 0;
    let lastTimestamp = performance.now();
    let canvasPixelW = 0;
    let canvasPixelH = 0;

    const updateStagePositionOnScroll = () => {
      const stageRect = stage.getBoundingClientRect();
      stageGeoRef.current.clientLeft = stageRect.left;
      stageGeoRef.current.clientTop = stageRect.top;
    };

    const resizeObserver = new ResizeObserver(() => {
      measureStageAndCards();
    });
    resizeObserver.observe(stage);
    resizeObserver.observe(section);

    window.addEventListener("resize", measureStageAndCards, { passive: true });
    window.addEventListener("scroll", updateStagePositionOnScroll, {
      passive: true,
    });

    measureStageAndCards();

    const stepAndRender = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(stepAndRender);

      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const geo = stageGeoRef.current;
      const w = geo.width;
      const h = geo.height;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetCanvasW = Math.floor(w * dpr);
      const targetCanvasH = Math.floor(h * dpr);
      if (canvasPixelW !== targetCanvasW || canvasPixelH !== targetCanvasH) {
        canvasPixelW = targetCanvasW;
        canvasPixelH = targetCanvasH;
        canvas.width = targetCanvasW;
        canvas.height = targetCanvasH;
      }

      const well = wellStateRef.current;
      const isAttract = lensModeRef.current === "ATTRACT";
      const polarity = isAttract ? 1 : -1;

      // Autonomous gentle orbit when pointer is idle/outside stage
      if (!well.pointerInside) {
        well.orbitTime += dt;
        well.targetX =
          w * (0.5 + Math.cos(well.orbitTime * 0.42) * 0.27);
        well.targetY =
          h * (0.48 + Math.sin(well.orbitTime * 0.56) * 0.23);
      }

      // Lerp-smooth singularity + velocity tracking
      const prevX = well.x;
      const prevY = well.y;
      const lerpAlpha = well.pointerInside ? 0.16 : 0.06;
      well.x += (well.targetX - well.x) * lerpAlpha;
      well.y += (well.targetY - well.y) * lerpAlpha;
      well.vx = well.x - prevX;
      well.vy = well.y - prevY;
      const instantSpeed = Math.hypot(well.vx, well.vy);
      well.speed += (instantSpeed - well.speed) * 0.18;

      // Update live singularity coordinates HUD directly via DOM ref (0 React renders)
      if (coordsReadoutRef.current) {
        const cxStr = Math.round(well.x).toString().padStart(4, "0");
        const cyStr = Math.round(well.y).toString().padStart(4, "0");
        const dvStr = Math.min(well.speed * 0.14, 9.99).toFixed(2);
        const modeTag = well.pointerInside ? "LOCK" : "ORBIT";
        coordsReadoutRef.current.textContent = `${modeTag} X:${cxStr} Y:${cyStr} // ΔV:${dvStr}`;
      }

      // --- 1. RENDER SPACE-TIME COORDINATE MESH (<canvas>) ---
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle gravitational singularity radial field glow
      const glowRadius = Math.min(Math.max(w, h) * 0.36, 460);
      const wellGlow = ctx.createRadialGradient(
        well.x,
        well.y,
        4,
        well.x,
        well.y,
        glowRadius
      );
      wellGlow.addColorStop(
        0,
        isAttract ? "rgba(200, 155, 110, 0.12)" : "rgba(228, 228, 231, 0.10)"
      );
      wellGlow.addColorStop(
        0.42,
        isAttract ? "rgba(200, 155, 110, 0.04)" : "rgba(200, 155, 110, 0.03)"
      );
      wellGlow.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = wellGlow;
      ctx.fillRect(0, 0, w, h);

      // Inverse-distance gravitational lensing physics on 26 x 16 space-time vertices
      const padX = w * 0.04;
      const padY = h * 0.03;
      const spanW = w + padX * 2;
      const spanH = h + padY * 2;

      const velocityBoost = 1 + Math.min(well.speed * 0.014, 0.42);
      const mass = (isAttract ? 8400 : 7600) * velocityBoost;
      const softening = 14000;

      for (let r = 0; r < numRows; r++) {
        const baseY = -padY + (r / GRID_ROWS) * spanH;
        const rowOffset = r * numCols;
        for (let c = 0; c < numCols; c++) {
          const baseX = -padX + (c / GRID_COLS) * spanW;
          const dx = well.x - baseX;
          const dy = well.y - baseY;
          const distSq = dx * dx + dy * dy;
          const force = mass / (distSq + softening);
          gridX[rowOffset + c] = baseX + dx * force * polarity;
          gridY[rowOffset + c] = baseY + dy * force * polarity;
        }
      }

      // Draw curved horizontal space-time coordinate lines
      ctx.lineWidth = 1;
      for (let r = 0; r < numRows; r++) {
        const rowOffset = r * numCols;
        const isMajor = r % 3 === 0;
        ctx.beginPath();
        ctx.moveTo(gridX[rowOffset], gridY[rowOffset]);
        for (let c = 1; c < numCols - 1; c++) {
          const x1 = gridX[rowOffset + c];
          const y1 = gridY[rowOffset + c];
          const x2 = gridX[rowOffset + c + 1];
          const y2 = gridY[rowOffset + c + 1];
          ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
        }
        ctx.lineTo(
          gridX[rowOffset + numCols - 1],
          gridY[rowOffset + numCols - 1]
        );
        ctx.strokeStyle = isMajor
          ? "rgba(214, 180, 140, 0.14)"
          : "rgba(228, 228, 231, 0.065)";
        ctx.stroke();
      }

      // Draw curved vertical space-time coordinate lines
      for (let c = 0; c < numCols; c++) {
        const isMajor = c % 4 === 0;
        ctx.beginPath();
        ctx.moveTo(gridX[c], gridY[c]);
        for (let r = 1; r < numRows - 1; r++) {
          const idx1 = r * numCols + c;
          const idx2 = (r + 1) * numCols + c;
          const x1 = gridX[idx1];
          const y1 = gridY[idx1];
          const x2 = gridX[idx2];
          const y2 = gridY[idx2];
          ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
        }
        const lastIdx = (numRows - 1) * numCols + c;
        ctx.lineTo(gridX[lastIdx], gridY[lastIdx]);
        ctx.strokeStyle = isMajor
          ? "rgba(214, 180, 140, 0.14)"
          : "rgba(228, 228, 231, 0.065)";
        ctx.stroke();
      }

      // Highlight warped vertex nodes inside event-horizon proximity
      const nodeRadiusSq = 280 * 280;
      for (let i = 0; i < gridX.length; i++) {
        const vx = gridX[i];
        const vy = gridY[i];
        const dSq = (vx - well.x) ** 2 + (vy - well.y) ** 2;
        if (dSq < nodeRadiusSq) {
          const alpha = (1 - dSq / nodeRadiusSq) * 0.45;
          ctx.fillStyle = isAttract
            ? `rgba(200, 155, 110, ${alpha.toFixed(3)})`
            : `rgba(228, 228, 231, ${alpha.toFixed(3)})`;
          ctx.fillRect(vx - 1, vy - 1, 2, 2);
        }
      }

      // Concentric Copper / Titanium Event-Horizon Refraction Rings + Crosshair Ticks
      const pulse = Math.sin(now * 0.0024) * 3 + Math.min(well.speed * 0.6, 10);
      const rOuter = 136 + pulse;
      const rMid = 84 + pulse * 0.6;
      const rInner = 34 + pulse * 0.3;

      ctx.beginPath();
      ctx.arc(well.x, well.y, rOuter, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(228, 228, 231, 0.12)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(well.x, well.y, rMid, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(200, 155, 110, 0.24)";
      ctx.lineWidth = 1.15;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(well.x, well.y, rInner, 0, Math.PI * 2);
      ctx.strokeStyle = isAttract
        ? "rgba(200, 155, 110, 0.24)"
        : "rgba(228, 228, 231, 0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Event-horizon cardinal crosshair ticks
      const tickIn = rInner + 6;
      const tickOut = rMid + 12;
      ctx.beginPath();
      ctx.moveTo(well.x - tickOut, well.y);
      ctx.lineTo(well.x - tickIn, well.y);
      ctx.moveTo(well.x + tickIn, well.y);
      ctx.lineTo(well.x + tickOut, well.y);
      ctx.moveTo(well.x, well.y - tickOut);
      ctx.lineTo(well.x, well.y - tickIn);
      ctx.moveTo(well.x, well.y + tickIn);
      ctx.lineTo(well.x, well.y + tickOut);
      ctx.strokeStyle = "rgba(200, 155, 110, 0.24)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Core singularity reticle dot
      ctx.beginPath();
      ctx.arc(well.x, well.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = isAttract
        ? "rgba(200, 155, 110, 0.65)"
        : "rgba(228, 228, 231, 0.65)";
      ctx.fill();

      ctx.restore();

      // --- 2. GRAVITATIONAL MONOLITH CARD TRANSFORMS (DIRECT DOM REFS) ---
      const projects = filteredProjectsRef.current;
      for (let i = 0; i < projects.length; i++) {
        const id = projects[i].id;
        const refs = cardDomRefs.current[id];
        const metric = cardLayoutCache.current[id];
        if (!refs?.card || !metric) continue;

        let state = cardPhysicsCache.current[id];
        if (!state) {
          state = {
            tx: 0,
            ty: 0,
            rx: 0,
            ry: 0,
            scale: 1,
            imgX: 0,
            imgY: 0,
            pull: 0,
          };
          cardPhysicsCache.current[id] = state;
        }

        const dx = well.x - metric.cx;
        const dy = well.y - metric.cy;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);

        // Smooth gravitational proximity curve (decays gracefully outside 640px)
        const falloff = Math.max(0, 1 - dist / 680);
        const lensPull =
          falloff * falloff * (1 / (1 + distSq / 85000)) * 1.45;
        const clampedPull = Math.min(lensPull, 1);

        const ux = dist > 1 ? dx / dist : 0;
        const uy = dist > 1 ? dy / dist : 0;

        // Attract pulls & leans toward singularity; Repel deflects away
        const targetTx = ux * clampedPull * 16 * polarity;
        const targetTy = uy * clampedPull * 14 * polarity;

        const tiltNormX = Math.max(-1, Math.min(1, dx / 360));
        const tiltNormY = Math.max(-1, Math.min(1, dy / 360));
        const targetRy = tiltNormX * (3.5 + clampedPull * 5.5) * polarity;
        const targetRx = -tiltNormY * (3.5 + clampedPull * 5.5) * polarity;

        const targetScale = isAttract
          ? 1 + clampedPull * 0.032
          : 1 - clampedPull * 0.022;

        // Inner visual counter-parallax for optical glass lens refraction
        const targetImgX = -ux * clampedPull * 15 * polarity;
        const targetImgY = -uy * clampedPull * 13 * polarity;

        const damping = 0.14;
        state.tx += (targetTx - state.tx) * damping;
        state.ty += (targetTy - state.ty) * damping;
        state.rx += (targetRx - state.rx) * damping;
        state.ry += (targetRy - state.ry) * damping;
        state.scale += (targetScale - state.scale) * damping;
        state.imgX += (targetImgX - state.imgX) * damping;
        state.imgY += (targetImgY - state.imgY) * damping;
        state.pull += (clampedPull - state.pull) * damping;

        refs.card.style.transform = `perspective(1200px) translate3d(${state.tx.toFixed(
          2
        )}px, ${state.ty.toFixed(2)}px, 0) rotateX(${state.rx.toFixed(
          2
        )}deg) rotateY(${state.ry.toFixed(2)}deg) scale3d(${state.scale.toFixed(
          4
        )}, ${state.scale.toFixed(4)}, 1)`;

        if (refs.innerImg) {
          refs.innerImg.style.transform = `translate3d(${state.imgX.toFixed(
            2
          )}px, ${state.imgY.toFixed(2)}px, 0) scale(1.08)`;
        }

        // Dual-rim Copper & Titanium prismatic edge separation proportional to pull
        const rimAlpha = Math.min(state.pull * 0.85, 0.72);
        const rimShift = state.pull * 3.2 * polarity;
        if (refs.copperRim) {
          refs.copperRim.style.opacity = rimAlpha.toFixed(3);
          refs.copperRim.style.transform = `translate3d(${(
            ux * rimShift
          ).toFixed(2)}px, ${(uy * rimShift).toFixed(2)}px, 0)`;
        }
        if (refs.titaniumRim) {
          refs.titaniumRim.style.opacity = (rimAlpha * 0.8).toFixed(3);
          refs.titaniumRim.style.transform = `translate3d(${(
            -ux * rimShift
          ).toFixed(2)}px, ${(-uy * rimShift).toFixed(2)}px, 0)`;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? false;
        isVisible = nextVisible;
        if (nextVisible && !rafId) {
          measureStageAndCards();
          lastTimestamp = performance.now();
          rafId = window.requestAnimationFrame(stepAndRender);
        } else if (!nextVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    observer.observe(section);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", measureStageAndCards);
      window.removeEventListener("scroll", updateStagePositionOnScroll);
    };
  }, [measureStageAndCards]);

  // Pointer listeners on the stage (zero layout reads per event)
  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "touch") return;
      const geo = stageGeoRef.current;
      wellStateRef.current.pointerInside = true;
      wellStateRef.current.targetX = e.clientX - geo.clientLeft;
      wellStateRef.current.targetY = e.clientY - geo.clientTop;
    },
    []
  );

  const handleStagePointerLeave = useCallback(() => {
    wellStateRef.current.pointerInside = false;
  }, []);

  // Esc key handler for Case Study Drawer
  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.playClickHarmonic();
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const handleStepDrawer = useCallback(
    (dir: -1 | 1) => {
      if (!selectedProject) return;
      audioEngine.playClickHarmonic();
      const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
      const nextIdx = (idx + dir + PROJECTS.length) % PROJECTS.length;
      setSelectedProject(PROJECTS[nextIdx]);
    },
    [selectedProject]
  );

  const handleToggleLensMode = () => {
    audioEngine.playModeSwitchSweep();
    setLensMode((prev) => (prev === "ATTRACT" ? "REPEL" : "ATTRACT"));
  };

  return (
    <section
      ref={sectionRef}
      id="act-03"
      className="relative overflow-x-clip border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Header + Gravitational Lens HUD & Category Filters */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-8 xl:flex-row xl:items-end">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <Orbit className="h-3.5 w-3.5" />
              <span>ACT 03 // THE GRAVITATIONAL LENS</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              SHIPPED{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Artifacts
              </span>
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              8 PRODUCTION SYSTEMS SUSPENDED IN A LIVE SPACE-TIME COORDINATE
              FIELD. MOVE YOUR POINTER TO WARP THE METRIC; CLICK ANY MONOLITH
              FOR FULL ARCHITECTURE TELEMETRY.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center xl:justify-end">
            {/* Sleek Luxury HUD Toggle Pill + Live Singularity Readout */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#111114]/95 p-1.5 pr-4">
              <button
                type="button"
                data-cursor="MODE"
                data-lens-toggle="true"
                onMouseEnter={() => audioEngine.playHoverTick()}
                onClick={handleToggleLensMode}
                aria-pressed={lensMode === "REPEL"}
                className="flex items-center gap-2 rounded-full border border-[#C89B6E]/40 bg-[#18181C] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4F1EA] transition-colors hover:border-[#D6B48C] hover:text-[#D6B48C] cursor-pointer"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor:
                      lensMode === "ATTRACT" ? "#C89B6E" : "#E4E4E7",
                  }}
                />
                <span>LENS :: {lensMode}</span>
              </button>

              <span
                ref={coordsReadoutRef}
                data-lens-coords="true"
                className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 tabular-nums"
              >
                ORBIT X:0480 Y:0360 // ΔV:0.00
              </span>
            </div>

            {/* Category Filters */}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114]/95 p-1.5"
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
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setFilter(item);
                    }}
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

        {/* Gravitational Lens Stage: Space-Time Mesh Canvas + Asymmetric Monoliths */}
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/[0.06] bg-[#0A0A0D]/70 px-4 py-10 sm:px-8 sm:py-14 md:px-10 md:py-16"
        >
          {/* Real-Time Space-Time Coordinate Mesh (<canvas>) */}
          <canvas
            ref={meshCanvasRef}
            data-gravitational-canvas="true"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Subtle Corner Stage Calibration Marks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-4 z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] text-zinc-600"
          >
            <span>SPACETIME MESH // 26×16</span>
            <span>POLARITY :: {lensMode}</span>
          </div>

          {/* Asymmetric Luxury Editorial Monolith Layout */}
          <div className="relative z-10 grid grid-cols-1 gap-x-9 gap-y-10 md:grid-cols-2 md:gap-x-12 md:gap-y-12 md:pb-14">
            {filteredProjects.map((project, index) => (
              <GravitationalMonolithCard
                key={project.id}
                project={project}
                indexInGrid={index}
                onRegisterRefs={registerCardRefs}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Full-Bleed Case Study Drawer */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setSelectedProject(null);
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

              <div className="flex items-center gap-2">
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
                  type="button"
                  data-cursor="CLOSE"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setSelectedProject(null);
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
                      className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-sm leading-relaxed text-zinc-300"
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
