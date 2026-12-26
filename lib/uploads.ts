import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { photoThumbUrl } from "@/app/_data/activity-types";
import { requireEnv } from "@/lib/env";

export const UPLOAD_FOLDERS = ["members", "articles", "activities", "site", "audio"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const UPLOAD_URL_PREFIX = "/api/uploads/";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
const THUMB_WIDTH = 480; // cukup untuk kartu galeri

export function getUploadRoot(): string {
  return path.resolve(requireEnv("UPLOAD_DIR"));
}

type DetectedFile = { ext: string; mime: string };

function detectImageType(buf: Buffer): DetectedFile | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // WebP: RIFF....WEBP
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

function detectAudioType(buf: Buffer): DetectedFile | null {
  if (buf.length < 12) return null;
  // MP3 with ID3 header
  if (buf.subarray(0, 3).toString("ascii") === "ID3") {
    return { ext: "mp3", mime: "audio/mpeg" };
  }
  // MP3 frame sync (0xFF 0xE0..0xFF)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) {
    return { ext: "mp3", mime: "audio/mpeg" };
  }
  // M4A / MP4 audio: ....ftyp
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    return { ext: "m4a", mime: "audio/mp4" };
  }
  // OGG: OggS
  if (buf.subarray(0, 4).toString("ascii") === "OggS") {
    return { ext: "ogg", mime: "audio/ogg" };
  }
  // WAV: RIFF....WAVE
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WAVE") {
    return { ext: "wav", mime: "audio/wav" };
  }
  return null;
}

export function getMimeByExtension(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".webp":
      return "image/webp";
    case ".mp3":
      return "audio/mpeg";
    case ".m4a":
      return "audio/mp4";
    case ".ogg":
      return "audio/ogg";
    case ".wav":
      return "audio/wav";
    default:
      return "application/octet-stream";
  }
}

export function resolveUploadPath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("/") || seg.includes("\\") || seg.includes("\0")) {
      return null;
    }
  }
  const root = getUploadRoot();
  const full = path.resolve(root, ...segments);
  const rel = path.relative(root, full);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return full;
}

/** Thumbnail WebP kecil, dengan orientasi foto (EXIF) sudah diterapkan. */
async function createThumbnail(buffer: Buffer): Promise<Buffer> {
  try {
    return await sharp(buffer)
      .autoOrient()
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: 65 })
      .toBuffer();
  } catch {
    throw new Error("Format gambar rusak atau tidak dapat dibaca.");
  }
}

export async function saveUploadedFile(
  file: File,
  folder: UploadFolder,
): Promise<{ url: string; size: number; mime: string }> {
  const isAudio = folder === "audio";
  const maxBytes = isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;

  if (file.size === 0) {
    throw new Error("File kosong tidak dapat di-upload.");
  }
  if (file.size > maxBytes) {
    throw new Error(`Ukuran file melebihi batas maksimal (${isAudio ? "10 MB" : "5 MB"}).`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = isAudio ? detectAudioType(buffer) : detectImageType(buffer);
  if (!detected) {
    throw new Error(
      isAudio
        ? "Format audio tidak didukung. Gunakan MP3, M4A, OGG, atau WAV."
        : "Format gambar tidak didukung. Gunakan PNG, JPG, atau WebP.",
    );
  }

  // Hanya galeri yang butuh thumbnail; dibuat dulu agar file rusak ditolak sebelum disimpan.
  const thumbnail = folder === "activities" ? await createThumbnail(buffer) : null;

  const fileName = `${randomUUID()}.${detected.ext}`;
  const url = `${UPLOAD_URL_PREFIX}${folder}/${fileName}`;
  const folderPath = path.join(getUploadRoot(), folder);
  await mkdir(folderPath, { recursive: true });
  await writeFile(path.join(folderPath, fileName), buffer);
  if (thumbnail) {
    await writeFile(path.join(folderPath, path.basename(photoThumbUrl(url))), thumbnail);
  }

  return {
    url,
    size: buffer.length,
    mime: detected.mime,
  };
}

export async function deleteUploadedFileByUrl(url: string | null | undefined): Promise<void> {
  if (!url || !url.startsWith(UPLOAD_URL_PREFIX)) return;
  const rel = url.slice(UPLOAD_URL_PREFIX.length);
  const segments = rel.split("/").filter(Boolean);
  const fullPath = resolveUploadPath(segments);
  if (!fullPath) return;

  try {
    await unlink(fullPath);
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "ENOENT") {
      return;
    }
    console.error("Failed to delete uploaded file:", fullPath, err);
  }
}
