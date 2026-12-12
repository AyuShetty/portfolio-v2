"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Cpu,
  ExternalLink,
  FolderGit2,
  Layers,
  X,
} from "lucide-react";
import {
  PROJECTS,
  type ProjectArtifact,
  type ProjectCategoryGroup,
  type ProjectPattern,
} from "@/data/projects";
import { audioEngine } from "@/lib/audio";

const FILTERS: Array<"ALL" | ProjectCategoryGroup> = [
  "ALL",
  "AI / AGENTS",
  "FULL-STACK",
  "WEB3 / SYSTEMS",
];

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

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      t += active ? 0.026 : 0.014;

      // Dark obsidian base with subtle radial glow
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
      bgGrad.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, ${active ? 0.18 : 0.11})`);
      bgGrad.addColorStop(0.55, `rgba(${r2}, ${g2}, ${b2}, 0.05)`);
      bgGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (pattern === "telemetry-grid") {
        // Warped perspective telemetry wave grid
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
        // Moving scanner beam
        const scanX = ((t * 55) % (w + 80)) - 40;
        const scanGrad = ctx.createLinearGradient(scanX - 30, 0, scanX + 30, 0);
        scanGrad.addColorStop(0, "transparent");
        scanGrad.addColorStop(0.5, `rgba(${r1}, ${g1}, ${b1}, 0.45)`);
        scanGrad.addColorStop(1, "transparent");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 30, 0, 60, h);
      } else if (pattern === "agent-mesh") {
        // Connected multi-agent node constellation
        const count = large ? 14 : 10;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + t * 0.25;
          const radX = w * (0.22 + (i % 3) * 0.09) + Math.sin(t + i) * 10;
          const radY = h * (0.2 + ((i + 1) % 3) * 0.1) + Math.cos(t * 1.2 + i) * 8;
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
        // Concentric Ethereum EIP ring arcs + orbital nodes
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
        // Central diamond core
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
        // Harmonic pulse waveforms (study cadence & retention curve)
        for (let line = 0; line < 6; line++) {
          ctx.beginPath();
          const amp = 14 + line * 5;
          for (let x = 0; x <= w; x += 6) {
            const nx = x / w;
            const y =
              h * 0.5 +
              Math.sin(nx * 7 + t * 1.5 + line * 0.65) * amp * Math.sin(nx * Math.PI);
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
        // Motorsport isometric velocity ribbons & wireframe chevrons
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
        // Topographic contour lines for civic mapping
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
        // Layered document slabs + ray-cast citation beams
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
        // Horizontal citation ray
        const rayY = h * (0.5 + Math.sin(t * 1.3) * 0.18);
        ctx.beginPath();
        ctx.moveTo(0, rayY);
        ctx.lineTo(w, rayY);
        ctx.strokeStyle = `rgba(${r2}, ${g2}, ${b2}, 0.72)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // x402-pulse: Payment channel shockwave rings + USDC vector streams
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
      <canvas ref={canvasRef} className="h-full w-full block" />
      {/* Precision SVG Telemetry Reticle Overlay */}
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
        <line
          x1="100%"
          y1="100%"
          x2="100%"
          y2="100%"
          stroke={secondaryColor}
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
      <ProceduralShaderPreview
        pattern={project.pattern}
        accentColor={project.accentColor}
        secondaryColor={project.secondaryColor}
        active={active}
        large={large}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0C0C0F]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={project.image}
        alt={`${project.title} :: ${project.category}`}
        loading={large ? "eager" : "lazy"}
        draggable={false}
        onError={() => setFailedSrc(project.image ?? null)}
        style={{ objectPosition: project.imagePosition ?? "center" }}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out select-none ${
          large ? "brightness-[0.86] contrast-[1.06]" : "brightness-[0.84] contrast-[1.06] group-hover:scale-105 group-hover:brightness-95"
        }`}
      />

      {/* Luxury Obsidian + Copper Studio Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: large
            ? `linear-gradient(180deg, rgba(9, 9, 11, 0.55) 0%, rgba(9, 9, 11, 0.18) 42%, rgba(9, 9, 11, 0.94) 100%)`
            : `linear-gradient(180deg, rgba(9, 9, 11, 0.62) 0%, rgba(9, 9, 11, 0.16) 45%, rgba(9, 9, 11, 0.92) 100%)`,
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

interface ProjectCardProps {
  project: ProjectArtifact;
  onSelect: (project: ProjectArtifact) => void;
}

function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const rotY = nx * 6.5;
    const rotX = -ny * 6.5;
    el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(
      2
    )}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.012, 1.012, 1.012)`;
  };

  const handleMouseEnter = () => {
    setHovered(true);
    audioEngine.playHoverTick();
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      data-cursor="OPEN"
      onClick={() => {
        audioEngine.playClickHarmonic();
        onSelect(project);
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111114]/90 text-left transition-[transform,border-color,box-shadow] duration-200 ease-out cursor-pointer"
      style={{
        borderColor: hovered ? "rgba(214, 180, 140, 0.45)" : "rgba(255,255,255,0.08)",
        boxShadow: hovered
          ? "0 24px 56px rgba(0, 0, 0, 0.68), 0 0 32px rgba(200, 155, 110, 0.12)"
          : "0 10px 30px rgba(0,0,0,0.35)",
        willChange: hovered ? "transform" : "auto",
      }}
    >
      {/* Subtle Champagne Architectural Edge Highlight on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: "inset 0 1px 0 rgba(244, 241, 234, 0.16)",
        }}
      />

      {/* Project Visual Preview (Real Image with Procedural Fallback) */}
      <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08] sm:h-60">
        <ProjectVisualPreview project={project} active={hovered} />

        {/* Floating Index + Category Badge */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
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

        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-zinc-300">
          <span className="rounded bg-[#09090B]/90 px-2 py-0.5">
            {project.category}
          </span>
          <span className="flex items-center gap-1 rounded bg-[#09090B]/75 px-2 py-0.5 text-[#D6B48C] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            CASE STUDY <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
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
  );
}

