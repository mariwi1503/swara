export const MAX_ACTIVITY_PHOTOS = 30;

export type ActivityPhoto = { url: string; alt: string };

/**
 * Foto yang di-upload ke galeri disimpan dua versi: asli dan thumbnail kecil di sebelahnya
 * ("abc.jpg" → "abc.thumb.webp"). Foto bawaan di /images tidak punya thumbnail; URL-nya dipakai apa adanya.
 */
export function photoThumbUrl(url: string): string {
  return url.startsWith("/api/uploads/activities/") ? url.replace(/\.[^./]+$/, ".thumb.webp") : url;
}

/** Album di halaman Galeri (/activities). Isinya dikelola lewat /admin/activities. */
export type Activity = {
  id: number;
  title: string;
  /** Deskripsi singkat (satu-dua kalimat), tampil saat foto dibuka. */
  description: string;
  /** Tanggal pelaksanaan, "YYYY-MM-DD". */
  date?: string;
  location?: string;
  /** Foto pertama dipakai sebagai sampul. */
  photos: ActivityPhoto[];
};

const longDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-14" → "Sabtu, 14 November 2026" (long) atau "14 November 2026". */
export function formatActivityDate(date: string, style: "long" | "short" = "short") {
  return (style === "long" ? longDate : shortDate).format(new Date(`${date}T00:00:00Z`));
}
