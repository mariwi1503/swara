import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseIdParam, parseJsonBody, slugify, updateSkillSchema } from "@/lib/validators";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/skills/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID skill");
  if (parsedId.error) return parsedId.error;

  const parsed = await parseJsonBody(req, updateSkillSchema);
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
      return NextResponse.json({ error: "Slug skill tidak valid." }, { status: 400 });
    }
    data.slug = cleanedSlug;
  }

  try {
    const existing = await prisma.skill.findUnique({ where: { id: parsedId.id } });
    if (!existing) {
      return NextResponse.json({ error: "Skill tidak ditemukan." }, { status: 404 });
    }
    if (existing.slug === "mc" && data.slug && data.slug !== "mc") {
      data.slug = "mc";
    }

    const updated = await prisma.skill.update({
      where: { id: parsedId.id },
      data,
      include: { _count: { select: { members: true } } },
    });

    revalidateTag("members", "max");
    revalidatePath("/members");

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Nama atau slug skill sudah digunakan." }, { status: 409 });
    }
    console.error("Update skill error:", err);
    return NextResponse.json({ error: "Gagal memperbarui skill." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/skills/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID skill");
  if (parsedId.error) return parsedId.error;

  try {
    const existing = await prisma.skill.findUnique({ where: { id: parsedId.id } });
    if (!existing) {
      return NextResponse.json({ error: "Skill tidak ditemukan." }, { status: 404 });
    }
    if (existing.slug === "mc") {
      return NextResponse.json({ error: "Skill bawaan MC tidak dapat dihapus." }, { status: 400 });
    }

    await prisma.skill.delete({ where: { id: parsedId.id } });

    revalidateTag("members", "max");
    revalidatePath("/members");

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("Delete skill error:", err);
    return NextResponse.json({ error: "Gagal menghapus skill." }, { status: 500 });
  }
}
