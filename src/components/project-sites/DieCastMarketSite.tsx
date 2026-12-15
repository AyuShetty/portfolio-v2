"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  Database,
  ExternalLink,
  FolderGit2,
  Gauge,
  KeyRound,
  Layers,
  ShieldCheck,
  Table2,
  Wrench,
} from "lucide-react";
import type { ProjectArtifact } from "@/data/projects";
import type { ProjectTheme } from "@/lib/projectThemes";
import { audioEngine } from "@/lib/audio";

interface DieCastMarketSiteProps {
  project: ProjectArtifact;
  theme: ProjectTheme;
}

type RarityTierCode = "STH" | "RLC" | "TT";

interface RarityTierSpec {
  code: RarityTierCode;
  name: string;
  classification: string;
  rarityIndex: number;
  paintAndWheels: string;
  chassisSpec: string;
  stockGuard: string;
  indexStrategy: string;
  sampleCasting: string;
  sqlPreview: string;
}

const RARITY_TIERS: RarityTierSpec[] = [
  {
    code: "STH",
    name: "Super Treasure Hunt",
    classification: "CHASE MAINLINE // ULTRA-LOW ALLOCATION",
    rarityIndex: 98,
    paintAndWheels: "Spectraflame Lacquer + Real Riders Rubber Tires",
    chassisSpec: "Die-Cast Metal Body / Blister Card TH Tampo",
    stockGuard: "SERIALIZED LOT LOCK (MAX 1 PER ORDER)",
    indexStrategy: "IX_DieCastModels_RarityTier_Year DESC",
    sampleCasting: "1971 Porsche 911 // Gulf Spectraflame",
    sqlPreview:
      "SELECT TOP 12 ModelId, CastingName, UnitPrice, StockCount FROM dbo.DieCastModels WHERE RarityTier = 'STH' AND StockCount > 0 ORDER BY ReleaseYear DESC;",
  },
  {
    code: "RLC",
    name: "Red Line Club",
    classification: "COLLECTOR EDITION // NUMBERED HOLOGRAM",
    rarityIndex: 95,
    paintAndWheels: "Mirror Chrome / Spectraflame + Neo-Classics / Real Riders",
    chassisSpec: "Metal/Metal Chassis + Opening Hood / Acrylic Case",
    stockGuard: "STRICT ROWVERSION CONCURRENCY GUARD",
    indexStrategy: "IX_DieCastModels_SeriesCode_SerialNo",
    sampleCasting: "Nissan Skyline GT-R R34 // Championship Red",
    sqlPreview:
      "SELECT ModelId, CastingName, SerialRange, UnitPrice FROM dbo.DieCastModels WHERE RarityTier = 'RLC' AND IsCollectorVerified = 1 ORDER BY RarityIndex DESC;",
  },
  {
    code: "TT",
    name: "Team Transport",
    classification: "CAR CULTURE // HAULER + 1:64 RACE RIG",
    rarityIndex: 84,
    paintAndWheels: "Premium Enamel Livery + Real Riders Two-Piece",
    chassisSpec: "Full Metal Hauler Bed + Matching 1:64 Race Car",
    stockGuard: "BUNDLE SKU ATOMIC INVENTORY DECREMENT",
    indexStrategy: "IX_DieCastModels_Collection_Category",
    sampleCasting: "Porsche 962 + Sakura Sprinter Hauler",
    sqlPreview:
      "SELECT ModelId, CastingName, HaulerModel, StockCount FROM dbo.DieCastModels WHERE RarityTier = 'TT' AND StockCount >= @RequestedQty;",
  },
];

interface SchemaTableCard {
  tableName: string;
  role: string;
  columns: { name: string; type: string; keyTag?: string }[];
  migrationNote: string;
}

