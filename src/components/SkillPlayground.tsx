"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Atom, Orbit, RotateCcw, Sparkles, Zap } from "lucide-react";
import { audioEngine } from "@/lib/audio";

interface SkillDef {
  id: string;
  label: string;
  tier: string;
  accent: string;
}

const SKILLS: SkillDef[] = [
  { id: "ts", label: "TypeScript", tier: "LANG", accent: "#E4E4E7" },
  { id: "js", label: "JavaScript", tier: "LANG", accent: "#D6B48C" },
  { id: "python", label: "Python", tier: "LANG", accent: "#A1A1AA" },
  { id: "csharp", label: "C#", tier: "LANG", accent: "#C89B6E" },
  { id: "sql", label: "SQL", tier: "LANG", accent: "#F4F1EA" },
  { id: "nextjs", label: "Next.js", tier: "WEB", accent: "#F4F1EA" },
  { id: "react", label: "React", tier: "UI", accent: "#E4E4E7" },
  { id: "fastapi", label: "FastAPI", tier: "API", accent: "#D6B48C" },
  { id: "nodejs", label: "Node.js", tier: "RUNTIME", accent: "#A1A1AA" },
  { id: "express", label: "Express", tier: "API", accent: "#E4E4E7" },
  { id: "aspnet", label: "ASP.NET Core", tier: ".NET", accent: "#C89B6E" },
  { id: "efcore", label: "Entity Framework", tier: "ORM", accent: "#D6B48C" },
  { id: "tailwind", label: "Tailwind CSS", tier: "STYLE", accent: "#F4F1EA" },
  { id: "three", label: "Three.js", tier: "3D", accent: "#D6B48C" },
  { id: "webgl", label: "WebGL / GLSL", tier: "SHADER", accent: "#C89B6E" },
  { id: "gsap", label: "GSAP", tier: "MOTION", accent: "#A1A1AA" },
  { id: "postgres", label: "PostgreSQL", tier: "DATA", accent: "#F4F1EA" },
  { id: "sqlserver", label: "SQL Server", tier: "DATA", accent: "#D6B48C" },
  { id: "sqlite", label: "SQLite", tier: "LOCAL DB", accent: "#E4E4E7" },
  { id: "docker", label: "Docker", tier: "INFRA", accent: "#C89B6E" },
  { id: "arch", label: "Arch Linux", tier: "OS", accent: "#A1A1AA" },
  { id: "git", label: "Git", tier: "VCS", accent: "#E4E4E7" },
  { id: "ghactions", label: "GitHub Actions", tier: "CI/CD", accent: "#D6B48C" },
  { id: "playwright", label: "Playwright", tier: "QA / E2E", accent: "#F4F1EA" },
  { id: "cdp", label: "CDP Automation", tier: "BROWSER", accent: "#C89B6E" },
  { id: "rag", label: "RAG / Vector DB", tier: "RETRIEVAL", accent: "#D6B48C" },
  { id: "localllm", label: "Local LLMs", tier: "INFERENCE", accent: "#F4F1EA" },
  { id: "gemini", label: "Gemini API", tier: "AI SDK", accent: "#E4E4E7" },
];

interface PhysicsBody {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  w: number;
  h: number;
}

