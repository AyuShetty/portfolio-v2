import type { MetadataRoute } from "next";
import { ALL_PROJECT_PAGES } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-15T00:00:00Z");

  const projectRoutes: MetadataRoute.Sitemap = ALL_PROJECT_PAGES.map(
    (project) => ({
      url: `https://v2.ayushetty.me/projects/${project.id}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  return [
    {
      url: "https://v2.ayushetty.me/",
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://v2.ayushetty.me/about",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://v2.ayushetty.me/projects",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...projectRoutes,
  ];
}
