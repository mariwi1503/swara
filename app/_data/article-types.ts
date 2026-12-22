import type { StaticImageData } from "next/image";

/** Tipe & fungsi bantu artikel, tanpa data, agar aman diimpor oleh komponen klien. */

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string; by: string; role?: string };

export const articleCategories = ["Organisasi", "Kegiatan", "Tips", "Wawasan"] as const;
export type ArticleCategory = (typeof articleCategories)[number];

export type Article = {
  slug: string;
  title: string;
  /** Ringkasan 1–2 kalimat untuk kartu, meta description, dan pratinjau tautan. */
  excerpt: string;
  category: ArticleCategory;
  /** Tanggal terbit, format YYYY-MM-DD. Kosongkan bila belum dikonfirmasi. */
  date?: string;
  /** Tanpa foto, kartu & halaman memakai sampul bergaya SWARA (gelombang + kategori). */
  cover?: StaticImageData;
  coverAlt?: string;
  /** Kredit foto dari situs foto gratis (mis. Unsplash), ditampilkan di bawah sampul. */
  credit?: { name: string; url: string; source: string; photoUrl: string };
  body: Block[];
  dummy?: true;
};

const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2025-10-28" → "28 Oktober 2025" */
export function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

/** Perkiraan waktu baca (±200 kata per menit). */
export function readingMinutes(a: Article) {
  const text = a.body
    .map((b) => (b.type === "ul" ? b.items.join(" ") : b.text))
    .join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}
