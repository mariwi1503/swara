import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { resolveUploadPath, UPLOAD_URL_PREFIX } from "@/lib/uploads";

export const pngDataUrl = (data: Buffer) => `data:image/png;base64,${data.toString("base64")}`;

/** Foto anggota sebagai PNG untuk ImageResponse (WebP tidak didukung); null bila tidak ada atau rusak. */
export async function memberPhotoPng(url: string, width: number, height: number): Promise<string | null> {
  if (!url.startsWith(UPLOAD_URL_PREFIX)) return null;
  const file = resolveUploadPath(url.slice(UPLOAD_URL_PREFIX.length).split("/"));
  if (!file) return null;
  try {
    return pngDataUrl(
      await sharp(await readFile(file)).autoOrient().resize(width, height, { position: "top" }).png().toBuffer(),
    );
  } catch (err) {
    console.error("Member photo cannot be read:", file, err);
    return null;
  }
}
