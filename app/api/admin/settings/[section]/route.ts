import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadedPhotos } from "@/lib/site-settings";
import { isSiteSection, siteSettingsSchemas } from "@/lib/site-settings-schema";
import { deleteUploadedFileByUrl } from "@/lib/uploads";
import { parseJsonBody } from "@/lib/validators";

export async function PUT(req: Request, ctx: RouteContext<"/api/admin/settings/[section]">) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { section } = await ctx.params;
  if (!isSiteSection(section)) {
    return NextResponse.json({ error: "Bagian pengaturan tidak ditemukan." }, { status: 404 });
  }

  const parsed = await parseJsonBody(req, siteSettingsSchemas[section]);
  if (parsed.error) return parsed.error;

  try {
    const previous = await prisma.siteSetting.findUnique({ where: { section } });
    await prisma.siteSetting.upsert({
      where: { section },
      create: { section, value: parsed.data },
      update: { value: parsed.data },
    });

    const kept = new Set(uploadedPhotos(parsed.data));
    const removed = new Set(uploadedPhotos(previous?.value).filter((url) => !kept.has(url)));
    await Promise.all([...removed].map(deleteUploadedFileByUrl));

    // Header, footer, dan metadata ada di semua halaman.
    revalidateTag("site-settings", "max");
    revalidatePath("/", "layout");

    return NextResponse.json({ data: parsed.data });
  } catch (err: unknown) {
    console.error("Update site setting error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