const SCHEMA_TABLES: SchemaTableCard[] = [
  {
    tableName: "dbo.DieCastModels",
    role: "Indexed SKU & Rarity Catalog",
    columns: [
      { name: "ModelId", type: "INT IDENTITY", keyTag: "PK" },
      { name: "CastingName", type: "NVARCHAR(140)" },
      { name: "RarityTier", type: "CHAR(3)", keyTag: "IX" },
      { name: "RarityIndex", type: "TINYINT" },
      { name: "StockCount", type: "INT" },
      { name: "UnitPrice", type: "DECIMAL(10,2)" },
    ],
    migrationNote: "Filtered non-clustered index on RarityTier + StockCount",
  },
  {
    tableName: "dbo.GarageCarts",
    role: "Persistent Session Garage",
    columns: [
      { name: "CartId", type: "UNIQUEIDENTIFIER", keyTag: "PK" },
      { name: "CollectorId", type: "NVARCHAR(64)", keyTag: "FK" },
      { name: "UpdatedUtc", type: "DATETIME2" },
      { name: "RowVersion", type: "ROWVERSION", keyTag: "CC" },
    ],
    migrationNote: "Optimistic concurrency token guards simultaneous checkouts",
  },
  {
    tableName: "dbo.CartLineItems",
    role: "Normalized Cart Join Entity",
    columns: [
      { name: "LineItemId", type: "INT IDENTITY", keyTag: "PK" },
      { name: "CartId", type: "UNIQUEIDENTIFIER", keyTag: "FK" },
      { name: "ModelId", type: "INT", keyTag: "FK" },
      { name: "Quantity", type: "INT" },
      { name: "LockedUnitPrice", type: "DECIMAL(10,2)" },
    ],
    migrationNote: "Composite FK cascades with stock reservation validation",
  },
  {
    tableName: "dbo.CollectorOrders",
    role: "Transactional Checkout Ledger",
    columns: [
      { name: "OrderId", type: "INT IDENTITY", keyTag: "PK" },
      { name: "CollectorId", type: "NVARCHAR(64)", keyTag: "FK" },
      { name: "TotalAmount", type: "DECIMAL(10,2)" },
      { name: "OrderStatus", type: "NVARCHAR(32)" },
      { name: "ApprovedByRole", type: "NVARCHAR(32)", keyTag: "RBAC" },
    ],
    migrationNote: "Wrapped in EF Core IDbContextTransaction with RBAC audit",
  },
];

