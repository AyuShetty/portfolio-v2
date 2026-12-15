"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Construction,
  Droplets,
  ExternalLink,
  FolderGit2,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

export interface CityOsSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type TriageLayerKey = "Roadway" | "Drainage" | "Power Grid";

interface WardTriageSpec {
  layer: TriageLayerKey;
  code: string;
  wardName: string;
  wardCode: string;
  incidentTitle: string;
  location: string;
  severity: "CRITICAL" | "HIGH" | "ELEVATED";
  baseSlaSeconds: number;
  slaTargetHours: number;
  duplicateReports: number;
  department: string;
  inspector: string;
  crewUnit: string;
  verificationStandard: string;
  routingSteps: {
    step: string;
    owner: string;
    detail: string;
    eta: string;
  }[];
}

const WARD_TRIAGE_DATA: Record<TriageLayerKey, WardTriageSpec> = {
  Roadway: {
    layer: "Roadway",
    code: "RDW-114",
    wardName: "Indiranagar East",
    wardCode: "WARD-082",
    incidentTitle: "Arterial asphalt sinkhole & utility trench collapse",
    location: "100 Feet Rd Junction, Sector 4",
    severity: "CRITICAL",
    baseSlaSeconds: 14120,
    slaTargetHours: 4,
    duplicateReports: 19,
    department: "BBMP Road Infrastructure Cell",
    inspector: "R. Deshmukh (Zone-E)",
    crewUnit: "Milling & Hot-Mix Unit 07",
    verificationStandard: "Geo-locked compaction photo + laser level check",
    routingSteps: [
      {
        step: "01. Geo-Cluster",
        owner: "Citizen Intake API",
        detail: "Merged 19 citizen pins within 40m radius into single master ticket.",
        eta: "00m 12s",
      },
      {
        step: "02. Ward Triage",
        owner: "PostGIS Spatial Router",
        detail: "Flagged arterial traffic corridor; escalated priority to P1.",
        eta: "00m 45s",
      },
      {
        step: "03. Dept Dispatch",
        owner: "Road Infrastructure Cell",
        detail: "Assigned Hot-Mix Unit 07 with 4h contractor SLA lock.",
        eta: "04m 10s",
      },
      {
        step: "04. Field Proof",
        owner: "Inspector Verification",
        detail: "Requires before/after timestamped surface capture to close.",
        eta: "PENDING",
      },
    ],
  },
  Drainage: {
    layer: "Drainage",
    code: "DRN-209",
    wardName: "Koramangala Basin",
    wardCode: "WARD-151",
    incidentTitle: "Stormwater culvert silt choke & backflow risk",
    location: "80 Feet Rd Stormwater Drain #14",
    severity: "HIGH",
    baseSlaSeconds: 19840,
    slaTargetHours: 6,
    duplicateReports: 11,
    department: "Storm Water Drain (SWD) Division",
    inspector: "M. Kavitha (Hydro Ops)",
    crewUnit: "Hydro-Jet Desilting Rig 03",
    verificationStandard: "Flow-rate clearance video + grate seal audit",
    routingSteps: [
      {
        step: "01. Geo-Cluster",
        owner: "Citizen Intake API",
        detail: "Correlated 11 flood-watch alerts with watershed elevation mesh.",
        eta: "00m 18s",
      },
      {
        step: "02. Ward Triage",
        owner: "Flood-Zone Heuristic",
        detail: "Matched pre-monsoon bottleneck layer in Koramangala Basin.",
        eta: "01m 02s",
      },
      {
        step: "03. Dept Dispatch",
        owner: "SWD Division",
        detail: "Dispatched Hydro-Jet Rig 03 with 6h SLA compliance window.",
        eta: "06m 30s",
      },
      {
        step: "04. Field Proof",
        owner: "Inspector Verification",
        detail: "Post-desilting water velocity check + citizen feedback ping.",
        eta: "PENDING",
      },
    ],
  },
  "Power Grid": {
    layer: "Power Grid",
    code: "PWR-078",
    wardName: "Malleshwaram North",
    wardCode: "WARD-045",
    incidentTitle: "Feeder transformer phase imbalance & streetline arc",
    location: "18th Cross Feeder Pillar B-12",
    severity: "CRITICAL",
    baseSlaSeconds: 6950,
    slaTargetHours: 2,
    duplicateReports: 27,
    department: "BESCOM Grid Operations",
    inspector: "S. Kulkarni (Grid-N)",
    crewUnit: "Rapid Line Maintenance Van 11",
    verificationStandard: "Thermal load reading + live phase restoration log",
    routingSteps: [
      {
        step: "01. Geo-Cluster",
        owner: "Citizen Intake API",
        detail: "Aggregated 27 blackout reports onto Feeder Pillar B-12.",
        eta: "00m 08s",
      },
      {
        step: "02. Ward Triage",
        owner: "Grid Topology Router",
        detail: "Isolated single-feeder fault affecting 340 residential meters.",
        eta: "00m 29s",
      },
      {
        step: "03. Dept Dispatch",
        owner: "BESCOM Grid Operations",
        detail: "Routed Rapid Line Van 11 under strict 2h emergency SLA.",
        eta: "02m 15s",
      },
      {
        step: "04. Field Proof",
        owner: "Inspector Verification",
        detail: "Telemetry voltage parity confirmed before ledger closure.",
        eta: "PENDING",
      },
    ],
  },
};

function formatSlaCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CityOsSite({ project, theme }: CityOsSiteProps) {
  const [selectedLayer, setSelectedLayer] = useState<TriageLayerKey>("Roadway");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [dispatchedLayers, setDispatchedLayers] = useState<
    Record<TriageLayerKey, boolean>
  >({
    Roadway: false,
    Drainage: false,
    "Power Grid": false,
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const spec = WARD_TRIAGE_DATA[selectedLayer];
  const remainingSec = Math.max(120, spec.baseSlaSeconds - elapsedSec);
  const slaProgress = Math.min(
    96,
    Math.round(
      ((spec.slaTargetHours * 3600 - remainingSec) /
        (spec.slaTargetHours * 3600)) *
        100
    )
  );
  const crewConfirmed = dispatchedLayers[selectedLayer];

  const handleSelectLayer = (layer: TriageLayerKey) => {
    audioEngine.playClickHarmonic();
    setSelectedLayer(layer);
  };

  const handleDispatchAck = () => {
    audioEngine.playClickHarmonic();
    setDispatchedLayers((prev) => ({
      ...prev,
      [selectedLayer]: !prev[selectedLayer],
    }));
  };

  const layerIcons: Record<TriageLayerKey, typeof Construction> = {
    Roadway: Construction,
    Drainage: Droplets,
    "Power Grid": Zap,
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Concrete & Blueprint Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-85"
        style={{
          backgroundImage: theme.gridPattern,
          backgroundSize: theme.gridSize,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: theme.ambientGradient }}
      />

      {/* Municipal Command Center Top Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: theme.border,
          backgroundColor: `${theme.bg}EA`,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 md:px-10">
          <div className="flex items-center gap-2.5">
            <Link
              href="/#act-03"
              onClick={() => audioEngine.playClickHarmonic()}
              data-cursor="BACK"
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:text-white"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>PORTFOLIO</span>
            </Link>
            <Link
              href="/projects"
              onClick={() => audioEngine.playClickHarmonic()}
              data-cursor="OPEN"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:text-white"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <Layers className="h-3 w-3" style={{ color: theme.accent }} />
              <span>ALL ARTIFACTS</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.18em]">
            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-bold"
              style={{
                borderColor: `${theme.accent}66`,
                backgroundColor: `${theme.accent}18`,
                color: theme.secondary,
              }}
            >
              <span
                className="h-2 w-2 animate-pulse rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              WORK IN PROGRESS
            </span>
            <span className="hidden md:inline text-zinc-400">
              {`${theme.motifLabel} // ${project.index}`}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-12 px-5 py-10 md:px-10 md:py-14">
        {/* 1. Command Center Hero Header */}
        <section
          className="rounded-3xl border p-6 sm:p-10"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            boxShadow: `0 24px 80px -32px ${theme.accent}22`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.2em]">
              <span
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-bold"
                style={{
                  borderColor: theme.accent,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.accent,
                }}
              >
                <Radio className="h-3 w-3" />
                MUNICIPAL COMMAND CENTER
              </span>
              <span
                className="rounded-md border px-2.5 py-1 text-zinc-300"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                {`${project.index} // ${project.year}`}
              </span>
              <span className="rounded-md border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 font-bold text-amber-300">
                WORK IN PROGRESS
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-zinc-400">
              <Activity className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>CIVIC DISPATCH TELEMETRY: ACTIVE</span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.04em] sm:text-6xl">
                {project.title}
              </h1>
              <p
                className="max-w-2xl font-serif text-xl italic leading-snug sm:text-2xl"
                style={{ color: theme.secondary }}
              >
                {project.tagline}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-zinc-300"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <div className="grid w-full grid-cols-3 gap-2">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border p-3 font-mono"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <div className="text-[9px] tracking-[0.16em] text-zinc-500">
                      {metric.label}
                    </div>
                    <div
                      className="mt-1 text-xs font-bold"
                      style={{ color: theme.secondary }}
                    >
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex w-full flex-wrap gap-2.5 lg:justify-end">
                {project.liveUrl &&
                  (project.liveUrl.startsWith("/") ? (
                    <Link
                      href={project.liveUrl}
                      onClick={() => audioEngine.playClickHarmonic()}
                      data-cursor="OPEN"
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#050E10] transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>OPEN INTERACTIVE OPS BOARD</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => audioEngine.playClickHarmonic()}
                      data-cursor="OPEN"
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#050E10] transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: theme.accent }}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>OPEN LIVE COMMAND</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 font-mono text-[11px] tracking-[0.15em] text-zinc-200 transition-colors hover:text-white"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                    }}
                  >
                    <FolderGit2 className="h-4 w-4" />
                    <span>REPO</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Ward Triage Selector with Live SLA Timers & Department Routing Flow */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{`INTERACTIVE WARD TRIAGE // LIVE SLA DISPATCH`}</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                Infrastructure Layer &amp; Department Routing
              </h2>
            </div>

            {/* Layer Selector Tabs */}
            <div className="flex flex-wrap gap-2">
              {(["Roadway", "Drainage", "Power Grid"] as const).map((layer) => {
                const Icon = layerIcons[layer];
                const active = selectedLayer === layer;
                return (
                  <button
                    key={layer}
                    type="button"
                    data-cursor="SELECT"
                    onClick={() => handleSelectLayer(layer)}
                    className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-[11px] font-bold tracking-[0.14em] transition-all cursor-pointer"
                    style={
                      active
                        ? {
                            borderColor: theme.accent,
                            backgroundColor: theme.accent,
                            color: "#050E10",
                          }
                        : {
                            borderColor: theme.border,
                            backgroundColor: theme.surfaceAlt,
                            color: theme.muted,
                          }
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{layer.toUpperCase()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Triage Dispatch Telemetry + Live SLA Countdown */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div
              className="flex flex-col justify-between rounded-2xl border p-5 lg:col-span-5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
                  <span style={{ color: theme.accent }}>
                    {`${spec.code} // ${spec.wardCode}`}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-bold ${
                      spec.severity === "CRITICAL"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {spec.severity}
                  </span>
                </div>

                <div>
                  <div className="font-mono text-xs text-zinc-400">
                    {`${spec.wardName} — ${spec.location}`}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold leading-snug text-white">
                    {spec.incidentTitle}
                  </h3>
                </div>

                {/* Live SLA Countdown Box */}
                <div
                  className="rounded-xl border p-4 font-mono"
                  style={{
                    borderColor: `${theme.accent}44`,
                    backgroundColor: theme.bg,
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                      LIVE SLA COUNTDOWN
                    </span>
                    <span style={{ color: theme.secondary }}>
                      {`TARGET: ${spec.slaTargetHours}H`}
                    </span>
                  </div>

                  <div
                    className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight"
                    style={{ color: theme.accent }}
                  >
                    {formatSlaCountdown(remainingSec)}
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${slaProgress}%`,
                        backgroundColor: theme.accent,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400">
                    <span>{`${spec.duplicateReports} clustered citizen reports`}</span>
                    <span>{`${slaProgress}% window elapsed`}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t pt-4 font-mono text-xs" style={{ borderColor: theme.border }}>
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500">DEPARTMENT</span>
                  <span className="text-right font-semibold">{spec.department}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500">INSPECTOR</span>
                  <span>{spec.inspector}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="text-zinc-500">DISPATCH UNIT</span>
                  <span style={{ color: theme.secondary }}>{spec.crewUnit}</span>
                </div>

                <button
                  type="button"
                  onClick={handleDispatchAck}
                  data-cursor="DISPATCH"
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.15em] transition-colors cursor-pointer"
                  style={
                    crewConfirmed
                      ? {
                          borderColor: theme.accent,
                          backgroundColor: `${theme.accent}22`,
                          color: theme.secondary,
                        }
                      : {
                          borderColor: theme.border,
                          backgroundColor: theme.surface,
                          color: theme.text,
                        }
                  }
                >
                  {crewConfirmed ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" style={{ color: theme.accent }} />
                      <span>CREW DISPATCH LOCKED &amp; LOGGED</span>
                    </>
                  ) : (
                    <>
                      <Truck className="h-4 w-4" style={{ color: theme.accent }} />
                      <span>ACKNOWLEDGE &amp; LOCK CREW DISPATCH</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Department Routing Flow */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-400">
                <span>AUTOMATED DEPARTMENT ROUTING FLOW</span>
                <span style={{ color: theme.secondary }}>
                  {crewConfirmed ? "FIELD CREW EN ROUTE" : "AWAITING DISPATCH LOCK"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {spec.routingSteps.map((node, index) => {
                  const isFinalPending = index === 3 && !crewConfirmed;
                  return (
                    <div
                      key={node.step}
                      className="relative flex flex-col justify-between rounded-2xl border p-4 transition-colors"
                      style={{
                        borderColor:
                          index === 2 && crewConfirmed
                            ? theme.accent
                            : theme.border,
                        backgroundColor: theme.surfaceAlt,
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em]">
                          <span
                            className="font-bold"
                            style={{ color: theme.accent }}
                          >
                            {node.step}
                          </span>
                          <span
                            className="rounded px-2 py-0.5 text-[9px]"
                            style={{
                              backgroundColor: isFinalPending
                                ? "rgba(245, 158, 11, 0.14)"
                                : `${theme.accent}1A`,
                              color: isFinalPending ? "#FCD34D" : theme.secondary,
                            }}
                          >
                            {index === 3 && crewConfirmed ? "DISPATCHED" : node.eta}
                          </span>
                        </div>
                        <div className="mt-2 text-sm font-bold text-white">
                          {node.owner}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {node.detail}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                        <ArrowRight className="h-3 w-3" style={{ color: theme.accent }} />
                        <span>
                          {index < 3
                            ? `HANDOFF TO STAGE 0${index + 2}`
                            : "PUBLIC LEDGER CLOSURE"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 font-mono text-xs"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="flex items-center gap-2 text-zinc-300">
                  <Camera className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                  <span>{`Closure Gate: ${spec.verificationStandard}`}</span>
                </div>
                <span className="text-[10px] tracking-[0.14em]" style={{ color: theme.secondary }}>
                  ZERO UNVERIFIED CLOSURES
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Mission Statement: Solving City-Wide Problems */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div
            className="rounded-3xl border p-6 sm:p-8 lg:col-span-7"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
            }}
          >
            <div
              className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{`CIVIC MISSION // URBAN ACCOUNTABILITY`}</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
              Solving City-Wide Problems
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              {project.description}
            </p>
            {project.storyNote && (
              <div
                className="mt-5 rounded-2xl border p-4 font-mono text-xs leading-relaxed text-zinc-300"
                style={{
                  borderColor: `${theme.accent}40`,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                {project.storyNote}
              </div>
            )}
          </div>

          {project.atAGlance && (
            <div className="flex flex-col gap-3 lg:col-span-5">
              {[
                { label: "01 // PROBLEM", text: project.atAGlance.problem },
                { label: "02 // SYSTEM FIX", text: project.atAGlance.solution },
                { label: "03 // WIP OUTCOME", text: project.atAGlance.outcome },
              ].map((card) => (
                <div
                  key={card.label}
                  className="flex-1 rounded-2xl border p-5"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surface,
                  }}
                >
                  <div
                    className="font-mono text-[10px] font-bold tracking-[0.18em]"
                    style={{ color: theme.accent }}
                  >
                    {card.label}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                    {card.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Command Screenshot Frame */}
        {project.image && (
          <section
            className="overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-zinc-400"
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
                <span className="text-zinc-200">
                  {`CITYOS TELEMETRY SNAPSHOT // ${project.image}`}
                </span>
              </div>
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  onClick={() => audioEngine.playClickHarmonic()}
                  className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-bold transition-opacity hover:opacity-85"
                  style={{
                    borderColor: `${theme.accent}66`,
                    color: theme.secondary,
                  }}
                >
                  <span>LAUNCH WORKBENCH</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#03090B]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} municipal command center preview`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        {/* 5. 4-Node Civic Pipeline & Footer Link */}
        <section
          className="rounded-3xl border p-6 sm:p-8"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: theme.border }}>
            <div>
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{`ARCHITECTURE // 4-NODE CIVIC PIPELINE`}</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight">
                End-to-End Resolution Ledger
              </h2>
            </div>

            <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
              {project.telemetryProof.systemArchitecture}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            {project.archFlow.map((stage, idx) => (
              <div
                key={stage}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em]">
                    <span style={{ color: theme.accent }}>{`NODE 0${idx + 1}`}</span>
                    {idx < project.archFlow.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-zinc-600 md:block" />
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold uppercase text-white">
                    {stage}
                  </h3>
                  {project.architecture[idx] && (
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                      {project.architecture[idx]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5"
            style={{
              borderColor: `${theme.accent}44`,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div className="space-y-1">
              <div className="font-mono text-[10px] tracking-[0.18em]" style={{ color: theme.accent }}>
                {project.telemetryProof.roleOwnership}
              </div>
              <div className="text-sm font-semibold text-zinc-200">
                {project.telemetryProof.measuredImpact}
              </div>
            </div>

            {project.liveUrl &&
              (project.liveUrl.startsWith("/") ? (
                <Link
                  href={project.liveUrl}
                  onClick={() => audioEngine.playClickHarmonic()}
                  data-cursor="LAUNCH"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#050E10] transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: theme.accent }}
                >
                  <span>ENTER CITYOS LIVE SHOWCASE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              ) : (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => audioEngine.playClickHarmonic()}
                  data-cursor="LAUNCH"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-[11px] font-bold tracking-[0.16em] text-[#050E10] transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: theme.accent }}
                >
                  <span>ENTER CITYOS LIVE SHOWCASE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}
