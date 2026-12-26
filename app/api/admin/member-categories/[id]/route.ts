import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseIdParam, parseJsonBody, slugify, updateMemberCategorySchema } from "@/lib/validators";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/member-categories/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID kategori");
  if (parsedId.error) return parsedId.error;

  const parsed = await parseJsonBody(req, updateMemberCategorySchema);
  if (parsed.error) return parsed.error;

  const body = parsed.data;
  const data: Record<string, unknown> = {};

  if (body.name !== undefined) {
    data.name = body.name;
    if (body.slug === undefined) {
      data.slug = slugify(body.name);
    }
  }
  if (body.slug !== undefined) {
    const cleanedSlug = slugify(body.slug);
    if (!cleanedSlug) {
      return NextResponse.json({ error: "Slug kategori tidak valid." }, { status: 400 });
    }
    data.slug = cleanedSlug;
  }

  try {
    const updated = await prisma.memberCategory.update({
      where: { id: parsedId.id },
      data,
      include: { _count: { select: { members: true } } },
    });

    revalidateTag("members", "max");
    revalidatePath("/members");
    revalidatePath("/");

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json({ error: "Nama atau slug kategori sudah digunakan." }, { status: 409 });
      }
    }
    console.error("Update member category error:", err);
    return NextResponse.json({ error: "Gagal memperbarui kategori." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/member-categories/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID kategori");
  if (parsedId.error) return parsedId.error;

  try {
    await prisma.memberCategory.delete({ where: { id: parsedId.id } });

    revalidateTag("members", "max");
    revalidatePath("/members");
    revalidatePath("/");

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
    }
    console.error("Delete member category error:", err);
    return NextResponse.json({ error: "Gagal menghapus kategori." }, { status: 500 });
  }
}
