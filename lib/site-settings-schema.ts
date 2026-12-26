import { z } from "zod";
import { localPhotoPath, phoneNumber } from "@/lib/validators";

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} maksimal ${max} karakter.`);

/** Setiap kunci adalah satu bagian (tab) di /admin/settings dan satu baris di tabel `site_settings`. */
export const siteSettingsSchemas = {
  identity: z.object({
    tagline: text("Tagline", 200),
    description: text("Deskripsi", 500),
    heroText: text("Teks pembuka beranda", 500),
  }),
  contact: z.object({
    humasLabel: text("Nama kontak", 60),
    humasPhone: phoneNumber,
    handle: text("Media sosial", 100),
    area: text("Sekretariat", 200),
  }),
  about: z.object({
    body: text("Tentang kami", 2000),
    photo: localPhotoPath,
    photoAlt: text("Deskripsi foto", 300),
    photoCaption: text("Keterangan foto", 200),
  }),
  advisors: z.object({
    welcomeFrom: text("Nama pemberi sambutan", 120),
    welcomeRole: text("Jabatan pemberi sambutan", 200),
    welcomeText: text("Isi sambutan", 2000),
    people: z
      .array(
        z.object({
          name: text("Nama pembina", 120),
          role: text("Jabatan pembina", 120),
          photo: localPhotoPath,
          quote: text("Kutipan pembina", 600),
        }),
      )
      .min(1, "Pembina minimal berisi satu orang.")
      .max(12, "Pembina maksimal 12 orang."),
  }),
};

export type SiteSection = keyof typeof siteSettingsSchemas;
export type SiteSettings = { [K in SiteSection]: z.infer<(typeof siteSettingsSchemas)[K]> };

export const siteSections = Object.keys(siteSettingsSchemas) as SiteSection[];

export function isSiteSection(value: string): value is SiteSection {
  return Object.hasOwn(siteSettingsSchemas, value);
}
