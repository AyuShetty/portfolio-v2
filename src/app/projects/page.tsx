import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Car,
  Compass,
  Cpu,
  Fingerprint,
  Hand,
  Radio,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { PROJECTS, WIP_PROJECTS, type ProjectArtifact } from "@/data/projects";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollNextPortal } from "@/components/ScrollNextPortal";

export const metadata: Metadata = {
  title: "Shipped Artifacts & Work In Progress",
  description:
    "Prioritized engineering case studies and active builds by Ayush Shetty.",
};

function ProjectCardSignature({ project }: { project: ProjectArtifact }) {
  switch (project.id) {
    case "job-apply-pilot":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C89B6E]/35 bg-[#15120E] px-3 py-2 font-mono text-[10px] text-[#D6B48C]">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" />
            <span>CDP AUTOPILOT · 5+ PORTALS</span>
          </span>
          <span className="text-emerald-300">RECLAIM TIME</span>
        </div>
      );
    case "facial-keygen":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#F4F1EA]/30 bg-[#141418] px-3 py-2 font-mono text-[10px] text-[#F4F1EA]">
          <span className="inline-flex items-center gap-1.5">
            <Fingerprint className="h-3.5 w-3.5 text-[#D6B48C]" />
            <span>2-YEAR MAJOR PROJECT</span>
          </span>
          <span className="text-[#D6B48C]">SHA-256 KDF</span>
        </div>
      );
    case "avarch-tenure":
      return (
        <div className="mt-4 flex flex-wrap items-center gap-1.5 font-mono text-[9px]">
          {["EIPsInsight v2/v4", "Eth.Ed Academy", "EtherWorld iOS"].map(
            (item) => (
              <span
                key={item}
                className="rounded-md border border-white/12 bg-[#141418] px-2 py-1 text-zinc-300"
              >
                {item}
              </span>
            )
          )}
        </div>
      );
    case "airgesture":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/12 bg-[#121216] px-3 py-2 font-mono text-[10px] text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <Hand className="h-3.5 w-3.5 text-[#D6B48C]" />
            <span>21-KEYPOINT CLASSROOM HCI</span>
          </span>
          <span className="text-zinc-400">LECTURER REQ</span>
        </div>
      );
    case "local-ai-infrastructure":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C89B6E]/30 bg-[#131110] px-3 py-2 font-mono text-[10px] text-[#D6B48C]">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5" />
            <span>MCP SSE BUS :8001</span>
          </span>
          <span className="text-zinc-400">FIRST AI ORCHESTRATION</span>
        </div>
      );
    case "agentip":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C89B6E]/35 bg-[#15120E] px-3 py-2 font-mono text-[10px] text-[#D6B48C]">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5" />
            <span>HTTP 402 → BASE L2 USDC</span>
          </span>
          <span className="text-zinc-400">HACKATHON</span>
        </div>
      );
    case "customised-tutors":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#C89B6E]/40 bg-[#17130F] px-3 py-2 font-mono text-[10px] text-[#F4F1EA]">
          <span className="inline-flex items-center gap-1.5">
            <Bot className="h-3.5 w-3.5 text-[#C89B6E]" />
            <span>TEXTBOOK RAG · WEB + TG</span>
          </span>
          <span className="font-bold text-[#D6B48C]">CUSTOM BOT</span>
        </div>
      );
    case "diecast-hotwheels-market":
      return (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/12 bg-[#121216] px-3 py-2 font-mono text-[10px] text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <Car className="h-3.5 w-3.5 text-[#D6B48C]" />
            <span>1:64 CLIENT BLUEPRINT</span>
          </span>
          <span className="text-zinc-400">ASP.NET + SQL</span>
        </div>
      );
    default:
      return null;
  }
}

