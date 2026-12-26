/* eslint-disable @next/next/no-img-element -- ImageResponse hanya mendukung <img> */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { ORG_NAME } from "@/app/_data/site";
import { getPublicMemberBySlug } from "@/lib/content";
import { memberPhotoPng, pngDataUrl } from "@/lib/member-photo";

// Kartu di halaman /profil/[slug] (384 x 608) diperbesar 2,5 kali, dengan tepi putih tipis.
// Bila desain kartu di page.tsx berubah, sesuaikan juga di sini.
const CARD = { width: 960, height: 1520 };
const MARGIN = 16;
const BORDER = 4;
const CANVAS = { width: CARD.width + MARGIN * 2, height: CARD.height + MARGIN * 2 };
const FACE = { width: CARD.width - BORDER * 2, height: CARD.height - BORDER * 2 };

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const [logoFile, serif, serifItalic, sans, sansSemiBold] = await Promise.all([
  readFile(join(process.cwd(), "public/images/logo-light.png")),
  font("Fraunces-Regular.ttf"),
  font("Fraunces-Italic.ttf"),
  font("PlusJakartaSans-Regular.ttf"),
  font("PlusJakartaSans-SemiBold.ttf"),
]);
const logo = pngDataUrl(logoFile);

/** Garis halus melengkung dari pojok kiri bawah, memudar ke atas agar tidak melewati wajah. */
const circles = Array.from(
  { length: 52 },
  (_, i) => `<circle cx="0" cy="${FACE.height}" r="${(i + 1) * 35}"/>`,
).join("");
const lines = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${FACE.width}" height="${FACE.height}"><defs><linearGradient id="g" x1="0" y1="1" x2="0" y2="0"><stop offset=".25" stop-color="#fff"/><stop offset=".55" stop-color="#000"/></linearGradient><mask id="m"><rect width="100%" height="100%" fill="url(#g)"/></mask></defs><g mask="url(#m)" fill="none" stroke="#e3c07a" stroke-width="2.5">${circles}</g></svg>`,
).toString("base64")}`;

/** Kartu anggota sebagai gambar JPEG untuk diunduh. */
export async function GET(_req: Request, ctx: RouteContext<"/profil/[slug]/gambar">) {
  const { slug } = await ctx.params;
  const m = await getPublicMemberBySlug(slug);
  if (!m) return new Response("Profil tidak ditemukan.", { status: 404 });
  const photo = await memberPhotoPng(m.photo, FACE.width, FACE.height);
  const layer = { position: "absolute", top: 0, left: 0, ...FACE } as const;

  const image = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          padding: MARGIN,
          width: "100%",
          height: "100%",
          color: "white",
          fontFamily: "Jakarta",
          background: "white",
        }}
      >
        <div
          style={{
            display: "flex",
            padding: BORDER,
            borderRadius: 70,
            background: "linear-gradient(135deg, #f6e4b8 0%, #a8823a 22%, #5c4a22 48%, #c9a45c 76%, #f6e4b8 100%)",
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
              padding: 60,
              borderRadius: 70 - BORDER,
              background: "radial-gradient(ellipse 80% 75% at 50% 62%, #2a9aa6 0%, #02717d 55%, #015a63 100%)",
              ...FACE,
            }}
          >
            {photo && <img src={photo} alt="" style={layer} />}
            <div
              style={{
                ...layer,
                background:
                  "linear-gradient(to top, #0a2328 0%, rgba(10,35,40,0.85) 30%, rgba(10,35,40,0) 60%)",
              }}
            />
            <img src={lines} alt="" style={{ ...layer, opacity: 0.11 }} />

            <img src={logo} alt="" width={320} height={70} style={{ marginLeft: -30 }} />

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: 8, color: "#e3c07a" }}>
                {`ANGGOTA ${ORG_NAME}`}
              </div>
              <div
                style={{
                  marginTop: 20,
                  fontFamily: "Fraunces",
                  fontSize: m.name.length > 22 ? 60 : 75,
                  lineHeight: 1.25,
                  wordBreak: "break-word",
                }}
              >
                {m.name}
              </div>
              {m.credential && (
                <div style={{ marginTop: 5, fontSize: 35, color: "rgba(255,255,255,0.65)" }}>{m.credential}</div>
              )}
              <div
                style={{
                  width: 160,
                  height: 3,
                  margin: "30px 0",
                  background: "linear-gradient(to right, #e3c07a, rgba(227,192,122,0))",
                }}
              />
              <div style={{ display: "block", lineClamp: 2, fontSize: 35, fontWeight: 600, lineHeight: 1.43, color: "#f6e4b8" }}>
                {m.specialty}
              </div>
              <div
                style={{
                  display: "block",
                  lineClamp: 2,
                  marginTop: 15,
                  fontFamily: "Fraunces",
                  fontStyle: "italic",
                  fontSize: 35,
                  lineHeight: 1.43,
                  color: "rgba(255,255,255,0.8)",
                }}
              >
                {`“${m.tagline}”`}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...CANVAS,
      fonts: [
        { name: "Fraunces", data: serif, weight: 400, style: "normal" },
        { name: "Fraunces", data: serifItalic, weight: 400, style: "italic" },
        { name: "Jakarta", data: sans, weight: 400, style: "normal" },
        { name: "Jakarta", data: sansSemiBold, weight: 600, style: "normal" },
      ],
    },
  );

  // JPEG: latarnya penuh, dan ukurannya jauh lebih kecil daripada PNG saat dikirim lewat WhatsApp.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `attachment; filename="swara-${m.slug.replace(/[^\w-]/g, "")}.jpg"`,
      "Cache-Control": "public, max-age=60",
      "X-Robots-Tag": "noindex",
    },
  });
}
