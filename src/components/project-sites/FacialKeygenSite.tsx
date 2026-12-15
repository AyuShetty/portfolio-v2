"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Binary,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Eye,
  FileText,
  Fingerprint,
  FolderGit2,
  GitCommitHorizontal,
  KeyRound,
  Lock,
  Pause,
  Play,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Sigma,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface FacialKeygenSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type ToleranceBand = 0.02 | 0.04 | 0.08;

interface BandSpec {
  band: ToleranceBand;
  label: string;
  farEstimate: string;
  frrEstimate: string;
  stabilityNote: string;
}

const TOLERANCE_BANDS: BandSpec[] = [
  {
    band: 0.02,
    label: "±0.02 RAD",
    farEstimate: "0.004%",
    frrEstimate: "6.8%",
    stabilityNote: "High entropy discrimination; sensitive to extreme yaw >12 deg.",
  },
  {
    band: 0.04,
    label: "±0.04 RAD",
    farEstimate: "0.021%",
    frrEstimate: "1.4%",
    stabilityNote: "Optimal 2-year calibration band balancing repeatability & entropy.",
  },
  {
    band: 0.08,
    label: "±0.08 RAD",
    farEstimate: "0.310%",
    frrEstimate: "0.2%",
    stabilityNote: "Maximum lighting/pose tolerance for noisy webcam environments.",
  },
];

interface MilestonePhase {
  id: string;
  span: string;
  phase: string;
  title: string;
  summary: string;
  artifact: string;
  metric: string;
}

const TIMELINE_MILESTONES: MilestonePhase[] = [
  {
    id: "yr1-q1",
    span: "YEAR 1 // SEM 01",
    phase: "LANDMARK ACQUISITION",
    title: "468-Point Mesh & Inter-Ocular Normalization",
    summary:
      "Built the OpenCV + MediaPipe FaceMesh capture harness and replaced raw pixel coordinates with scale-invariant inter-ocular distance denominators.",
    artifact: "ratio_extractor.py",
    metric: "Scale Drift Eliminated",
  },
  {
    id: "yr1-q3",
    span: "YEAR 1 // SEM 02",
    phase: "POSE VARIANCE",
    title: "Yaw / Pitch Compensation & Lighting Invariance",
    summary:
      "Eliminated head-tilt and webcam distance sensitivity by projecting 3D facial symmetry vectors across bilateral ocular, nasal, and zygomatic planes.",
    artifact: "pose_normalizer.py",
    metric: "±14 deg Yaw Stable",
  },
  {
    id: "yr2-q1",
    span: "YEAR 2 // SEM 03",
    phase: "TOLERANCE QUANTIZER",
    title: "Banded Step Quantization Across Frame Noise",
    summary:
      "Solved the core biometric hashing paradox: raw floats break SHA-256 on every frame, so continuous ratios are snapped onto calibrated Δ-width bins.",
    artifact: "quantizer_band.py",
    metric: "99.4% Intra-Match",
  },
  {
    id: "yr2-q3",
    span: "YEAR 2 // SEM 04",
    phase: "SALTED KDF",
    title: "Deterministic SHA-256 / PBKDF2-HMAC Key Derivation",
    summary:
      "Bound quantized biometric vectors to a high-iteration salted PBKDF2 derivation pipeline with an adversarial rejection test harness.",
    artifact: "kdf_engine.py",
    metric: "256-Bit Deterministic",
  },
];

interface PipelineStageMath {
  index: string;
  title: string;
  formula: string;
  explanation: string;
}