export function DieCastMarketSite({
  project,
  theme,
}: DieCastMarketSiteProps) {
  const [selectedTierCode, setSelectedTierCode] = useState<RarityTierCode>("STH");

  const activeTier =
    RARITY_TIERS.find((t) => t.code === selectedTierCode) ?? RARITY_TIERS[0];

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Track Crimson Diagonal Telemetry Backdrop */}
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

      <div className="relative z-10 mx-auto max-w-6xl space-y-14 px-5 py-10 md:px-10 md:py-16">
        {/* ---------------------------------------------------------------- */}
        {/* 1. GARAGE TELEMETRY HEADER                                       */}
        {/* ---------------------------------------------------------------- */}
        <section
          className="relative overflow-hidden rounded-3xl border p-7 sm:p-10 md:p-12"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            boxShadow: "0 28px 80px -36px rgba(239, 68, 68, 0.3)",
          }}
        >
          {/* Racing Strip Top Accent */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1"
            style={{
              background: `linear-gradient(90deg, ${theme.accent}, ${theme.secondary}, transparent)`,
            }}
          />

          <div className="space-y-7">
            {/* Paddock Telemetry Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 font-mono text-[10px] tracking-[0.2em]"
              style={{ borderColor: theme.border }}
            >
              <div className="flex items-center gap-2.5" style={{ color: theme.secondary }}>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>{`PADDOCK SPEC SHEET // ${project.index} // SCALE 1:64`}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.metrics.map((metric) => (
                  <span
                    key={metric.label}
                    className="rounded-md border px-2.5 py-1 text-[9px] tracking-[0.16em]"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.text,
                    }}
                  >
                    {`${metric.label}: ${metric.value}`}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="space-y-4 lg:col-span-8">
                <div
                  className="font-mono text-[11px] tracking-[0.18em]"
                  style={{ color: theme.accent }}
                >
                  {project.category}
                </div>
                <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] sm:text-6xl">
                  {project.title}
                </h1>
                <p
                  className="max-w-2xl font-serif text-xl italic leading-snug sm:text-2xl"
                  style={{ color: theme.secondary }}
                >
                  {project.tagline}
                </p>
                <p
                  className="max-w-2xl text-sm leading-relaxed sm:text-base"
                  style={{ color: theme.muted }}
                >
                  {project.description}
                </p>
              </div>

              {/* Action Links to Live Demo & Source Repo */}
              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-mono text-xs font-bold tracking-[0.16em] text-[#120607] transition-transform hover:scale-[1.02] lg:w-auto"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>OPEN LIVE GARAGE DEMO</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    onClick={() => audioEngine.playClickHarmonic()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] transition-colors hover:text-white lg:w-auto"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                      color: theme.secondary,
                    }}
                  >
                    <FolderGit2 className="h-4 w-4" style={{ color: theme.accent }} />
                    <span>VIEW GITHUB BLUEPRINT</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Drivetrain / Architecture Flow */}
            <div
              className="flex flex-wrap items-center gap-2 border-t pt-5 font-mono text-[10px] tracking-[0.14em]"
              style={{ borderColor: theme.border }}
            >
              {project.archFlow.map((stage, idx) => (
                <div key={stage} className="flex items-center gap-2">
                  <span
                    className="rounded-md border px-3 py-1.5"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.bg,
                      color: theme.text,
                    }}
                  >
                    {stage}
                  </span>
                  {idx < project.archFlow.length - 1 && (
                    <ArrowRight
                      className="h-3.5 w-3.5"
                      style={{ color: theme.accent }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 2. INTERACTIVE STH / RLC / TT RARITY-TIER SPEC SHEET             */}
        {/* ---------------------------------------------------------------- */}
        <section
          className="rounded-3xl border p-6 sm:p-9"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surfaceAlt,
          }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-b pb-5"
            style={{ borderColor: theme.border }}
          >
            <div className="space-y-1">
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
                style={{ color: theme.accent }}
              >
                <Gauge className="h-4 w-4" />
                <span>{"RARITY TELEMETRY // SELECT COLLECTOR TIER"}</span>
              </div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                1:64 Paddock Spec Readout
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {RARITY_TIERS.map((tier) => {
                const active = tier.code === activeTier.code;
                return (
                  <button
                    key={tier.code}
                    type="button"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setSelectedTierCode(tier.code);
                    }}
                    className="rounded-xl border px-4 py-2 font-mono text-xs font-bold tracking-[0.16em] transition-all cursor-pointer"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      backgroundColor: active ? theme.accent : theme.surface,
                      color: active ? "#120607" : theme.secondary,
                    }}
                  >
                    {tier.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Spec Readout Panel */}
            <div
              className="space-y-5 rounded-2xl border p-6 lg:col-span-7"
              style={{ borderColor: theme.border, backgroundColor: theme.surface }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div
                    className="font-mono text-[10px] tracking-[0.18em]"
                    style={{ color: theme.accent }}
                  >
                    {activeTier.classification}
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-extrabold uppercase sm:text-3xl">
                    {activeTier.name}
                  </h3>
                </div>

                <div className="text-right font-mono">
                  <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                    RARITY INDEX
                  </div>
                  <div className="text-3xl font-bold tabular-nums" style={{ color: theme.accent }}>
                    {`${activeTier.rarityIndex}/100`}
                  </div>
                </div>
              </div>

              {/* Rarity Gauge Bar */}
              <div className="space-y-1.5">
                <div
                  className="h-2.5 w-full overflow-hidden rounded-full border"
                  style={{ borderColor: theme.border, backgroundColor: theme.bg }}
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${activeTier.rarityIndex}%`,
                      backgroundColor: theme.accent,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className="rounded-xl border p-3.5"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <div className="font-mono text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                    FINISH &amp; WHEELS
                  </div>
                  <div className="mt-1 text-xs font-medium leading-relaxed" style={{ color: theme.text }}>
                    {activeTier.paintAndWheels}
                  </div>
                </div>

                <div
                  className="rounded-xl border p-3.5"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <div className="font-mono text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                    CHASSIS HARDWARE
                  </div>
                  <div className="mt-1 text-xs font-medium leading-relaxed" style={{ color: theme.text }}>
                    {activeTier.chassisSpec}
                  </div>
                </div>

                <div
                  className="rounded-xl border p-3.5"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <div className="font-mono text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                    STOCK GUARD RULE
                  </div>
                  <div className="mt-1 font-mono text-[11px] font-semibold" style={{ color: theme.secondary }}>
                    {activeTier.stockGuard}
                  </div>
                </div>

                <div
                  className="rounded-xl border p-3.5"
                  style={{ borderColor: theme.border, backgroundColor: theme.surfaceAlt }}
                >
                  <div className="font-mono text-[9px] tracking-[0.16em]" style={{ color: theme.muted }}>
                    SQL INDEX PATH
                  </div>
                  <div className="mt-1 font-mono text-[11px]" style={{ color: theme.secondary }}>
                    {activeTier.indexStrategy}
                  </div>
                </div>
              </div>
            </div>

            {/* Live SQL Query & Featured Lot */}
            <div
              className="flex flex-col justify-between gap-4 rounded-2xl border p-6 font-mono lg:col-span-5"
              style={{ borderColor: theme.border, backgroundColor: theme.bg }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] tracking-[0.18em]">
                  <span style={{ color: theme.accent }}>
                    {`SQL SERVER QUERY :: TIER ${activeTier.code}`}
                  </span>
                  <Car className="h-4 w-4" style={{ color: theme.secondary }} />
                </div>

                <div
                  className="rounded-xl border p-4 text-[11px] leading-relaxed"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.secondary,
                  }}
                >
                  {activeTier.sqlPreview}
                </div>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{ borderColor: theme.border, backgroundColor: theme.surface }}
              >
                <div className="text-[9px] tracking-[0.18em]" style={{ color: theme.muted }}>
                  REFERENCE PADDOCK LOT
                </div>
                <div className="mt-1 text-sm font-bold" style={{ color: theme.text }}>
                  {activeTier.sampleCasting}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 3. BLUEPRINT ADAPTED TO CLIENT'S PREFERRED STACK STORY           */}
        {/* ---------------------------------------------------------------- */}
        <section
          className="grid grid-cols-1 gap-6 rounded-3xl border p-7 sm:p-10 lg:grid-cols-12"
          style={{ borderColor: theme.border, backgroundColor: theme.surface }}
        >
          <div className="space-y-4 lg:col-span-5">
            <div
              className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>{"ENGINEERING STORY // ARCHITECTURE FIRST"}</span>
            </div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight tracking-tight sm:text-3xl">
              Blueprint Adapted to Client&apos;s Preferred Stack
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
              Before committing to the client&apos;s final production stack, this
              full-stack ASP.NET Core MVC and SQL Server implementation served as the
              reference blueprint. It validated every domain invariant: rarity-tier
              indexing, optimistic cart concurrency, RBAC inventory mutations, and
              atomic order checkout.
            </p>
            <div
              className="rounded-2xl border p-4 font-mono text-xs"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surfaceAlt,
                color: theme.secondary,
              }}
            >
              {project.storyNote ??
                "Served as the core architectural blueprint before migrating into the client's preferred production stack."}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {project.architecture.map((point, index) => (
              <div
                key={point}
                className="flex flex-col justify-between rounded-2xl border p-5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em]">
                  <span style={{ color: theme.accent }}>{`INVARIANT 0${index + 1}`}</span>
                  {index % 2 === 0 ? (
                    <Layers className="h-3.5 w-3.5" style={{ color: theme.secondary }} />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" style={{ color: theme.secondary }} />
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.text }}>
                  {point}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 4. RELATIONAL SQL SERVER / EF CORE SCHEMA CARDS                  */}
        {/* ---------------------------------------------------------------- */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div
                className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em]"
                style={{ color: theme.accent }}
              >
                <Database className="h-3.5 w-3.5" />
                <span>{"RELATIONAL SCHEMA // SQL SERVER + EF CORE"}</span>
              </div>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                Normalized Garage Data Model
              </h2>
            </div>
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.15em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.secondary,
              }}
            >
              <KeyRound className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>CODE-FIRST MIGRATIONS + RBAC GUARDS</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {SCHEMA_TABLES.map((table) => (
              <article
                key={table.tableName}
                className="flex flex-col justify-between rounded-2xl border p-5"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <div>
                  <div
                    className="flex items-center justify-between gap-3 border-b pb-3"
                    style={{ borderColor: theme.border }}
                  >
                    <div className="flex items-center gap-2 font-mono text-sm font-bold">
                      <Table2 className="h-4 w-4" style={{ color: theme.accent }} />
                      <span style={{ color: theme.text }}>{table.tableName}</span>
                    </div>
                    <span
                      className="font-mono text-[10px] tracking-[0.14em]"
                      style={{ color: theme.secondary }}
                    >
                      {table.role}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 font-mono text-xs">
                    {table.columns.map((col) => (
                      <div
                        key={col.name}
                        className="flex items-center justify-between rounded-lg border px-3 py-1.5"
                        style={{
                          borderColor: "rgba(255,255,255,0.06)",
                          backgroundColor: theme.surfaceAlt,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          {col.keyTag ? (
                            <span
                              className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                              style={{
                                backgroundColor: `${theme.accent}28`,
                                color: theme.accent,
                              }}
                            >
                              {col.keyTag}
                            </span>
                          ) : (
                            <span className="w-6 text-center text-[9px]" style={{ color: theme.muted }}>
                              -
                            </span>
                          )}
                          <span style={{ color: theme.text }}>{col.name}</span>
                        </div>
                        <span className="text-[10px]" style={{ color: theme.muted }}>
                          {col.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-4 border-t pt-3 font-mono text-[10px]"
                  style={{ borderColor: theme.border, color: theme.muted }}
                >
                  {table.migrationNote}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 5. SCREENSHOT PREVIEW & REPO / LIVE LINKS FOOTER                 */}
        {/* ---------------------------------------------------------------- */}
        {project.image && (
          <section
            className="overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceAlt,
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 font-mono text-[10px] tracking-[0.16em]"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.surface,
                color: theme.secondary,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>{"GARAGE TELEMETRY VIEWPORT // LIVE BUILD PREVIEW"}</span>
              </div>
              <span style={{ color: theme.muted }}>1:64 MARKETPLACE UI</span>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#120607]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={`${project.title} marketplace preview`}
                className="h-full w-full object-cover"
                style={{ objectPosition: project.imagePosition ?? "top center" }}
              />
            </div>
          </section>
        )}

        <section
          className="flex flex-col justify-between gap-6 rounded-3xl border p-7 sm:flex-row sm:items-center sm:p-9"
          style={{
            borderColor: `${theme.accent}55`,
            backgroundColor: theme.surface,
          }}
        >
          <div className="space-y-2.5">
            <div
              className="font-mono text-[10px] tracking-[0.2em]"
              style={{ color: theme.accent }}
            >
              {"DEPLOYMENT & SOURCE // BLUEPRINT ARTIFACTS"}
            </div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight">
              Inspect The Live Garage Or Source Code
            </h2>
            <div className="flex flex-wrap gap-2 pt-1">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border px-2.5 py-1 font-mono text-[10px]"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: theme.surfaceAlt,
                    color: theme.secondary,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-bold tracking-[0.15em] text-[#120607] transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: theme.accent }}
              >
                <ExternalLink className="h-4 w-4" />
                <span>LIVE DEMO</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="OPEN"
                onClick={() => audioEngine.playClickHarmonic()}
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 font-mono text-xs font-semibold tracking-[0.15em] transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceAlt,
                  color: theme.secondary,
                }}
              >
                <FolderGit2 className="h-4 w-4" style={{ color: theme.accent }} />
                <span>GITHUB REPO</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
