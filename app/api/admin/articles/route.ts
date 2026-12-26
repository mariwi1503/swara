import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { sanitizeArticleHtml } from "@/lib/article-html";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createArticleSchema, parseJsonBody, slugify } from "@/lib/validators";

async function generateUniqueArticleSlug(title: string): Promise<string> {
  const base = slugify(title) || "artikel";
  let candidate = base;
  let counter = 2;
  while (await prisma.article.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const parsed = await parseJsonBody(req, createArticleSchema);
  if (parsed.error) return parsed.error;

  const body = parsed.data;

  try {
    const slug = await generateUniqueArticleSlug(body.title);
    const content = typeof body.content === "string" ? sanitizeArticleHtml(body.content) : null;
    const date = body.isPublished ? new Date().toISOString().slice(0, 10) : null;

    const article = await prisma.article.create({
      data: {
        slug,
        title: body.title,
        excerpt: body.excerpt,
        category: body.category,
        date,
        coverUrl: body.coverUrl ?? null,
        coverAlt: body.coverAlt ?? null,
        content,
        isPublished: body.isPublished,
      },
    });

    revalidateTag("articles", "max");
    revalidatePath("/articles");
    revalidatePath(`/articles/${article.slug}`);

    return NextResponse.json({ data: article }, { status: 201 });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Slug artikel sudah digunakan." }, { status: 409 });
    }
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Gagal menambah artikel." }, { status: 500 });
  }
}