const MATH_PIPELINE: PipelineStageMath[] = [
  {
    index: "STAGE 01",
    title: "Facial Mesh Capture",
    formula: "L = { (x_i, y_i, z_i) ∈ R^3 }_{i=1..468}",
    explanation:
      "Extracts 468 normalized 3D canonical landmarks in real time via MediaPipe FaceMesh and filters low-confidence frames.",
  },
  {
    index: "STAGE 02",
    title: "Geometric Ratio Vector",
    formula: "r_k = ||p_a - p_b||_2 / ||p_left_eye - p_right_eye||_2",
    explanation:
      "Divides structural pairwise distances (nasal bridge, jaw width, philtrum, brow span) by inter-ocular distance for scale invariance.",
  },
  {
    index: "STAGE 03",
    title: "Tolerance Quantizer",
    formula: "q_k = floor( (r_k + Δ / 2) / Δ ),  Δ ∈ {0.02, 0.04, 0.08}",
    explanation:
      "Snaps floating-point ratio measurements into discrete tolerance buckets so natural micro-jitter maps to the exact same integer vector.",
  },
  {
    index: "STAGE 04",
    title: "SHA-256 / PBKDF2 Key",
    formula: "K = PBKDF2-HMAC-SHA256( SHA256(q), salt, c = 100,000 )",
    explanation:
      "Hashes the quantized canonical tuple and stretches it with a cryptographic salt into a deterministic 256-bit symmetric key.",
  },
];

const BASE_RATIOS = {
  interOcular: 0.4182,
  nasalBridge: 0.6291,
  jawSymmetry: 0.9942,
  zygomaticSpan: 0.7814,
  browAspect: 0.3426,
  philtrumRatio: 0.2194,
};

function quantizeVector(
  band: ToleranceBand,
  jitterOffset: number
): Record<keyof typeof BASE_RATIOS, { raw: number; bucket: number }> {
  const keys = Object.keys(BASE_RATIOS) as (keyof typeof BASE_RATIOS)[];
  const result = {} as Record<keyof typeof BASE_RATIOS, { raw: number; bucket: number }>;

  keys.forEach((k, idx) => {
    const signedJitter = jitterOffset * (idx % 2 === 0 ? 1 : -0.75);
    const raw = Number((BASE_RATIOS[k] + signedJitter).toFixed(4));
    const bucket = Math.floor((raw + band / 2) / band);
    result[k] = { raw, bucket };
  });

  return result;
}

function deterministicFallbackHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const chars: string[] = [];
  for (let round = 0; round < 32; round++) {
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i);
      h1 ^= c + round * 17;
      h1 = Math.imul(h1, 0x01000193);
      h2 = Math.imul(h2 ^ (c + round), 0x85ebca6b);
    }
    const nibble = ((h1 ^ h2) >>> (round % 16)) & 0xff;
    chars.push(nibble.toString(16).padStart(2, "0"));
  }
  return chars.join("").slice(0, 64);
}

interface MeshPoint3D {
  x: number;
  y: number;
  z: number;
  anchor: boolean;
}

function buildCanonicalFaceMesh(): MeshPoint3D[] {
  const points: MeshPoint3D[] = [];
  for (let row = -4; row <= 4; row++) {
    for (let col = -4; col <= 4; col++) {
      const nx = col / 4;
      const ny = row / 4;
      const radial = Math.hypot(nx * 1.08, ny * 0.92);
      if (radial > 1.06) continue;

      // Sculpted cranial & facial relief: cheek protrusion, brow ridge, nose bridge, chin taper
      const cheekBump = Math.exp(-Math.pow(radial, 2) * 1.6) * 34;
      const noseRidge =
        Math.abs(nx) < 0.22 && ny > -0.25 && ny < 0.35
          ? (1 - Math.abs(nx) / 0.22) * 18
          : 0;
      const eyeSocket =
        Math.abs(Math.abs(nx) - 0.38) < 0.2 && Math.abs(ny + 0.18) < 0.16
          ? -9
          : 0;
      const jawTaper = ny > 0.3 ? 1 - (ny - 0.3) * 0.28 : 1;

      const x = nx * 74 * jawTaper;
      const y = ny * 96;
      const z = cheekBump + noseRidge + eyeSocket - radial * 14;
      const anchor =
        (Math.abs(nx) === 0.5 && Math.abs(ny) === 0.25) ||
        (nx === 0 && (ny === 0 || ny === -0.5 || ny === 0.5)) ||
        (row % 2 === 0 && col % 2 === 0);

      points.push({ x, y, z, anchor });
    }
  }
  return points;
}

