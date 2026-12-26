/** Mengembalikan nilai environment variable, atau error bila belum diisi. Sengaja tanpa nilai default. */
export function requireEnv(name: string, value: string | undefined = process.env[name]): string {
  if (!value?.trim()) {
    throw new Error(`Environment variable ${name} belum diisi. Tambahkan di file .env (lihat .env.example).`);
  }
  return value;
}

/** Wajib ada agar website bisa berjalan; diperiksa di next.config.ts saat dev, build, dan start. */
export const APP_ENV_VARS = ["DATABASE_URL", "AUTH_SECRET", "UPLOAD_DIR", "NEXT_PUBLIC_SITE_URL"];
