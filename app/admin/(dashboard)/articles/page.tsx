import type { Metadata } from "next";
import { connection } from "next/server";
import type { Block } from "@/app/_data/article-types";
import { blocksToHtml } from "@/lib/article-html";
import { prisma } from "@/lib/prisma";
import ArticlesManager, { type AdminArticleRow } from "./articles-manager";

export const instant = false;

export const metadata: Metadata = {
  title: "Kelola Artikel",
};

export default async function AdminArticlesPage() {
  await connection();
  const rows = await prisma.article.findMany({
    orderBy: [{ date: "desc" }, { id: "desc" }],
  });

  const initialArticles: AdminArticleRow[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
    date: r.date ?? "",
    coverUrl: r.coverUrl ?? "",
    coverAlt: r.coverAlt ?? "",
    content: r.content ?? blocksToHtml(Array.isArray(r.body) ? (r.body as Block[]) : []),
    isPublished: r.isPublished,
  }));

  return <ArticlesManager initialArticles={initialArticles} />;
}
