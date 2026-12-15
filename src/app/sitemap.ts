import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-15T00:00:00Z");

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
  ];
}
