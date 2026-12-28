import type { SiteSection } from "@/lib/site-settings-schema";

/** Bentuk form tiap bagian. Aturan validasinya ada di lib/site-settings-schema.ts. */
export type FieldDef = { name: string; label: string; hint?: string } & (
  | { type: "text" | "textarea" | "phone" | "photo" }
  /** Daftar objek. */
  | { type: "list"; itemLabel: string; fields: FieldDef[] }
);

export type SectionDef = { id: SiteSection; title: string; description: string; fields: FieldDef[] };

export const sectionDefs: SectionDef[] = [
  {
    id: "identity",
    title: "Identitas",
    description: "Tagline dan deskripsi organisasi. Tampil di beranda, footer, dan hasil pencarian Google.",
    fields: [
      { name: "tagline", label: "Tagline", type: "text" },
      {
        name: "description",
        label: "Deskripsi website",
        type: "textarea",
        hint: "Untuk beranda di hasil pencarian Google dan pratinjau tautan; tidak tampil di halaman. Idealnya sekitar 150 karakter.",
      },
      {
        name: "heroText",
        label: "Teks pembuka beranda",
        type: "textarea",
        hint: "Paragraf di bawah judul besar beranda. Usahakan singkat agar tetap ringkas di ponsel.",
      },
    ],
  },
  {
    id: "contact",
    title: "Kontak",
    description: "Tampil di footer dan halaman Kontak. Semua tombol WhatsApp Humas memakai nomor ini.",
    fields: [
      { name: "humasLabel", label: "Nama kontak", type: "text" },
      { name: "humasPhone", label: "Nomor WhatsApp", type: "phone", hint: "mis. 0822 8778 1607" },
      { name: "handle", label: "Instagram", type: "text", hint: "Nama akun, mis. swarakotabatam" },
      { name: "area", label: "Sekretariat / alamat", type: "text" },
    ],
  },
  {
    id: "about",
    title: "Tentang",
    description: "Bagian “Tentang Kami” di beranda.",
    fields: [
      { name: "body", label: "Tentang kami", type: "textarea" },
      { name: "photo", label: "Foto", type: "photo" },
      { name: "photoCaption", label: "Keterangan foto", type: "text" },
      { name: "photoAlt", label: "Deskripsi foto", type: "text", hint: "Dibacakan untuk pengunjung tunanetra; tidak terlihat di halaman." },
    ],
  },
  {
    id: "advisors",
    title: "Pembina",
    description: "Sambutan serta daftar pembina dan penasehat di beranda.",
    fields: [
      { name: "welcomeText", label: "Isi sambutan", type: "textarea" },
      { name: "welcomeFrom", label: "Nama pemberi sambutan", type: "text" },
      { name: "welcomeRole", label: "Jabatan pemberi sambutan", type: "text" },
      {
        name: "people",
        label: "Pembina & penasehat",
        type: "list",
        itemLabel: "Pembina",
        fields: [
          { name: "name", label: "Nama", type: "text" },
          { name: "role", label: "Jabatan", type: "text" },
          { name: "quote", label: "Kutipan", type: "textarea" },
          { name: "photo", label: "Foto", type: "photo" },
        ],
      },
    ],
  },
];
