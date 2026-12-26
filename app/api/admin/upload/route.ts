import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { saveUploadedFile, UPLOAD_FOLDERS, type UploadFolder } from "@/lib/uploads";

export async function POST(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File wajib dipilih." }, { status: 400 });
    }

    const folder = typeof folderRaw === "string" ? folderRaw.trim() : "";
    if (!(UPLOAD_FOLDERS as readonly string[]).includes(folder)) {
      return NextResponse.json({ error: `Folder upload tidak valid (${UPLOAD_FOLDERS.join(", ")}).` }, { status: 400 });
    }

    const result = await saveUploadedFile(file, folder as UploadFolder);
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal meng-upload file.";
    const isValidation =
      message.includes("Format") || message.includes("Ukuran") || message.includes("kosong");
    return NextResponse.json({ error: message }, { status: isValidation ? 400 : 500 });
  }
}
