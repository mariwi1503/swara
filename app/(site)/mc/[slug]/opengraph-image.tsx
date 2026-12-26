import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getPublicMemberBySlug } from "@/lib/content";
import { memberPhotoPng, pngDataUrl } from "@/lib/member-photo";

export const alt = "Profil anggota SWARA Kota Batam";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Path dibatasi ke folder tertentu agar build tidak ikut menyertakan seluruh proyek.
const logo = pngDataUrl(await readFile(join(process.cwd(), "public/images/logo-light.png")));

/** Kartu pratinjau link profil: foto anggota di atas latar studio teal, nama, dan spesialisasi. */
export default async function MemberOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await getPublicMemberBySlug(slug);
  if (!m) notFound();
  const photo = await memberPhotoPng(m.photo, 500, 625);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a2328", color: "white" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px", width: 700 }}>
          <img src={logo} alt="" width={320} height={70} style={{ marginLeft: -12 }} />
          <div style={{ marginTop: 40, fontSize: 24, color: "#7fe3f0", letterSpacing: 4 }}>ANGGOTA SWARA</div>
          <div style={{ marginTop: 12, fontSize: 64, fontWeight: 700, lineHeight: 1.05 }}>{m.name}</div>
          <div style={{ marginTop: 20, fontSize: 30, color: "#e3c07a" }}>{m.specialty}</div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            width: 500,
            height: 630,
            background: "radial-gradient(ellipse 80% 75% at 50% 62%, #2a9aa6 0%, #02717d 55%, #015a63 100%)",
          }}
        >
          {photo && <img src={photo} alt="" width={500} height={625} />}
        </div>
      </div>
    ),
    size,
  );
}
