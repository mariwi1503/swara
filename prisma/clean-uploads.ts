import "dotenv/config";
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { photoThumbUrl } from "../app/_data/activity-types";
import { prisma } from "../lib/prisma";
import { getUploadRoot, UPLOAD_FOLDERS, UPLOAD_URL_PREFIX } from "../lib/uploads";

/**
 * Mencari file upload yang tidak dipakai data mana pun, misalnya karena form admin dibatalkan setelah upload.
 * `pnpm uploads:clean` hanya menampilkan daftar; `pnpm uploads:clean --delete` menghapusnya.
 */
const MIN_AGE_MS = 24 * 60 * 60 * 1000; // file baru mungkin masih dipakai form yang belum disimpan

async function usedUrls(): Promise<Set<string>> {
  const rows = await Promise.all([
    prisma.member.findMany(),
    prisma.article.findMany(),
    prisma.activityPhoto.findMany(),
    prisma.siteSetting.findMany(),
  ]);
  const urls = JSON.stringify(rows).match(new RegExp(`${UPLOAD_URL_PREFIX}[\\w./-]+`, "g")) ?? [];
  return new Set(urls.flatMap((url) => [url, photoThumbUrl(url)]));
}

async function main() {
  const shouldDelete = process.argv.includes("--delete");
  const used = await usedUrls();
  let count = 0;
  let bytes = 0;

  for (const folder of UPLOAD_FOLDERS) {
    const dir = path.join(getUploadRoot(), folder);
    const names = await readdir(dir).catch((err: NodeJS.ErrnoException) => {
      if (err.code === "ENOENT") return [];
      throw err;
    });
    for (const name of names) {
      const file = path.join(dir, name);
      const info = await stat(file);
      if (!info.isFile() || used.has(`${UPLOAD_URL_PREFIX}${folder}/${name}`)) continue;
      if (Date.now() - info.mtimeMs < MIN_AGE_MS) continue;
      count++;
      bytes += info.size;
      console.log(`${folder}/${name}`);
      if (shouldDelete) await unlink(file);
    }
  }

  const size = `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  console.log(shouldDelete ? `${count} file dihapus (${size}).` : `${count} file tidak terpakai (${size}).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
