import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { sanitizeArticleHtml } from "@/lib/article-html";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFileByUrl } from "@/lib/uploads";
import { parseIdParam, parseJsonBody, slugify, updateArticleSchema } from "@/lib/validators";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/articles/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID artikel");
  if (parsedId.error) return parsedId.error;

  const parsed = await parseJsonBody(req, updateArticleSchema);
  if (parsed.error) return parsed.error;

  try {
    const existing = await prisma.article.findUnique({ where: { id: parsedId.id } });
    if (!existing) {
      return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
    }

    const body = parsed.data;
    const data: Record<string, unknown> = {};

    if (body.title !== undefined) {
      data.title = body.title;
      if (body.title !== existing.title) {
        const base = slugify(body.title) || "artikel";
        let candidate = base;
        let counter = 2;
        while (
          await prisma.article.findFirst({
            where: { slug: candidate, NOT: { id: existing.id } },
            select: { id: true },
          })
        ) {
          candidate = `${base}-${counter}`;
          counter++;
        }
        data.slug = candidate;
      }
    }
    if (body.excerpt !== undefined) data.excerpt = body.excerpt;
    if (body.category !== undefined) data.category = body.category;
    if (body.coverUrl !== undefined) data.coverUrl = body.coverUrl;
    if (body.coverAlt !== undefined) data.coverAlt = body.coverAlt;
    if (body.content !== undefined) {
      data.content = typeof body.content === "string" ? sanitizeArticleHtml(body.content) : null;
    }
    if (body.isPublished !== undefined) {
      data.isPublished = body.isPublished;
      if (body.isPublished && !existing.date) {
        data.date = new Date().toISOString().slice(0, 10);
      }
    }

    const updated = await prisma.article.update({
      where: { id: parsedId.id },
      data,
    });

    if (body.coverUrl !== undefined && existing.coverUrl !== updated.coverUrl) {
      await deleteUploadedFileByUrl(existing.coverUrl);
    }

    revalidateTag("articles", "max");
    revalidatePath("/articles");
    revalidatePath(`/articles/${existing.slug}`);
    revalidatePath(`/articles/${updated.slug}`);

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Slug artikel sudah digunakan." }, { status: 409 });
    }
    console.error("Update article error:", err);
    return NextResponse.json({ error: "Gagal memperbarui artikel." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/articles/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID artikel");
  if (parsedId.error) return parsedId.error;

  try {
    const deleted = await prisma.article.delete({ where: { id: parsedId.id } });
    await deleteUploadedFileByUrl(deleted.coverUrl);

    revalidateTag("articles", "max");
    revalidatePath("/articles");
    revalidatePath(`/articles/${deleted.slug}`);

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
    }
    console.error("Delete article error:", err);
    return NextResponse.json({ error: "Gagal menghapus artikel." }, { status: 500 });
  }
}
