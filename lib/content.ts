import { cacheLife, cacheTag } from "next/cache";
import { articleCategories, type Article, type ArticleCategory, type Block } from "@/app/_data/article-types";
import type { Activity } from "@/app/_data/activity-types";
import type { Member } from "@/app/_data/members";
import type {
  Article as DbArticle,
  Member as DbMember,
  MemberCategory,
  MemberCategoryMap,
  MemberSkillMap,
  Skill,
} from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { resolveSiteSettings, type SiteSettings } from "@/lib/site-settings";

type MemberWithRelations = DbMember & {
  categories: (MemberCategoryMap & { category: MemberCategory })[];
  skills: (MemberSkillMap & { skill: Skill })[];
};

const memberCategoryInclude = {
  categories: {
    include: { category: true },
    orderBy: { categoryId: "asc" as const },
  },
  skills: {
    include: { skill: true },
    orderBy: { skillId: "asc" as const },
  },
};

function toMember(row: MemberWithRelations): Member {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    ...(row.credential ? { credential: row.credential } : {}),
    specialty: row.specialty,
    allEvent: row.allEvent,
    categories: row.categories.map((c) => c.category.name),
    skills: row.skills.map((s) => s.skill.name),
    tagline: row.tagline,
    phone: row.phone,
    ...(row.instagram ? { instagram: row.instagram } : {}),
    photo: row.photoUrl,
    ...(row.audioUrl ? { audio: row.audioUrl } : {}),
    createdAt: row.createdAt.toISOString(),
  };
}

function toArticle(row: DbArticle): Article {
  const category = (articleCategories as readonly string[]).includes(row.category)
    ? (row.category as ArticleCategory)
    : "Organisasi";

  const body = Array.isArray(row.body) ? (row.body as Block[]) : [];

  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category,
    ...(row.date ? { date: row.date } : {}),
    ...(row.coverUrl ? { cover: row.coverUrl } : {}),
    ...(row.coverAlt ? { coverAlt: row.coverAlt } : {}),
    ...(row.content ? { content: row.content } : {}),
    body,
  };
}

export async function getPublicMemberCategories(): Promise<string[]> {
  "use cache";
  cacheTag("members");
  cacheLife("minutes");

  const rows = await prisma.memberCategory.findMany({
    orderBy: { id: "asc" },
  });

  return rows.map((r) => r.name);
}

export async function getPublicMembers(): Promise<Member[]> {
  "use cache";
  cacheTag("members");
  cacheLife("minutes");

  const rows = await prisma.member.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: memberCategoryInclude,
  });

  return rows.map(toMember);
}

export async function getPublicMemberBySlug(slug: string): Promise<Member | null> {
  "use cache";
  cacheTag("members");
  cacheLife("minutes");

  const row = await prisma.member.findFirst({
    where: { slug, isActive: true },
    include: memberCategoryInclude,
  });

  return row ? toMember(row) : null;
}

export async function getPublicArticles(): Promise<Article[]> {
  "use cache";
  cacheTag("articles");
  cacheLife("minutes");

  const rows = await prisma.article.findMany({
    where: { isPublished: true },
    orderBy: [{ id: "asc" }],
  });

  const mapped = rows.map(toArticle);
  return mapped.sort((a, b) => {
    if (a.date && b.date) return b.date.localeCompare(a.date);
    return a.date ? -1 : b.date ? 1 : 0;
  });
}

export async function getPublicArticleBySlug(slug: string): Promise<Article | null> {
  "use cache";
  cacheTag("articles");
  cacheLife("minutes");

  const row = await prisma.article.findFirst({
    where: { slug, isPublished: true },
  });

  return row ? toArticle(row) : null;
}

/** Album galeri: terbaru di atas, tanpa tanggal di akhir. */
export async function getPublicActivities(): Promise<Activity[]> {
  "use cache";
  cacheTag("activities");
  cacheLife("minutes");

  const rows = await prisma.activity.findMany({
    where: { isPublished: true, photos: { some: {} } },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    ...(row.date ? { date: row.date } : {}),
    ...(row.location ? { location: row.location } : {}),
    photos: row.photos.map((p) => ({
      url: p.url,
      alt: p.alt || row.title,
    })),
  }));
}

/** Data website (nama, kontak, visi misi, dst.) yang dikelola lewat /admin/settings. */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("minutes");

  return resolveSiteSettings(await prisma.siteSetting.findMany());
}
