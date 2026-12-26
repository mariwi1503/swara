import type { MetadataRoute } from "next";
import { getPublicArticles, getPublicMembers } from "@/lib/content";
import { SITE_URL } from "./_data/site";

const pages = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/members", priority: 0.9 },
  { path: "/activities", priority: 0.7 },
  { path: "/articles", priority: 0.7 },
  { path: "/join", priority: 0.6 },
  { path: "/contact", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, members] = await Promise.all([getPublicArticles(), getPublicMembers()]);

  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p.path}`, changeFrequency: "monthly" as const, priority: p.priority })),
    ...members.map((m) => ({
      url: `${SITE_URL}/mc/${m.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      ...(a.date && { lastModified: a.date }),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