export function ProjectVault() {
  const [filter, setFilter] = useState<"ALL" | ProjectCategoryGroup>("ALL");
  const [selectedProject, setSelectedProject] =
    useState<ProjectArtifact | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  const filteredProjects = useMemo(() => {
    if (filter === "ALL") return PROJECTS;
    return PROJECTS.filter((p) => p.categoryGroup === filter);
  }, [filter]);

  // Smooth scroll-velocity skew applied directly via DOM transform; idles when settled
  useEffect(() => {
    let lastY = window.scrollY;
    let currentSkew = 0;
    let targetSkew = 0;
    let rafId = 0;

    const tick = () => {
      targetSkew *= 0.8;
      currentSkew += (targetSkew - currentSkew) * 0.22;

      const settled =
        Math.abs(targetSkew) < 0.004 && Math.abs(currentSkew) < 0.006;

      if (settled) {
        currentSkew = 0;
        targetSkew = 0;
        if (gridRef.current) {
          gridRef.current.style.transform = "skewY(0deg)";
          gridRef.current.style.willChange = "auto";
        }
        rafId = 0;
        return;
      }

      if (gridRef.current) {
        gridRef.current.style.willChange = "transform";
        gridRef.current.style.transform = `skewY(${currentSkew.toFixed(3)}deg)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = nextY - lastY;
      lastY = nextY;
      targetSkew = Math.max(-3.2, Math.min(3.2, delta * 0.055));
      if (!rafId && Math.abs(targetSkew) > 0.004) {
        if (gridRef.current) {
          gridRef.current.style.willChange = "transform";
        }
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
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

  return (
    <section
      id="act-03"
      className="relative border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-25" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Header + Category Filters */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <Layers className="h-3.5 w-3.5" />
              <span>ACT 03 // VELOCITY-WARPED PROJECT VAULT</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              SHIPPED{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Artifacts
              </span>
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              8 PRODUCTION SYSTEMS ACROSS BROWSER AUTOMATION, MULTI-AGENT AI,
              ETHEREUM ANALYTICS, AND FULL-STACK PLATFORMS. CLICK ANY CARD FOR
              FULL ARCHITECTURE TELEMETRY.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114]/95 p-1.5 self-start lg:self-auto"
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

        {/* Velocity-Skewed Project Grid */}
        <div
          ref={gridRef}
          className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2"
        >
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={setSelectedProject}
            />
          ))}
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
