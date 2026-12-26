import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFileByUrl } from "@/lib/uploads";
import { parseIdParam, parseJsonBody, slugify, updateMemberSchema } from "@/lib/validators";

const memberInclude = {
  categories: {
    include: { category: true },
    orderBy: { categoryId: "asc" as const },
  },
  skills: {
    include: { skill: true },
    orderBy: { skillId: "asc" as const },
  },
};

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/members/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID anggota");
  if (parsedId.error) return parsedId.error;

  const parsed = await parseJsonBody(req, updateMemberSchema);
  if (parsed.error) return parsed.error;

  try {
    const existing = await prisma.member.findUnique({ where: { id: parsedId.id } });
    if (!existing) {
      return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });
    }

    const body = parsed.data;
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      data.name = body.name;
      if (body.name !== existing.name) {
        const base = slugify(body.name) || "member";
        let candidate = base;
        let counter = 2;
        while (
          await prisma.member.findFirst({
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
    if (body.credential !== undefined) data.credential = body.credential;
    if (body.specialty !== undefined) data.specialty = body.specialty;
    if (body.allEvent !== undefined) data.allEvent = body.allEvent;
    if (body.categoryIds !== undefined) {
      data.categories = {
        deleteMany: {},
        create: body.categoryIds.map((categoryId) => ({ categoryId })),
      };
    }
    if (body.skillIds !== undefined) {
      data.skills = {
        deleteMany: {},
        create: body.skillIds.map((skillId) => ({ skillId })),
      };
    }
    if (body.tagline !== undefined) data.tagline = body.tagline;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.instagram !== undefined) data.instagram = body.instagram;
    if (body.photoUrl !== undefined) data.photoUrl = body.photoUrl;
    if (body.audioUrl !== undefined) data.audioUrl = body.audioUrl;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;

    const updated = await prisma.member.update({
      where: { id: parsedId.id },
      data,
      include: memberInclude,
    });

    if (body.photoUrl !== undefined && existing.photoUrl !== updated.photoUrl) {
      await deleteUploadedFileByUrl(existing.photoUrl);
    }
    if (body.audioUrl !== undefined && existing.audioUrl !== updated.audioUrl) {
      await deleteUploadedFileByUrl(existing.audioUrl);
    }

    revalidateTag("members", "max");
    revalidatePath("/");
    revalidatePath("/members");
    revalidatePath("/contact");
    revalidatePath(`/mc/${existing.slug}`);
    revalidatePath(`/profil/${existing.slug}`);
    revalidatePath(`/mc/${updated.slug}`);
    revalidatePath(`/profil/${updated.slug}`);

    return NextResponse.json({
      data: {
        ...updated,
        categories: updated.categories.map((c) => c.category),
        skills: updated.skills.map((s) => s.skill),
      },
    });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Slug anggota sudah digunakan." }, { status: 409 });
    }
    console.error("Update member error:", err);
    return NextResponse.json({ error: "Gagal memperbarui anggota." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/members/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID anggota");
  if (parsedId.error) return parsedId.error;

  try {
    const deleted = await prisma.member.delete({ where: { id: parsedId.id } });

    await Promise.all([
      deleteUploadedFileByUrl(deleted.photoUrl),
      deleteUploadedFileByUrl(deleted.audioUrl),
    ]);

    revalidateTag("members", "max");
    revalidatePath("/");
    revalidatePath("/members");
    revalidatePath("/contact");
    revalidatePath(`/mc/${deleted.slug}`);
    revalidatePath(`/profil/${deleted.slug}`);

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Anggota tidak ditemukan." }, { status: 404 });
    }
    console.error("Delete member error:", err);
    return NextResponse.json({ error: "Gagal menghapus anggota." }, { status: 500 });
  }
}