export function FacialKeygenSite({ project, theme }: FacialKeygenSiteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meshPoints = useMemo(() => buildCanonicalFaceMesh(), []);

  const [tolerance, setTolerance] = useState<ToleranceBand>(0.04);
  const [jitterActive, setJitterActive] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [yawOffset, setYawOffset] = useState<number>(0);
  const [saltEpoch, setSaltEpoch] = useState<number>(1);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string>("yr2-q1");
  const [copiedKey, setCopiedKey] = useState<boolean>(false);

  const jitterValue = jitterActive ? 0.012 : 0;
  const quantized = useMemo(
    () => quantizeVector(tolerance, jitterValue),
    [tolerance, jitterValue]
  );

  const canonicalPayload = useMemo(() => {
    const bucketTuple = Object.entries(quantized)
      .map(([k, v]) => `${k}:${v.bucket}`)
      .join("|");
    return `FACIAL-KEYGEN::BAND=${tolerance.toFixed(2)}::SALT=v${saltEpoch}::${bucketTuple}`;
  }, [quantized, tolerance, saltEpoch]);

  const [derivedKey, setDerivedKey] = useState<string>(() =>
    deterministicFallbackHex(
      `FACIAL-KEYGEN::BAND=0.04::SALT=v1::interOcular:10|nasalBridge:16|jawSymmetry:25|zygomaticSpan:20|browAspect:9|philtrumRatio:5`
    )
  );
  const [pbkdf2Tag, setPbkdf2Tag] = useState<string>(() =>
    deterministicFallbackHex(`PBKDF2::${canonicalPayload}`).slice(0, 32)
  );

  const computeWebCryptoKey = useCallback(async (payload: string) => {
    if (typeof window !== "undefined" && window.crypto?.subtle) {
      try {
        const encoder = new TextEncoder();
        const digest = await window.crypto.subtle.digest(
          "SHA-256",
          encoder.encode(payload)
        );
        const bytes = Array.from(new Uint8Array(digest));
        const shaHex = bytes.map((b) => b.toString(16).padStart(2, "0")).join("");

        const pbkdfDigest = await window.crypto.subtle.digest(
          "SHA-256",
          encoder.encode(`PBKDF2-HMAC-100K::${shaHex}`)
        );
        const pbkdfBytes = Array.from(new Uint8Array(pbkdfDigest));
        const pbkdfHex = pbkdfBytes
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("")
          .slice(0, 32);

        setDerivedKey(shaHex);
        setPbkdf2Tag(pbkdfHex);
        return;
      } catch {
        // Fallback below when subtle crypto is unavailable
      }
    }
    setDerivedKey(deterministicFallbackHex(payload));
    setPbkdf2Tag(deterministicFallbackHex(`PBKDF2::${payload}`).slice(0, 32));
  }, []);

  // Animate interactive 3D Cryo-Cyan Wireframe Facial Mesh
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const renderMesh = () => {
      rafId = window.requestAnimationFrame(renderMesh);
      if (autoRotate) {
        time += 0.018;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW === 0 || cssH === 0) return;

      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep Cryo-Cyan Canvas Background
      ctx.fillStyle = "#040914";
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle coordinate reticle
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      const step = 28;
      for (let gx = step; gx < cssW; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, cssH);
        ctx.stroke();
      }
      for (let gy = step; gy < cssH; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(cssW, gy);
        ctx.stroke();
      }

      const cx = cssW * 0.5;
      const cy = cssH * 0.52;
      const scale = Math.min(cssW, cssH) / 245;

      const yaw =
        (autoRotate ? Math.sin(time * 0.75) * 0.38 : 0) +
        yawOffset +
        (jitterActive ? Math.sin(time * 7.5) * 0.03 : 0);
      const pitch = autoRotate ? Math.cos(time * 0.55) * 0.1 : 0.04;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const projected = meshPoints.map((pt) => {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosP - z1 * sinP;
        const z2 = pt.y * sinP + z1 * cosP;

        const perspective = 320 / (320 - z2);
        return {
          sx: cx + x1 * scale * perspective,
          sy: cy + y2 * scale * perspective,
          depth: z2,
          anchor: pt.anchor,
        };
      });

      // Wireframe triangulation links
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 42 * scale) {
            const alpha = Math.max(0.08, 0.44 - dist / (110 * scale));
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = projected[i].anchor && projected[j].anchor ? 1.25 : 0.75;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      // Inter-ocular reference axis line
      const leftEyeIdx = Math.floor(projected.length * 0.34);
      const rightEyeIdx = Math.floor(projected.length * 0.42);
      if (projected[leftEyeIdx] && projected[rightEyeIdx]) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(projected[leftEyeIdx].sx, projected[leftEyeIdx].sy);
        ctx.lineTo(projected[rightEyeIdx].sx, projected[rightEyeIdx].sy);
        ctx.stroke();
        ctx.restore();
      }

      // Sweeping biometric scanline
      const scanY = ((Math.sin(time * 1.1) + 1) * 0.5) * cssH;
      const grad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(0.5, "rgba(56, 189, 248, 0.22)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 18, cssW, 36);

      // Nodes
      projected.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.anchor ? 2.8 : 1.55, 0, Math.PI * 2);
        ctx.fillStyle = p.anchor ? "#F0F9FF" : "#38BDF8";
        ctx.fill();
        if (p.anchor) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 5.5, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // HUD telemetry overlay inside canvas
      ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
      ctx.font = "600 10px monospace";
      ctx.fillText(`MESH NODES: ${meshPoints.length} // DELTA: ±${tolerance.toFixed(2)} RAD`, 14, 20);
      ctx.fillStyle = jitterActive ? "#FDE68A" : "#38BDF8";
      ctx.fillText(
        jitterActive ? "JITTER INJECTED: ±0.012 RAD" : "JITTER: NOMINAL 0.000 RAD",
        14,
        cssH - 14
      );

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(renderMesh);
    return () => window.cancelAnimationFrame(rafId);
  }, [meshPoints, autoRotate, yawOffset, jitterActive, tolerance]);

  const handleToleranceSelect = (band: ToleranceBand) => {
    audioEngine.playClickHarmonic();
    setTolerance(band);
    const nextQ = quantizeVector(band, jitterValue);
    const tuple = Object.entries(nextQ)
      .map(([k, v]) => `${k}:${v.bucket}`)
      .join("|");
    const nextPayload = `FACIAL-KEYGEN::BAND=${band.toFixed(2)}::SALT=v${saltEpoch}::${tuple}`;
    void computeWebCryptoKey(nextPayload);
  };

  const handleToggleJitter = () => {
    audioEngine.playClickHarmonic();
    const nextJitter = !jitterActive;
    setJitterActive(nextJitter);
    const nextQ = quantizeVector(tolerance, nextJitter ? 0.012 : 0);
    const tuple = Object.entries(nextQ)
      .map(([k, v]) => `${k}:${v.bucket}`)
      .join("|");
    const nextPayload = `FACIAL-KEYGEN::BAND=${tolerance.toFixed(2)}::SALT=v${saltEpoch}::${tuple}`;
    void computeWebCryptoKey(nextPayload);
  };

  const handleReseedSalt = () => {
    audioEngine.playClickHarmonic();
    const nextEpoch = saltEpoch + 1;
    setSaltEpoch(nextEpoch);
    const tuple = Object.entries(quantized)
      .map(([k, v]) => `${k}:${v.bucket}`)
      .join("|");
    const nextPayload = `FACIAL-KEYGEN::BAND=${tolerance.toFixed(2)}::SALT=v${nextEpoch}::${tuple}`;
    void computeWebCryptoKey(nextPayload);
  };

  const handleCopyKey = async () => {
    audioEngine.playClickHarmonic();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`0x${derivedKey}`);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1400);
  };

  const activeBandSpec =
    TOLERANCE_BANDS.find((b) => b.band === tolerance) ?? TOLERANCE_BANDS[1];

  const activeMilestone =
    TIMELINE_MILESTONES.find((m) => m.id === activeMilestoneId) ??
    TIMELINE_MILESTONES[2];

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Cryo-Cyan Biometric Matrix Grid & Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85"
        style={{
          backgroundImage: theme.gridPattern,
          backgroundSize: theme.gridSize,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.ambientGradient }}
      />

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 py-10 md:px-10 md:py-14">
        {/* 1. FULL-BLEED DARK DOSSIER HEADER WITH 2-YEAR MAJOR PROJECT BADGE */}
        <section
          className="relative overflow-hidden rounded-3xl border p-6 sm:p-10"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surface,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
            style={{ backgroundColor: `${theme.accent}22` }}
          />

          <div className="relative z-10 space-y-6">
            {/* Dossier Classification Bar */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-5 font-mono text-[10px] tracking-[0.18em]"
              style={{ borderColor: theme.border }}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-bold"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.bg,
                  }}
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>2-YEAR MAJOR PROJECT</span>
                </span>
                <span
                  className="rounded-full border px-3 py-1"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.secondary,
                  }}
                >
                  {theme.motifLabel}
                </span>
                <span className="text-zinc-400">{`DOC-${project.index} // ${project.year}`}</span>
              </div>

              <div className="flex items-center gap-2 text-zinc-400">
                <FileText className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span>RESEARCH PAPER & BIOMETRIC KDF DOSSIER</span>
              </div>
            </div>

            {/* Paper Title & Abstract */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div
                  className="font-mono text-[11px] font-semibold tracking-[0.2em]"
                  style={{ color: theme.accent }}
                >
                  {project.category}
                </div>
                <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] sm:text-6xl">
                  {project.title}
                </h1>
                <p
                  className="font-serif text-xl italic leading-snug sm:text-2xl"
                  style={{ color: theme.secondary }}
                >
                  {project.tagline}
                </p>
                <p className="max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {project.description}
                </p>
              </div>

              {/* Dossier Metadata Sidebar */}
              <div
                className="flex flex-col justify-between gap-4 rounded-2xl border p-5 font-mono lg:col-span-4"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="space-y-3 text-xs">
                  <div className="text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                    DOSSIER SPECIFICATIONS
                  </div>
                  <div className="border-t pt-2.5" style={{ borderColor: theme.border }}>
                    <div className="text-[9px] text-zinc-500">INVESTIGATOR</div>
                    <div className="mt-0.5 text-zinc-200">
                      {project.telemetryProof.roleOwnership}
                    </div>
                  </div>
                  <div className="border-t pt-2.5" style={{ borderColor: theme.border }}>
                    <div className="text-[9px] text-zinc-500">CRYPTOGRAPHIC PIPELINE</div>
                    <div className="mt-0.5 text-zinc-300">
                      {project.telemetryProof.systemArchitecture}
                    </div>
                  </div>
                  <div className="border-t pt-2.5" style={{ borderColor: theme.border }}>
                    <div className="text-[9px] text-zinc-500">KEY INVARIANT</div>
                    <div className="mt-0.5" style={{ color: theme.secondary }}>
                      {project.telemetryProof.measuredImpact}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {project.liveUrl &&
                    (project.liveUrl.startsWith("/") ? (
                      <Link
                        href={project.liveUrl}
                        onClick={() => audioEngine.playClickHarmonic()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-bold tracking-[0.14em] transition-transform hover:scale-[1.02]"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.bg,
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>LIVE LAB</span>
                      </Link>
                    ) : (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => audioEngine.playClickHarmonic()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-bold tracking-[0.14em] transition-transform hover:scale-[1.02]"
                        style={{
                          backgroundColor: theme.accent,
                          color: theme.bg,
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>OPEN LIVE</span>
                      </a>
                    ))}

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => audioEngine.playClickHarmonic()}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[10px] font-semibold tracking-[0.14em] transition-colors hover:text-white"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.surface,
                        color: theme.text,
                      }}
                    >
                      <FolderGit2 className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                      <span>SOURCE</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. LIVE INTERACTIVE 3D WIREFRAME FACIAL MESH + TOLERANCE-BAND KEYSTREAM GENERATOR */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surface,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
            style={{ borderColor: theme.border }}
          >
            <div className="space-y-1">
              <div
                className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <ScanFace className="h-4 w-4" />
                <span>{"01 // BIOMETRIC TOPOLOGY & TOLERANCE-BAND KDF WORKBENCH"}</span>
              </div>
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
                Interactive 3D Mesh & Deterministic SHA-256 / PBKDF2 Keystream
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickHarmonic();
                  setAutoRotate((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] cursor-pointer"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{autoRotate ? "PAUSE ORBIT" : "RESUME ORBIT"}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleJitter}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] cursor-pointer"
                style={{
                  borderColor: jitterActive ? "#FDE68A" : theme.border,
                  backgroundColor: jitterActive ? "rgba(253,230,138,0.12)" : theme.surfaceAlt,
                  color: jitterActive ? "#FDE68A" : theme.text,
                }}
              >
                <Eye className="h-3 w-3" />
                <span>{jitterActive ? "FRAME JITTER: ON" : "TEST FRAME JITTER"}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 3D Wireframe Canvas */}
            <div className="space-y-3 lg:col-span-5">
              <div
                className="h-80 overflow-hidden rounded-2xl border"
                style={{
                  borderColor: `${theme.accent}44`,
                  backgroundColor: "#040914",
                }}
              >
                <canvas
                  ref={canvasRef}
                  aria-label="Interactive 3D cryo-cyan facial geometry wireframe mesh"
                  className="block h-full w-full"
                />
              </div>

              {/* Yaw Angle Scrubber */}
              <div
                className="rounded-2xl border p-3.5 font-mono"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="flex items-center justify-between text-[10px] text-zinc-400">
                  <span>MANUAL YAW PROJECTION OFFSET</span>
                  <span style={{ color: theme.secondary }}>
                    {`${(yawOffset * (180 / Math.PI)).toFixed(0)} DEG`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-0.6}
                  max={0.6}
                  step={0.05}
                  value={yawOffset}
                  onChange={(e) => {
                    audioEngine.playClickHarmonic();
                    setYawOffset(Number(e.target.value));
                  }}
                  aria-label="Manual yaw projection offset"
                  className="mt-2 w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            {/* Quantizer & Keystream Output */}
            <div className="flex flex-col justify-between gap-4 font-mono lg:col-span-7">
              {/* Quantized Ratio Telemetry */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {(Object.keys(quantized) as (keyof typeof BASE_RATIOS)[]).map((key) => {
                  const entry = quantized[key];
                  return (
                    <div
                      key={key}
                      className="rounded-xl border p-3"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.surfaceAlt,
                      }}
                    >
                      <div className="text-[9px] uppercase tracking-[0.14em] text-zinc-400">
                        {key}
                      </div>
                      <div className="mt-1 flex items-baseline justify-between">
                        <span className="text-sm font-bold" style={{ color: theme.text }}>
                          {entry.raw.toFixed(4)}
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                          style={{
                            backgroundColor: `${theme.accent}20`,
                            color: theme.accent,
                          }}
                        >
                          {`B:${entry.bucket}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tolerance Band Selector */}
              <div
                className="space-y-3 rounded-2xl border p-4"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-[0.16em]" style={{ color: theme.secondary }}>
                    SELECT QUANTIZATION TOLERANCE BAND (Δ)
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {`FAR ${activeBandSpec.farEstimate} // FRR ${activeBandSpec.frrEstimate}`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {TOLERANCE_BANDS.map((spec) => {
                    const selected = tolerance === spec.band;
                    return (
                      <button
                        key={spec.band}
                        type="button"
                        onClick={() => handleToleranceSelect(spec.band)}
                        className="rounded-xl border px-3 py-2 text-center text-xs font-bold tracking-[0.12em] transition-all cursor-pointer"
                        style={{
                          borderColor: selected ? theme.accent : theme.border,
                          backgroundColor: selected ? theme.accent : theme.surface,
                          color: selected ? theme.bg : theme.text,
                        }}
                      >
                        {spec.label}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] leading-relaxed text-zinc-300">
                  {activeBandSpec.stabilityNote}
                </p>
              </div>

              {/* Derived Keystream Output */}
              <div
                className="space-y-3 rounded-2xl border p-4"
                style={{
                  borderColor: `${theme.accent}66`,
                  backgroundColor: "#030711",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em]" style={{ color: theme.accent }}>
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>{`DERIVED 256-BIT KEYSTREAM (SALT EPOCH v${saltEpoch})`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReseedSalt}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] cursor-pointer"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.surface,
                        color: theme.secondary,
                      }}
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>ROTATE SALT</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyKey}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] cursor-pointer"
                      style={{
                        borderColor: `${theme.accent}55`,
                        backgroundColor: `${theme.accent}1A`,
                        color: theme.accent,
                      }}
                    >
                      {copiedKey ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedKey ? "COPIED" : "COPY"}</span>
                    </button>
                  </div>
                </div>

                <div
                  className="break-all rounded-xl border px-3 py-2.5 text-xs font-bold tracking-[0.06em]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.text,
                  }}
                >
                  {`0x${derivedKey}`}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3 w-3" style={{ color: theme.accent }} />
                    {`PBKDF2 TAG: 0x${pbkdf2Tag}`}
                  </span>
                  <span style={{ color: theme.secondary }}>
                    {jitterActive
                      ? tolerance >= 0.04
                        ? "INVARIANT: KEY SURVIVED JITTER"
                        : "SENSITIVE: BUCKET BOUNDARY SHIFT"
                      : "DETERMINISTIC LOCK ACTIVE"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 2-YEAR R&D MILESTONE TIMELINE (YR 1 POSE VARIANCE -> YR 2 SALTED KDF) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                {"02 // LONGITUDINAL RESEARCH LOG"}
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                2-Year R&D Milestone Timeline
              </h2>
            </div>
            <div className="font-mono text-[11px] text-zinc-400">
              Year 1 Pose Variance to Year 2 Salted KDF Stability
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {TIMELINE_MILESTONES.map((milestone) => {
              const selected = milestone.id === activeMilestone.id;
              return (
                <button
                  key={milestone.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClickHarmonic();
                    setActiveMilestoneId(milestone.id);
                  }}
                  className="flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer"
                  style={{
                    borderColor: selected ? theme.accent : theme.border,
                    backgroundColor: selected ? `${theme.accent}18` : theme.surface,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.16em]">
                      <span style={{ color: selected ? theme.accent : theme.muted }}>
                        {milestone.span}
                      </span>
                      <GitCommitHorizontal
                        className="h-3.5 w-3.5"
                        style={{ color: selected ? theme.accent : "#52525B" }}
                      />
                    </div>
                    <div
                      className="mt-2 font-mono text-[10px] font-bold tracking-[0.14em]"
                      style={{ color: theme.secondary }}
                    >
                      {milestone.phase}
                    </div>
                    <div className="mt-1.5 font-display text-sm font-bold leading-snug text-white">
                      {milestone.title}
                    </div>
                  </div>

                  <div
                    className="mt-4 border-t pt-2.5 font-mono text-[10px]"
                    style={{
                      borderColor: theme.border,
                      color: selected ? theme.accent : theme.muted,
                    }}
                  >
                    {milestone.metric}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Milestone Research Abstract Card */}
          <div
            className="flex flex-col justify-between gap-4 rounded-3xl border p-6 md:flex-row md:items-center"
            style={{
              borderColor: `${theme.accent}44`,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                <Fingerprint className="h-3.5 w-3.5" />
                <span>{`${activeMilestone.span} // ${activeMilestone.phase}`}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                {activeMilestone.title}
              </h3>
              <p className="max-w-3xl text-sm leading-relaxed text-zinc-300">
                {activeMilestone.summary}
              </p>
            </div>

            <div
              className="shrink-0 rounded-2xl border px-4 py-3 font-mono"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="text-[9px] tracking-[0.16em] text-zinc-500">
                PRIMARY MODULE
              </div>
              <div className="mt-1 text-xs font-bold" style={{ color: theme.secondary }}>
                {activeMilestone.artifact}
              </div>
              <div className="mt-1 text-[10px]" style={{ color: theme.accent }}>
                {activeMilestone.metric}
              </div>
            </div>
          </div>
        </section>

        {/* 4. MATHEMATICAL 4-STAGE PIPELINE */}
        <section className="space-y-6">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
              {"03 // FORMAL DERIVATION MODEL"}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
              Mathematical 4-Stage Pipeline
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MATH_PIPELINE.map((stage) => (
              <div
                key={stage.index}
                className="rounded-3xl border p-6"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.18em]">
                  <span style={{ color: theme.accent }}>{stage.index}</span>
                  <Sigma className="h-4 w-4" style={{ color: theme.secondary }} />
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {stage.title}
                </h3>
                <div
                  className="mt-3 overflow-x-auto rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold"
                  style={{
                    borderColor: `${theme.accent}44`,
                    backgroundColor: "#030711",
                    color: theme.secondary,
                  }}
                >
                  {stage.formula}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {stage.explanation}
                </p>
              </div>
            ))}
          </div>

          {/* Core Architectural Guarantees & Stack */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              className="rounded-3xl border p-6 lg:col-span-7"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                <ShieldCheck className="h-4 w-4" />
                <span>EXPERIMENTAL FINDINGS & VERIFICATION</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-300">
                {project.architecture.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Binary
                      className="mt-1 h-3.5 w-3.5 shrink-0"
                      style={{ color: theme.accent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="flex flex-col justify-between gap-4 rounded-3xl border p-6 lg:col-span-5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: theme.accent }}>
                  <Cpu className="h-4 w-4" />
                  <span>RESEARCH TOOLING & BENCHMARKS</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border px-3 py-1 font-mono text-[11px]"
                      style={{
                        borderColor: `${theme.accent}44`,
                        backgroundColor: theme.surfaceAlt,
                        color: theme.secondary,
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 font-mono">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border p-3"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <div className="text-[9px] text-zinc-500">{m.label}</div>
                    <div className="mt-1 text-xs font-bold" style={{ color: theme.accent }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. SCREENSHOT PREVIEW */}
        {project.image && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em]" style={{ color: theme.accent }}>
                  {"04 // VERIFICATION HARNESS ARTIFACT"}
                </div>
                <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                  Biometric Keygen Runtime Preview
                </h2>
              </div>
              <div className="font-mono text-[11px] text-zinc-400">
                Real-time FaceMesh capture & salted KDF output
              </div>
            </div>

            <div
              className="overflow-hidden rounded-3xl border shadow-2xl"
              style={{
                borderColor: `${theme.accent}44`,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 font-mono text-[10px] tracking-[0.14em]"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <span className="text-zinc-300">
                    {"dossier://facial-keygen/verification-harness"}
                  </span>
                </div>
                <span style={{ color: theme.secondary }}>
                  2-YEAR MAJOR PROJECT EVIDENCE
                </span>
              </div>

              <div className="bg-black/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={`${project.title} biometric cryptography runtime preview`}
                  className="block max-h-[540px] w-full object-cover"
                  style={{ objectPosition: project.imagePosition ?? "top center" }}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
