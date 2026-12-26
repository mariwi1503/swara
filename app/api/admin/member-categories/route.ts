import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMemberCategorySchema, parseJsonBody, slugify } from "@/lib/validators";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const parsed = await parseJsonBody(req, createMemberCategorySchema);
  if (parsed.error) return parsed.error;

  const body = parsed.data;
  const slug = slugify(body.slug && body.slug.length > 0 ? body.slug : body.name);
  if (!slug) {
    return NextResponse.json({ error: "Slug kategori tidak valid." }, { status: 400 });
  }

  try {
    const category = await prisma.memberCategory.create({
      data: { name: body.name, slug },
      include: { _count: { select: { members: true } } },
    });

    revalidateTag("members", "max");
    revalidatePath("/members");
    revalidatePath("/");

    return NextResponse.json({ data: category }, { status: 201 });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Nama atau slug kategori sudah digunakan." }, { status: 409 });
    }
    console.error("Create member category error:", err);
    return NextResponse.json({ error: "Gagal menambah kategori." }, { status: 500 });
  }
}
