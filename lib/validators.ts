import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_ACTIVITY_PHOTOS } from "@/app/_data/activity-types";
import { articleCategories } from "@/app/_data/article-types";
import { isPhoneNumber, PHONE_ERROR } from "@/lib/phone";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const optionalTrimmedString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

const mediaPathOrUrl = z
  .string()
  .trim()
  .min(1, "URL media tidak boleh kosong.")
  .refine(
    (v) => v.startsWith("/") || v.startsWith("http://") || v.startsWith("https://"),
    "URL harus berupa path lokal (diawali /) atau URL http(s).",
  );

const optionalMediaPathOrUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine(
    (v) => !v || v.startsWith("/") || v.startsWith("http://") || v.startsWith("https://"),
    "URL harus berupa path lokal (diawali /) atau URL http(s).",
  );

/** Hanya path lokal: next/image menolak host luar yang belum didaftarkan. */
export const localPhotoPath = z
  .string()
  .trim()
  .regex(/^\/(?![/\\])/, "Foto wajib diisi dan harus berupa path lokal (diawali /).");

export const phoneNumber = z.string().trim().max(30, "Nomor HP terlalu panjang.").refine(isPhoneNumber, PHONE_ERROR);

export const emailAddress = z
  .string()
  .trim()
  .toLowerCase()
  .max(255, "Email terlalu panjang.")
  .pipe(z.email("Format email tidak valid. Contoh: nama@domain.com."));

// ───── Auth ─────

export const loginSchema = z.object({
  email: emailAddress,
  password: z.string().min(1, "Password wajib diisi.").max(200, "Password terlalu panjang."),
});

