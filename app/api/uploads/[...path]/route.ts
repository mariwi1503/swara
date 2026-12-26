import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { getMimeByExtension, resolveUploadPath } from "@/lib/uploads";

export async function GET(req: Request, ctx: RouteContext<"/api/uploads/[...path]">) {
  const { path: segments } = await ctx.params;
  const fullPath = resolveUploadPath(segments);
  if (!fullPath) {
    return NextResponse.json({ error: "Path tidak valid." }, { status: 400 });
  }

  let fileStat;
  try {
    fileStat = await stat(fullPath);
    if (!fileStat.isFile()) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }

  const contentType = getMimeByExtension(fullPath);
  const fileSize = fileStat.size;
  const range = req.headers.get("range");

  // Dukungan HTTP Range agar file audio MP3/M4A bisa di-seek di semua browser.
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Math.min(Number(match[2]), fileSize - 1) : fileSize - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= fileSize) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const stream = createReadStream(fullPath, { start, end });
    const webStream = Readable.toWeb(stream) as ReadableStream;

    return new Response(webStream, {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(chunkSize),
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  const stream = createReadStream(fullPath);
  const webStream = Readable.toWeb(stream) as ReadableStream;

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(fileSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
