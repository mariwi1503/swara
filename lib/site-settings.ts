import { defaultSiteSettings } from "@/app/_data/site-settings";
import { siteSections, siteSettingsSchemas, type SiteSettings } from "@/lib/site-settings-schema";

export type { SiteSettings };

/** Gabungkan baris database dengan isi bawaan. Bagian yang kosong atau tidak valid memakai bawaan. */
export function resolveSiteSettings(rows: { section: string; value: unknown }[]): SiteSettings {
  const stored = new Map(rows.map((r) => [r.section, r.value]));
  const entries = siteSections.map((section) => {
    if (!stored.has(section)) return [section, defaultSiteSettings[section]];
    // Isian yang ditambahkan setelah bagian ini disimpan dilengkapi dari bawaan.
    const value = { ...defaultSiteSettings[section], ...(stored.get(section) as object) };
    const parsed = siteSettingsSchemas[section].safeParse(value);
    if (!parsed.success) console.error(`Site setting "${section}" is invalid, using the default.`, parsed.error.issues);
    return [section, parsed.success ? parsed.data : defaultSiteSettings[section]];
  });
  return Object.fromEntries(entries) as SiteSettings;
}

/** Semua foto upload yang disebut di dalam nilai pengaturan. */
export function uploadedPhotos(value: unknown): string[] {
  if (typeof value === "string") return value.startsWith("/api/uploads/site/") ? [value] : [];
  if (value && typeof value === "object") return Object.values(value).flatMap(uploadedPhotos);
  return [];
}