const MIN_PASSWORD_LENGTH = 8;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi.").max(200, "Password terlalu panjang."),
    newPassword: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.`)
      // bcrypt mengabaikan isi setelah 72 byte.
      .refine((v) => Buffer.byteLength(v) <= 72, "Password baru terlalu panjang (maksimal 72 karakter)."),
  })
  .refine((d) => d.newPassword !== d.currentPassword, "Password baru harus berbeda dari password saat ini.");

// ───── Member Categories ─────

export const createMemberCategorySchema = z.object({
  name: z.string().trim().min(1, "Nama kategori wajib diisi.").max(80, "Nama kategori maksimal 80 karakter."),
  slug: z.string().trim().max(100, "Slug maksimal 100 karakter.").optional(),
});

export const updateMemberCategorySchema = z
  .object({
    name: z.string().trim().min(1, "Nama kategori tidak boleh kosong.").max(80).optional(),
    slug: z.string().trim().min(1, "Slug tidak boleh kosong.").max(100).optional(),
  })
  .refine((d) => d.name !== undefined || d.slug !== undefined, {
    message: "Minimal satu field harus diperbarui.",
  });

// ───── Skills ─────

export const createSkillSchema = z.object({
  name: z.string().trim().min(1, "Nama skill wajib diisi.").max(80, "Nama skill maksimal 80 karakter."),
  slug: z.string().trim().max(100, "Slug maksimal 100 karakter.").optional(),
});

export const updateSkillSchema = z
  .object({
    name: z.string().trim().min(1, "Nama skill tidak boleh kosong.").max(80).optional(),
    slug: z.string().trim().min(1, "Slug tidak boleh kosong.").max(100).optional(),
  })
  .refine((d) => d.name !== undefined || d.slug !== undefined, {
    message: "Minimal satu field harus diperbarui.",
  });

// ───── Members ─────

export const createMemberSchema = z.object({
  name: z.string().trim().min(1, "Nama anggota wajib diisi.").max(120, "Nama maksimal 120 karakter."),
  credential: optionalTrimmedString,
  specialty: z.string().trim().min(1, "Spesialisasi wajib diisi.").max(200, "Spesialisasi maksimal 200 karakter."),
  allEvent: z.boolean().optional().default(false),
  categoryIds: z.array(z.coerce.number().int().positive()).optional().default([]),
  skillIds: z.array(z.coerce.number().int().positive()).optional(),
  tagline: z
    .string()
    .trim()
    .max(240)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "Elegance in Words, Excellence in Performance")),
  phone: phoneNumber,
  instagram: z
    .string()
    .trim()
    .max(60, "Username Instagram maksimal 60 karakter.")
    .transform((v) => {
      const cleaned = v.replace(/^@/, "").trim();
      return cleaned === "" ? null : cleaned;
    })
    .nullable()
    .optional(),
  photoUrl: mediaPathOrUrl,
  audioUrl: optionalMediaPathOrUrl,
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const updateMemberSchema = z.object({
  name: z.string().trim().min(1, "Nama anggota tidak boleh kosong.").max(120).optional(),
  credential: optionalTrimmedString,
  specialty: z.string().trim().min(1, "Spesialisasi tidak boleh kosong.").max(200).optional(),
  allEvent: z.boolean().optional(),
  categoryIds: z.array(z.coerce.number().int().positive()).optional(),
  skillIds: z.array(z.coerce.number().int().positive()).optional(),
  tagline: z.string().trim().min(1).max(240).optional(),
  phone: phoneNumber.optional(),
  instagram: z
    .string()
    .trim()
    .max(60)
    .transform((v) => {
      const cleaned = v.replace(/^@/, "").trim();
      return cleaned === "" ? null : cleaned;
    })
    .nullable()
    .optional(),
  photoUrl: mediaPathOrUrl.optional(),
  audioUrl: optionalMediaPathOrUrl,
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
});

// ───── Articles ─────

export const createArticleSchema = z.object({
  title: z.string().trim().min(1, "Judul artikel wajib diisi.").max(200, "Judul maksimal 200 karakter."),
  excerpt: z.string().trim().min(1, "Ringkasan artikel wajib diisi.").max(500, "Ringkasan maksimal 500 karakter."),
  category: z.enum(articleCategories, {
    error: "Kategori artikel tidak valid.",
  }),
  coverUrl: optionalMediaPathOrUrl,
  coverAlt: optionalTrimmedString,
  content: z.string().max(200_000, "Isi artikel terlalu panjang.").nullable().optional(),
  isPublished: z.boolean().optional().default(true),
});

export const updateArticleSchema = z.object({
  title: z.string().trim().min(1, "Judul tidak boleh kosong.").max(200).optional(),
  excerpt: z.string().trim().min(1, "Ringkasan tidak boleh kosong.").max(500).optional(),
  category: z
    .enum(articleCategories, {
      error: "Kategori artikel tidak valid.",
    })
    .optional(),
  coverUrl: optionalMediaPathOrUrl,
  coverAlt: optionalTrimmedString,
  content: z.string().max(200_000, "Isi artikel terlalu panjang.").nullable().optional(),
  isPublished: z.boolean().optional(),
});

// ───── Activities (galeri kegiatan) ─────

const activityPhotoSchema = z.object({
  url: localPhotoPath,
  alt: z.string().trim().max(300, "Deskripsi foto maksimal 300 karakter.").optional().default(""),
});

const activityDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine((v) => !v || z.iso.date().safeParse(v).success, "Tanggal kegiatan tidak valid.");

export const createActivitySchema = z.object({
  title: z.string().trim().min(1, "Judul kegiatan wajib diisi.").max(200, "Judul maksimal 200 karakter."),
  description: z.string().trim().min(1, "Deskripsi wajib diisi.").max(500, "Deskripsi maksimal 500 karakter."),
  date: activityDate,
  location: optionalTrimmedString,
  photos: z
    .array(activityPhotoSchema)
    .min(1, "Tambahkan minimal satu foto.")
    .max(MAX_ACTIVITY_PHOTOS, `Maksimal ${MAX_ACTIVITY_PHOTOS} foto per album.`),
  isPublished: z.boolean().optional(),
});

export const updateActivitySchema = createActivitySchema.partial();

// ───── Helpers ─────

export async function parseJsonBody<T extends z.ZodType>(
  req: Request,
  schema: T,
): Promise<{ data: z.infer<T>; error: null } | { data: null; error: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return {
      data: null,
      error: NextResponse.json({ error: "Body request harus berupa JSON yang valid." }, { status: 400 }),
    };
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    const flattened = z.flattenError(result.error);
    const firstMessage = result.error.issues[0]?.message || "Data yang dikirim tidak valid.";
    return {
      data: null,
      error: NextResponse.json(
        {
          error: firstMessage,
          fieldErrors: flattened.fieldErrors,
        },
        { status: 400 },
      ),
    };
  }

  return { data: result.data, error: null };
}

export function parseIdParam(id: string, label = "ID"): { id: number; error: null } | { id: null; error: NextResponse } {
  const parsed = z.coerce.number().int().positive().safeParse(id);
  if (!parsed.success) {
    return {
      id: null,
      error: NextResponse.json({ error: `${label} tidak valid.` }, { status: 400 }),
    };
  }
  return { id: parsed.data, error: null };
}