export default function ProjectsIndexPage() {
  const firstProject = PROJECTS[0];

  return (
    <SmoothScroll>
      <MagneticCursor />
      <main className="min-h-screen overflow-x-hidden bg-[#09090B] px-5 py-12 text-[#F4F1EA] md:px-10 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-8">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/#act-03"
                  data-cursor="BACK"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111114] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:border-[#C89B6E] hover:text-[#D6B48C]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>3D CORRIDOR</span>
                </Link>
                <Link
                  href="/about"
                  data-cursor="ABOUT"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111114] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:border-white/30 hover:text-[#F4F1EA]"
                >
                  <span>ABOUT ARCHIVE</span>
                </Link>
              </div>
              <div className="flex items-center gap-2 pt-2 font-mono text-[11px] tracking-[0.24em] text-[#D6B48C]">
                <Compass className="h-3.5 w-3.5" />
                <span>
                  ARTIFACT ARCHIVE // {PROJECTS.length + 1} SHIPPED +{" "}
                  {WIP_PROJECTS.length} ACTIVE
                </span>
              </div>
              <h1 className="font-display text-4xl font-extrabold uppercase tracking-[-0.04em] sm:text-6xl">
                SHIPPED{" "}
                <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                  Projects
                </span>
              </h1>
            </div>
          </div>

          {/* Prioritized Shipped Artifacts */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECTS.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                data-cursor="OPEN"
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#0E0E12] transition-all hover:-translate-y-0.5 hover:border-[#C89B6E]/80 ${
                  project.featuredBadge
                    ? "border-[#C89B6E]/45 shadow-[0_14px_40px_rgba(200,155,110,0.08)]"
                    : "border-white/10"
                }`}
              >
                {project.image && (
                  <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.image}
                      alt={project.title}
                      style={{ objectPosition: project.imagePosition ?? "center" }}
                      className="h-full w-full object-cover brightness-[0.8] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-x-4 top-3 flex items-center justify-between font-mono text-[9px] tracking-[0.2em]">
                      <span className="rounded border border-[#C89B6E]/35 bg-[#09090B]/90 px-2 py-0.5 text-[#D6B48C]">
                        {`${project.index} // ${project.year}`}
                      </span>
                      {project.featuredBadge ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#C89B6E]/60 bg-[#1B1510]/95 px-2 py-0.5 text-[#F4F1EA]">
                          <Sparkles className="h-2.5 w-2.5 text-[#C89B6E]" />
                          {project.featuredBadge}
                        </span>
                      ) : (
                        <span className="rounded border border-white/10 bg-[#09090B]/90 px-2 py-0.5 text-zinc-300">
                          {project.categoryGroup}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                      {project.category}
                    </div>
                    <h2 className="mt-1 flex items-center justify-between gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[#F4F1EA] group-hover:text-[#D6B48C]">
                      <span>{project.title}</span>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-[#C89B6E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {project.tagline}
                    </p>
                    <ProjectCardSignature project={project} />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-4">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-[#141418] px-2.5 py-0.5 font-mono text-[9px] tracking-[0.1em] text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}

            {/* Sankalpa BDA Gunjuru (Live external deployment, no individual /projects/[id] page) */}
            <a
              href="https://bda-sankalpa-gunjur.ayushetty.me"
              target="_blank"
              rel="noreferrer"
              data-cursor="LIVE"
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0E0E12] transition-all hover:-translate-y-0.5 hover:border-[#C89B6E]/80"
            >
              <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sankalpa-og.png"
                  alt="Sankalpa BDA Gunjuru"
                  className="h-full w-full object-cover brightness-[0.82] transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-4 top-3 flex items-center justify-between font-mono text-[9px] tracking-[0.2em]">
                  <span className="rounded border border-[#C89B6E]/35 bg-[#09090B]/90 px-2 py-0.5 text-[#D6B48C]">
                    {"09 // 2026"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded border border-emerald-400/35 bg-[#09090B]/90 px-2 py-0.5 text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    LIVE PROD
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="font-mono text-[9px] tracking-[0.18em] text-zinc-400">
                    CIVIC PLATFORM // WORK REVIEW
                  </div>
                  <h2 className="mt-1 flex items-center justify-between gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[#F4F1EA] group-hover:text-[#D6B48C]">
                    <span>Sankalpa BDA Gunjuru</span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-[#C89B6E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Live civic infrastructure work review tracker for BDA Gunjuru with strict RBAC and PostgreSQL serverless APIs.
                  </p>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/12 bg-[#121216] px-3 py-2 font-mono text-[10px] text-zinc-300">
                    <span>STRICT RBAC · POSTGRESQL</span>
                    <span className="text-[#D6B48C]">EXTERNAL LIVE SITE</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-4">
                  {["JavaScript", "PostgreSQL", "Vercel Serverless", "RBAC"].map(
                    (tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-[#141418] px-2.5 py-0.5 font-mono text-[9px] tracking-[0.1em] text-zinc-300"
                      >
                        {tech}
                      </span>
                    )
                  )}
                </div>
              </div>
            </a>
          </div>

          {/* Work In Progress Section */}
          <section className="mt-16 border-t border-white/[0.08] pt-12">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-amber-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>WORK IN PROGRESS // ACTIVE R&amp;D</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-[#F4F1EA] sm:text-4xl">
              CURRENTLY{" "}
              <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                Building
              </span>
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {WIP_PROJECTS.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  data-cursor="OPEN"
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C89B6E]/30 bg-[#0E0E12] transition-all hover:-translate-y-0.5 hover:border-[#C89B6E]"
                >
                  {project.image && (
                    <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.image}
                        alt={project.title}
                        style={{ objectPosition: project.imagePosition ?? "top center" }}
                        className="h-full w-full object-cover brightness-[0.85] transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em]">
                      <span className="text-[#D6B48C]">
                        {`${project.index} // ${project.year}`}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[9px] text-amber-300">
                        {project.id === "tracegrid" ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <Radio className="h-3 w-3" />
                        )}
                        IN PROGRESS
                      </span>
                    </div>
                    <h3 className="mt-3 flex items-center justify-between gap-2 font-display text-2xl font-extrabold uppercase text-[#F4F1EA] group-hover:text-[#D6B48C]">
                      <span>{project.title}</span>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-[#C89B6E]" />
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-4">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-white/10 bg-[#141418] px-2.5 py-0.5 font-mono text-[9px] tracking-[0.1em] text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Journey Continuation Portal -> 01 Job Apply Pilot */}
          {firstProject && (
            <section className="mt-16 border-t border-white/[0.08] pt-10">
              <ScrollNextPortal
                href={`/projects/${firstProject.id}`}
                eyebrow="BEGIN CASE STUDY JOURNEY // ARTIFACT 01"
                title={firstProject.title}
                subtitle={firstProject.tagline}
                ctaLabel="START AT 01"
              />
            </section>
          )}
        </div>
      </main>
    </SmoothScroll>
  );
}
