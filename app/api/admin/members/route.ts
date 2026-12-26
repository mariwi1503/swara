import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMemberSchema, parseJsonBody, slugify } from "@/lib/validators";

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

async function generateUniqueMemberSlug(name: string): Promise<string> {
  const base = slugify(name) || "member";
  let candidate = base;
  let counter = 2;
  while (await prisma.member.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${base}-${counter}`;
    counter++;
  }
  return candidate;
}

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const parsed = await parseJsonBody(req, createMemberSchema);
  if (parsed.error) return parsed.error;

  const body = parsed.data;

  try {
    const slug = await generateUniqueMemberSlug(body.name);

    // Default: setiap member memiliki skill "MC" jika skillIds tidak dikirim/kosong.
    let skillIds = body.skillIds ?? [];
    if (skillIds.length === 0) {
      const defaultMcSkill = await prisma.skill.upsert({
        where: { slug: "mc" },
        update: {},
        create: { slug: "mc", name: "MC" },
      });
      skillIds = [defaultMcSkill.id];
    }

    const member = await prisma.member.create({
      data: {
        slug,
        name: body.name,
        credential: body.credential ?? null,
        specialty: body.specialty,
        allEvent: body.allEvent,
        categories: { create: body.categoryIds.map((categoryId) => ({ categoryId })) },
        skills: { create: skillIds.map((skillId) => ({ skillId })) },
        tagline: body.tagline,
        phone: body.phone,
        instagram: body.instagram ?? null,
        photoUrl: body.photoUrl,
        audioUrl: body.audioUrl ?? null,
        isActive: body.isActive,
        sortOrder: body.sortOrder,
      },
      include: memberInclude,
    });

    revalidateTag("members", "max");
    revalidatePath("/");
    revalidatePath("/members");
    revalidatePath("/contact");
    revalidatePath(`/mc/${member.slug}`);
    revalidatePath(`/profil/${member.slug}`);

    return NextResponse.json(
      {
        data: {
          ...member,
          categories: member.categories.map((c) => c.category),
          skills: member.skills.map((s) => s.skill),
        },
      },
      { status: 201 },
    );
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Slug anggota sudah digunakan." }, { status: 409 });
    }
    console.error("Create member error:", err);
    return NextResponse.json({ error: "Gagal menambah anggota." }, { status: 500 });
  }
}
