import { revalidatePath, revalidateTag } from "next/cache";
import type { createActivitySchema } from "@/lib/validators";
import type { z } from "zod";

type PhotoInput = z.infer<typeof createActivitySchema>["photos"][number];

export const activityInclude = { photos: { orderBy: { sortOrder: "asc" as const } } };

/** Urutan array menentukan urutan tampil; foto pertama menjadi sampul. */
export function photoRows(photos: PhotoInput[]) {
  return photos.map((p, i) => ({
    url: p.url,
    alt: p.alt,
    sortOrder: i,
  }));
}

export function revalidateActivities() {
  revalidateTag("activities", "max");
  revalidatePath("/activities");
}

export function hasPrismaCode(err: unknown, code: string): boolean {
  return typeof err === "object" && err !== null && "code" in err && err.code === code;
}
