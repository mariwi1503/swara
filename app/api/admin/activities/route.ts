import { NextResponse } from "next/server";
import { activityInclude, photoRows, revalidateActivities } from "@/lib/activities";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createActivitySchema, parseJsonBody } from "@/lib/validators";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const parsed = await parseJsonBody(req, createActivitySchema);
  if (parsed.error) return parsed.error;

  const { photos, ...fields } = parsed.data;

  try {
    const activity = await prisma.activity.create({
      data: { ...fields, photos: { create: photoRows(photos) } },
      include: activityInclude,
    });

    revalidateActivities();
    return NextResponse.json({ data: activity }, { status: 201 });
  } catch (err: unknown) {
    console.error("Create activity error:", err);
    return NextResponse.json({ error: "Gagal menambah kegiatan." }, { status: 500 });
  }
}
