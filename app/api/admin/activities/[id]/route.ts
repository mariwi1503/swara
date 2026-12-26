import { NextResponse } from "next/server";
import { photoThumbUrl } from "@/app/_data/activity-types";
import { activityInclude, hasPrismaCode, photoRows, revalidateActivities } from "@/lib/activities";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFileByUrl } from "@/lib/uploads";
import { parseIdParam, parseJsonBody, updateActivitySchema } from "@/lib/validators";

/** Hapus file upload (asli dan thumbnail) yang tidak lagi dipakai album mana pun. */
async function deleteUnusedFiles(urls: string[]) {
  const used = await prisma.activityPhoto.findMany({ where: { url: { in: urls } }, select: { url: true } });
  const usedUrls = new Set(used.map((p) => p.url));
  const unused = urls.filter((url) => !usedUrls.has(url));
  const files = new Set(unused.flatMap((url) => [url, photoThumbUrl(url)]));
  await Promise.all([...files].map(deleteUploadedFileByUrl));
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/activities/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID kegiatan");
  if (parsedId.error) return parsedId.error;

  const parsed = await parseJsonBody(req, updateActivitySchema);
  if (parsed.error) return parsed.error;

  const { photos, ...fields } = parsed.data;

  try {
    const existing = await prisma.activity.findUnique({ where: { id: parsedId.id }, include: activityInclude });
    if (!existing) {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }

    const updated = await prisma.activity.update({
      where: { id: parsedId.id },
      data: {
        ...fields,
        ...(photos ? { photos: { deleteMany: {}, create: photoRows(photos) } } : {}),
      },
      include: activityInclude,
    });

    if (photos) await deleteUnusedFiles(existing.photos.map((p) => p.url));

    revalidateActivities();
    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    console.error("Update activity error:", err);
    return NextResponse.json({ error: "Gagal memperbarui kegiatan." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/activities/[id]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await ctx.params;
  const parsedId = parseIdParam(id, "ID kegiatan");
  if (parsedId.error) return parsedId.error;

  try {
    const deleted = await prisma.activity.delete({ where: { id: parsedId.id }, include: activityInclude });
    await deleteUnusedFiles(deleted.photos.map((p) => p.url));

    revalidateActivities();
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (hasPrismaCode(err, "P2025")) {
      return NextResponse.json({ error: "Kegiatan tidak ditemukan." }, { status: 404 });
    }
    console.error("Delete activity error:", err);
    return NextResponse.json({ error: "Gagal menghapus kegiatan." }, { status: 500 });
  }
}
