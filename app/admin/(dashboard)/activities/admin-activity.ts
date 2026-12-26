export type AdminPhoto = { url: string; alt: string };

export type AdminActivity = {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  photos: AdminPhoto[];
  isPublished: boolean;
};

type ActivityRow = Omit<AdminActivity, "date" | "location" | "photos"> & {
  date: string | null;
  location: string | null;
  photos: { url: string; alt: string }[];
};

/** Baris database (atau respons API) → bentuk yang dipakai form admin. */
export function toAdminActivity(row: ActivityRow): AdminActivity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date ?? "",
    location: row.location ?? "",
    photos: row.photos.map((p) => ({ url: p.url, alt: p.alt })),
    isPublished: row.isPublished,
  };
}
