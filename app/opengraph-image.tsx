import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ORG_FULL_NAME } from "./_data/site";

export const alt = "SWARA — Solidaritas Pembawa Acara Kota Batam";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const photo = await readFile(join(process.cwd(), "public/images/events/inauguration.jpg"));
const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
const logo = await readFile(join(process.cwd(), "public/images/logo-light.png"));
const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a2328", color: "white" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px", width: 720 }}>
          <img src={logoSrc} alt="" width={450} height={98} style={{ marginLeft: -16 }} />
          <div style={{ marginTop: 36, fontSize: 64, fontWeight: 700, lineHeight: 1.08 }}>
            Setiap momen layak punya suara terbaik.
          </div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#7fe3f0", letterSpacing: 2 }}>
            {ORG_FULL_NAME}
          </div>
        </div>
        <img src={photoSrc} alt="" width={480} height={630} style={{ objectFit: "cover" }} />
      </div>
    ),
    size,
  );
}
