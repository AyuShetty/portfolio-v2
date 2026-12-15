import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Layers } from "lucide-react";
import { ALL_PROJECT_PAGES } from "@/data/projects";
import { getProjectTheme } from "@/lib/projectThemes";
import { MagneticCursor } from "@/components/MagneticCursor";
import {
  ShowcaseApp,
  type ShowcaseProjectId,
} from "@/components/ShowcaseApp";

const SHOWCASE_IDS: readonly ShowcaseProjectId[] = [
  "job-apply-pilot",
  "facial-keygen",
  "airgesture",
  "local-ai-infrastructure",
  "agentip",
  "customised-tutors",
  "cityos",
  "tracegrid",
] as const;

interface ShowcasePageProps {
  params: Promise<{ id: string }>;
}

function isShowcaseProjectId(id: string): id is ShowcaseProjectId {
  return (SHOWCASE_IDS as readonly string[]).includes(id);
}

export function generateStaticParams() {
  return SHOWCASE_IDS.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: ShowcasePageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isShowcaseProjectId(id)) {
    return {
      title: "Showcase Not Found // Ayush Shetty",
    };
  }

  const project = ALL_PROJECT_PAGES.find((p) => p.id === id);
  if (!project) {
    return {
      title: "Showcase Not Found // Ayush Shetty",
    };
  }

  return {
    title: `${project.title} — Interactive Showcase // Ayush Shetty`,
    description: project.tagline,
    openGraph: {
      title: `${project.title} — Interactive Product Showcase`,
      description: project.tagline,
      images: project.image ? [{ url: project.image }] : undefined,
    },
  };
}

export default async function ShowcasePage({ params }: ShowcasePageProps) {
  const { id } = await params;
  if (!isShowcaseProjectId(id)) {
    notFound();
  }

  const project = ALL_PROJECT_PAGES.find((p) => p.id === id);
  if (!project) {
    notFound();
  }
  const theme = getProjectTheme(id);

  return (
    <>
      <MagneticCursor />
      <div
        className="flex min-h-screen flex-col"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        {/* Slim Top Navigation Bar */}
        <header
          className="sticky top-0 z-40 border-b backdrop-blur-md"
          style={{
            borderColor: theme.border,
            backgroundColor: `${theme.bg}F0`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Link
                href={`/projects/${id}`}
                data-cursor="BACK"
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.16em] text-zinc-200 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <span>← BACK TO CASE STUDY</span>
              </Link>
              <Link
                href="/projects"
                data-cursor="OPEN"
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 transition-colors hover:text-white"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.surface,
                }}
              >
                <Layers className="h-3 w-3" style={{ color: theme.accent }} />
                <span>ALL PROJECTS</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.accent }}
              />
              <span style={{ color: theme.secondary }}>
                {`${theme.motifLabel} // ${project.title.toUpperCase()}`}
              </span>
            </div>
          </div>
        </header>

        {/* Full-Screen Interactive Product UI */}
        <main className="flex flex-1 flex-col">
          <ShowcaseApp projectId={id} />
        </main>
      </div>
    </>
  );
}
