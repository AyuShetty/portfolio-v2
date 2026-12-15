import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { ALL_PROJECT_PAGES, type ProjectArtifact } from "@/data/projects";
import { getProjectTheme, type ProjectTheme } from "@/lib/projectThemes";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ProjectScrollChain } from "@/components/ProjectScrollChain";
import { JobApplyPilotSite } from "@/components/project-sites/JobApplyPilotSite";
import { FacialKeygenSite } from "@/components/project-sites/FacialKeygenSite";
import { AvarchTenureSite } from "@/components/project-sites/AvarchTenureSite";
import { AirGestureSite } from "@/components/project-sites/AirGestureSite";
import { LocalAiSite } from "@/components/project-sites/LocalAiSite";
import { AgenTipSite } from "@/components/project-sites/AgenTipSite";
import { CustomisedTutorsSite } from "@/components/project-sites/CustomisedTutorsSite";
import { DieCastMarketSite } from "@/components/project-sites/DieCastMarketSite";
import { CityOsSite } from "@/components/project-sites/CityOsSite";
import { TraceGridSite } from "@/components/project-sites/TraceGridSite";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return ALL_PROJECT_PAGES.map((project) => ({ id: project.id }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = ALL_PROJECT_PAGES.find((p) => p.id === id);

  if (!project) {
    return {
      title: "Project Not Found // Ayush Shetty",
    };
  }

  return {
    title: `${project.title} // Ayush Shetty`,
    description: project.tagline,
    openGraph: {
      title: `${project.title} — ${project.category}`,
      description: project.description,
      images: project.image ? [{ url: project.image }] : undefined,
    },
  };
}

function renderProjectMicrosite(project: ProjectArtifact, theme: ProjectTheme) {
  switch (project.id) {
    case "job-apply-pilot":
      return <JobApplyPilotSite project={project} theme={theme} />;
    case "facial-keygen":
      return <FacialKeygenSite project={project} theme={theme} />;
    case "avarch-tenure":
      return <AvarchTenureSite project={project} theme={theme} />;
    case "airgesture":
      return <AirGestureSite project={project} theme={theme} />;
    case "local-ai-infrastructure":
      return <LocalAiSite project={project} theme={theme} />;
    case "agentip":
      return <AgenTipSite project={project} theme={theme} />;
    case "customised-tutors":
      return <CustomisedTutorsSite project={project} theme={theme} />;
    case "diecast-hotwheels-market":
      return <DieCastMarketSite project={project} theme={theme} />;
    case "cityos":
      return <CityOsSite project={project} theme={theme} />;
    case "tracegrid":
      return <TraceGridSite project={project} theme={theme} />;
    default:
      return <JobApplyPilotSite project={project} theme={theme} />;
  }
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const currentIdx = ALL_PROJECT_PAGES.findIndex((p) => p.id === id);
  if (currentIdx === -1) {
    notFound();
  }

  const project = ALL_PROJECT_PAGES[currentIdx];
  const theme = getProjectTheme(project.id);
  const prevProject =
    ALL_PROJECT_PAGES[
      (currentIdx - 1 + ALL_PROJECT_PAGES.length) % ALL_PROJECT_PAGES.length
    ];
  const nextProject =
    ALL_PROJECT_PAGES[(currentIdx + 1) % ALL_PROJECT_PAGES.length];

  return (
    <SmoothScroll>
      <MagneticCursor />
      <main
        className="relative min-h-screen overflow-x-hidden"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        {/* Unique Per-Project Atmospheric Grid & Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-75"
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

        {/* Top Sticky Navigation */}
        <header
          className="sticky top-0 z-40 border-b backdrop-blur-md"
          style={{
            borderColor: theme.border,
            backgroundColor: `${theme.bg}E6`,
          }}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-10">
            <div className="flex items-center gap-3">
              <Link
                href="/#act-03"
                data-cursor="BACK"
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>VAULT</span>
              </Link>
              <Link
                href="/projects"
                data-cursor="OPEN"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <Layers className="h-3 w-3" style={{ color: theme.accent }} />
                <span>ALL ARTIFACTS</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span style={{ color: theme.secondary }}>
                {`${theme.motifLabel} // ${project.index}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/projects/${prevProject.id}`}
                data-cursor="PREV"
                aria-label={`Previous project: ${prevProject.title}`}
                className="rounded-full border p-2 text-zinc-300 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/projects/${nextProject.id}`}
                data-cursor="NEXT"
                aria-label={`Next project: ${nextProject.title}`}
                className="rounded-full border p-2 text-zinc-300 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </header>

        <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
          {/* Bespoke One-Page Project Microsite */}
          {renderProjectMicrosite(project, theme)}

          {/* Sequential Scroll Progression to Next Project */}
          <ProjectScrollChain
            prevProject={{
              id: prevProject.id,
              index: prevProject.index,
              title: prevProject.title,
              category: prevProject.category,
              tagline: prevProject.tagline,
            }}
            nextProject={{
              id: nextProject.id,
              index: nextProject.index,
              title: nextProject.title,
              category: nextProject.category,
              tagline: nextProject.tagline,
            }}
            currentPosition={currentIdx + 1}
            totalCount={ALL_PROJECT_PAGES.length}
            accentColor={theme.accent}
          />
        </div>
      </main>
    </SmoothScroll>
  );
}