export function SkillPlayground() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<PhysicsBody[]>([]);
  const arenaSizeRef = useRef({ width: 960, height: 480 });

  const [zeroG, setZeroG] = useState(false);
  const zeroGRef = useRef(false);

  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [shockwaveKey, setShockwaveKey] = useState(0);

  const dragRef = useRef<{
    index: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    throwVx: number;
    throwVy: number;
  } | null>(null);

  const initBodies = useCallback((width: number, height: number) => {
    const padX = 16;
    const topPad = 56;
    const bottomPad = 18;
    const usableW = Math.max(240, width - padX * 2);
    const usableH = Math.max(260, height - topPad - bottomPad);

    // Measure actual pills first so row-packing never clips or overlaps
    const measured = SKILLS.map((skill, idx) => {
      const el = nodeRefs.current[idx];
      const w =
        el && el.offsetWidth > 0
          ? el.offsetWidth
          : Math.min(188, 74 + skill.label.length * 6.8 + skill.tier.length * 4.5);
      const h = el && el.offsetHeight > 0 ? el.offsetHeight : 38;
      return { skill, idx, w, h };
    });

    const rows: Array<Array<(typeof measured)[number]>> = [];
    let currentRow: Array<(typeof measured)[number]> = [];
    let currentRowW = 0;
    const gapX = width < 640 ? 8 : 14;

    for (const item of measured) {
      const needed = currentRow.length === 0 ? item.w : currentRowW + gapX + item.w;
      if (currentRow.length > 0 && needed > usableW) {
        rows.push(currentRow);
        currentRow = [item];
        currentRowW = item.w;
      } else {
        currentRow.push(item);
        currentRowW = needed;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    const rowCount = Math.max(1, rows.length);
    const rowStep = Math.max(42, Math.min(82, usableH / rowCount));
    const placed: PhysicsBody[] = new Array(SKILLS.length);

    rows.forEach((rowItems, rIdx) => {
      const totalRowW =
        rowItems.reduce((acc, it) => acc + it.w, 0) +
        Math.max(0, rowItems.length - 1) * gapX;
      let cursorX = padX + Math.max(0, (usableW - totalRowW) * 0.5);
      const baseY = Math.min(
        height - bottomPad - 22,
        topPad + rIdx * rowStep + 22
      );

      rowItems.forEach((item, cIdx) => {
        const jitterY = ((item.idx * 17) % 10) - 5;
        const x = Math.min(
          width - item.w * 0.5 - 12,
          Math.max(item.w * 0.5 + 12, cursorX + item.w * 0.5)
        );
        const y = Math.min(
          height - item.h * 0.5 - 12,
          Math.max(topPad + item.h * 0.5, baseY + jitterY)
        );
        cursorX += item.w + gapX;

        placed[item.idx] = {
          id: item.skill.id,
          x,
          y,
          vx: (item.idx % 2 === 0 ? 1 : -1) * (1.1 + ((item.idx + cIdx) % 3) * 0.55),
          vy: ((item.idx % 3) - 1) * 0.55,
          angle: ((item.idx % 5) - 2) * 2.4,
          va: ((item.idx % 3) - 1) * 0.14,
          w: item.w,
          h: item.h,
        };
      });
    });

    bodiesRef.current = placed;
  }, []);

  useEffect(() => {
    zeroGRef.current = zeroG;
  }, [zeroG]);

  // Measure arena + initialize + run 60fps rigid-body loop
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const updateSize = () => {
      const rect = arena.getBoundingClientRect();
      arenaSizeRef.current = {
        width: Math.max(300, rect.width),
        height: Math.max(380, rect.height),
      };
    };

    updateSize();
    initBodies(arenaSizeRef.current.width, arenaSizeRef.current.height);

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
      // Sync measured dimensions
      bodiesRef.current.forEach((b, idx) => {
        const el = nodeRefs.current[idx];
        if (el) {
          b.w = el.offsetWidth;
          b.h = el.offsetHeight;
        }
      });
    });
    resizeObserver.observe(arena);

    let rafId = 0;
    let isVisible = true;

    const syncDimensions = () => {
      bodiesRef.current.forEach((b, idx) => {
        const el = nodeRefs.current[idx];
        if (el && el.offsetWidth > 0) {
          b.w = el.offsetWidth;
          b.h = el.offsetHeight;
        }
      });
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(syncDimensions).catch(() => {});
    }

    const step = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const { width, height } = arenaSizeRef.current;
      const bodies = bodiesRef.current;
      const drag = dragRef.current;
      const isZeroG = zeroGRef.current;

      // Integrate velocities and wall collisions
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (drag && drag.index === i) {
          continue;
        }

        if (isZeroG) {
          // Gentle orbital micro-drift
          b.vx *= 0.996;
          b.vy *= 0.996;
          b.va *= 0.99;
          if (Math.hypot(b.vx, b.vy) < 0.35) {
            b.vx += Math.sin(performance.now() * 0.001 + i) * 0.04;
            b.vy += Math.cos(performance.now() * 0.0011 + i) * 0.04;
          }
        } else {
          b.vy += 0.42; // Gravity
          b.vx *= 0.992;
          b.vy *= 0.995;
          b.va *= 0.96;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.va;

        // Clamp rotation gently
        if (!isZeroG) {
          b.angle *= 0.96;
          if (b.angle > 22) b.angle = 22;
          if (b.angle < -22) b.angle = -22;
        }

        const rad = (b.angle * Math.PI) / 180;
        const cosA = Math.abs(Math.cos(rad));
        const sinA = Math.abs(Math.sin(rad));
        const hw = (b.w * cosA + b.h * sinA) * 0.5;
        const hh = (b.w * sinA + b.h * cosA) * 0.5;
        const pad = 12;

        // Horizontal walls
        if (b.x - hw < pad) {
          b.x = pad + hw;
          b.vx = Math.abs(b.vx) * 0.78;
          b.va += b.vy * 0.04;
        } else if (b.x + hw > width - pad) {
          b.x = width - pad - hw;
          b.vx = -Math.abs(b.vx) * 0.78;
          b.va -= b.vy * 0.04;
        }

        // Vertical walls
        if (b.y - hh < pad) {
          b.y = pad + hh;
          b.vy = Math.abs(b.vy) * 0.76;
        } else if (b.y + hh > height - pad) {
          b.y = height - pad - hh;
          if (Math.abs(b.vy) < 1.1 && !isZeroG) {
            b.vy = 0;
            b.vx *= 0.94;
          } else {
            b.vy = -Math.abs(b.vy) * (isZeroG ? 0.88 : 0.62);
          }
          b.va *= 0.85;
        }
      }

      // Pairwise AABB-impulse separation (4 passes) so 28 pills stack and collide with zero overlap
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const overlapX = a.w * 0.5 + b.w * 0.5 + 5 - Math.abs(dx);
            const overlapY = a.h * 0.5 + b.h * 0.5 + 5 - Math.abs(dy);

            if (overlapX > 0 && overlapY > 0) {
              const aDragged = drag?.index === i;
              const bDragged = drag?.index === j;

              if (overlapX < overlapY) {
                const nx = dx >= 0 ? 1 : -1;
                if (aDragged) {
                  b.x += nx * overlapX;
                  b.vx += nx * 1.4;
                } else if (bDragged) {
                  a.x -= nx * overlapX;
                  a.vx -= nx * 1.4;
                } else {
                  a.x -= nx * overlapX * 0.5;
                  b.x += nx * overlapX * 0.5;
                  const rvx = b.vx - a.vx;
                  const velAlongNormal = rvx * nx;
                  if (velAlongNormal < 0) {
                    const jImpulse = -1.68 * velAlongNormal * 0.5;
                    a.vx -= jImpulse * nx;
                    b.vx += jImpulse * nx;
                    a.va -= jImpulse * 0.1;
                    b.va += jImpulse * 0.1;
                  }
                }
              } else {
                const ny = dy >= 0 ? 1 : -1;
                if (aDragged) {
                  b.y += ny * overlapY;
                  b.vy += ny * 1.4;
                } else if (bDragged) {
                  a.y -= ny * overlapY;
                  a.vy -= ny * 1.4;
                } else {
                  a.y -= ny * overlapY * 0.5;
                  b.y += ny * overlapY * 0.5;
                  const rvy = b.vy - a.vy;
                  const velAlongNormal = rvy * ny;
                  if (velAlongNormal < 0) {
                    const jImpulse = -1.6 * velAlongNormal * 0.5;
                    a.vy -= jImpulse * ny;
                    b.vy += jImpulse * ny;
                    a.va += (a.vx - b.vx) * 0.02;
                    b.va -= (a.vx - b.vx) * 0.02;
                  }
                }
              }
            }
          }
        }

        // Re-clamp inside arena bounds after separation using rotated extents
        const pad = 12;
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const rad = (b.angle * Math.PI) / 180;
          const cosA = Math.abs(Math.cos(rad));
          const sinA = Math.abs(Math.sin(rad));
          const hw = (b.w * cosA + b.h * sinA) * 0.5;
          const hh = (b.w * sinA + b.h * cosA) * 0.5;
          if (b.x - hw < pad) b.x = pad + hw;
          if (b.x + hw > width - pad) b.x = width - pad - hw;
          if (b.y - hh < pad) b.y = pad + hh;
          if (b.y + hh > height - pad) b.y = height - pad - hh;
        }
      }

      // Apply transforms to DOM nodes directly
      for (let i = 0; i < bodies.length; i++) {
        const el = nodeRefs.current[i];
        const b = bodies[i];
        if (!el) continue;
        const tx = b.x - b.w * 0.5;
        const ty = b.y - b.h * 0.5;
        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(
          1
        )}px, 0) rotate(${b.angle.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!isVisible) {
            isVisible = true;
            if (!rafId) {
              rafId = window.requestAnimationFrame(step);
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
    observer.observe(arena);

    rafId = window.requestAnimationFrame(step);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [initBodies]);

  const handlePointerDown = (
    idx: number,
    e: ReactPointerEvent<HTMLDivElement>
  ) => {
    const arena = arenaRef.current;
    const body = bodiesRef.current[idx];
    if (!arena || !body) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = arena.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    dragRef.current = {
      index: idx,
      pointerId: e.pointerId,
      offsetX: body.x - px,
      offsetY: body.y - py,
      lastX: px,
      lastY: py,
      lastTime: e.timeStamp,
      throwVx: 0,
      throwVy: 0,
    };

    body.vx = 0;
    body.vy = 0;
    body.va = 0;
    setActiveSkill(SKILLS[idx].label);
    audioEngine.playHoverTick();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const arena = arenaRef.current;
    if (!drag || !arena) return;

    const body = bodiesRef.current[drag.index];
    if (!body) return;

    const rect = arena.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const now = e.timeStamp;
    const dt = Math.max(8, now - drag.lastTime);
    const instVx = ((px - drag.lastX) / dt) * 16;
    const instVy = ((py - drag.lastY) / dt) * 16;

    drag.throwVx = drag.throwVx * 0.45 + instVx * 0.55;
    drag.throwVy = drag.throwVy * 0.45 + instVy * 0.55;
    drag.lastX = px;
    drag.lastY = py;
    drag.lastTime = now;

    const { width, height } = arenaSizeRef.current;
    body.x = Math.min(
      width - body.w * 0.5 - 10,
      Math.max(body.w * 0.5 + 10, px + drag.offsetX)
    );
    body.y = Math.min(
      height - body.h * 0.5 - 10,
      Math.max(body.h * 0.5 + 10, py + drag.offsetY)
    );
    body.angle = Math.max(-18, Math.min(18, drag.throwVx * 1.1));
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    const body = bodiesRef.current[drag.index];
    if (body) {
      body.vx = Math.max(-26, Math.min(26, drag.throwVx));
      body.vy = Math.max(-26, Math.min(26, drag.throwVy));
      body.va = Math.max(-6, Math.min(6, drag.throwVx * 0.2));
    }
    dragRef.current = null;
    setActiveSkill(null);
  };

  const handleToggleGravity = () => {
    audioEngine.playClickHarmonic();
    setZeroG((prev) => {
      const next = !prev;
      if (next) {
        // Give a gentle upward lift when switching to Zero-G
        bodiesRef.current.forEach((b, idx) => {
          b.vy -= 4 + (idx % 4) * 1.4;
          b.vx += ((idx % 2 === 0 ? 1 : -1) * (2 + (idx % 3)));
        });
      }
      return next;
    });
  };

  const handleShockwave = () => {
    audioEngine.playClickHarmonic();
    setShockwaveKey((k) => k + 1);
    const { width, height } = arenaSizeRef.current;
    const cx = width * 0.5;
    const cy = height * 0.55;

    bodiesRef.current.forEach((b, idx) => {
      const dx = b.x - cx || ((idx % 2 === 0 ? 1 : -1) * 12);
      const dy = b.y - cy || -12;
      const dist = Math.max(20, Math.hypot(dx, dy));
      const force = 17 + (idx % 4) * 2.5;
      b.vx += (dx / dist) * force;
      b.vy += (dy / dist) * force - 6;
      b.va += ((idx % 2 === 0 ? 1 : -1) * 2.2);
    });
  };

  const handleReset = () => {
    audioEngine.playClickHarmonic();
    initBodies(arenaSizeRef.current.width, arenaSizeRef.current.height);
  };

  return (
    <section
      id="act-05"
      className="relative border-t border-white/[0.08] bg-[#09090B] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-25" />

      <div className="relative z-10 mx-auto max-w-7xl space-y-8">
        {/* Header & Interactive Physics Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
              <Atom className="h-3.5 w-3.5" />
              <span>ACT 05 // INTERACTIVE PHYSICS SKILL ARENA</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1EA] sm:text-5xl md:text-6xl">
              CORE STACK{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Sandbox
              </span>
            </h2>
            <p className="max-w-xl font-mono text-xs leading-relaxed tracking-[0.06em] text-zinc-400">
              GRAB, DRAG, AND FLING ANY NODE. SWITCH GRAVITY VECTORS OR TRIGGER A
              RADIAL SHOCKWAVE IMPULSE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-cursor="MODE"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={handleToggleGravity}
              className={`flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] transition-all cursor-pointer ${
                zeroG
                  ? "border-[#D6B48C]/70 bg-[#D6B48C]/15 text-[#D6B48C] shadow-[0_0_24px_rgba(214,180,140,0.18)]"
                  : "border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:border-[#D6B48C]/50 hover:text-[#D6B48C]"
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>{zeroG ? "ZERO-G // ACTIVE" : "GRAVITY // 9.81M/S²"}</span>
            </button>

            <button
              type="button"
              data-cursor="BLAST"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={handleShockwave}
              className="flex items-center gap-2 rounded-full bg-[#F4F1EA] px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.16em] text-[#09090B] transition-transform hover:scale-[1.03] hover:bg-[#D6B48C] active:scale-[0.97] cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>SHOCKWAVE</span>
            </button>

            <button
              type="button"
              data-cursor="RESET"
              onMouseEnter={() => audioEngine.playHoverTick()}
              onClick={handleReset}
              aria-label="Reset skill positions"
              className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:border-white/25 hover:text-[#F4F1EA] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>RESET</span>
            </button>
          </div>
        </div>

        {/* Bounded Physics Sandbox Arena */}
        <div
          ref={arenaRef}
          className="relative h-[520px] w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111114]/90 shadow-[inset_0_0_60px_rgba(0,0,0,0.75)] select-none sm:h-[580px]"
        >
          {/* Ambient Telemetry Reticle */}
          <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-35" />
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: zeroG
                ? "radial-gradient(circle at 50% 50%, rgba(228, 228, 231, 0.06), transparent 65%)"
                : "radial-gradient(circle at 50% 85%, rgba(200, 155, 110, 0.08), transparent 65%)",
            }}
          />

          {/* Visual Shockwave Pulse Ring */}
          {shockwaveKey > 0 && (
            <div
              key={shockwaveKey}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#D6B48C]/70 animate-[ping_0.65s_cubic-bezier(0,0,0.2,1)_1]"
            />
          )}

          {/* Arena Corner Telemetry */}
          <div className="pointer-events-none absolute left-5 top-4 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-zinc-500">
            <Sparkles className="h-3 w-3 text-[#C89B6E]" />
            <span>NODES :: {SKILLS.length}</span>
            <span>{"//"}</span>
            <span>{zeroG ? "MODE: ZERO-G ORBIT" : "MODE: TERRESTRIAL 1G"}</span>
          </div>

          <div className="pointer-events-none absolute right-5 top-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
            {activeSkill ? `GRABBED :: ${activeSkill.toUpperCase()}` : "READY // DRAG & FLING"}
          </div>

          {/* Interactive Rigid-Body Skill Pills */}
          {SKILLS.map((skill, idx) => (
            <div
              key={skill.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              data-cursor="DRAG"
              onPointerDown={(e) => handlePointerDown(idx, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                touchAction: "none",
                borderColor: `${skill.accent}38`,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
              className="absolute left-0 top-0 flex items-center gap-2 rounded-full border bg-[#09090B] px-3 py-1.5 will-change-transform cursor-grab active:cursor-grabbing sm:px-3.5 sm:py-2"
            >
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0 sm:h-2 sm:w-2"
                style={{ backgroundColor: skill.accent }}
              />
              <span className="font-display text-xs font-bold tracking-tight text-[#F4F1EA] whitespace-nowrap sm:text-sm">
                {skill.label}
              </span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-zinc-400">
                {skill.tier}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
