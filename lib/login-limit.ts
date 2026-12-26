import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;
const BLOCK_MINUTES = 15;

type Attempt = {
  /** false: sudah diblokir, password tidak boleh diperiksa. */
  allowed: boolean;
  /** Sisa percobaan bila yang ini ternyata salah. */
  remaining: number;
  /** Sisa waktu blokir. */
  retrySeconds: number;
};

/**
 * Mencatat satu percobaan login SEBELUM password diperiksa, dalam satu perintah SQL, agar banyak
 * permintaan serentak tidak bisa melewati batas. Dihitung per email, bukan per IP, karena alamat IP
 * mudah diganti atau dipalsukan. Email yang tidak terdaftar ikut dihitung supaya pesannya sama.
 * Percobaan selama diblokir tidak memperpanjang waktu blokir.
 */
export async function registerLoginAttempt(email: string): Promise<Attempt> {
  // MySQL menjalankan SET berurutan: baris `expires_at` memakai nilai `attempts` yang baru.
  await prisma.$executeRaw`
    INSERT INTO login_attempts (email, attempts, expires_at)
    VALUES (${email}, 1, UTC_TIMESTAMP(3) + INTERVAL ${BLOCK_MINUTES} MINUTE)
    ON DUPLICATE KEY UPDATE
      attempts = IF(expires_at <= UTC_TIMESTAMP(3), 1, attempts + 1),
      expires_at = IF(attempts <= ${MAX_ATTEMPTS}, UTC_TIMESTAMP(3) + INTERVAL ${BLOCK_MINUTES} MINUTE, expires_at)`;

  const [row] = await prisma.$queryRaw<{ attempts: number; seconds: number | bigint }[]>`
    SELECT attempts, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), expires_at) AS seconds
    FROM login_attempts WHERE email = ${email}`;

  // Baris bisa hilang bila login lain untuk email yang sama baru saja berhasil.
  const attempts = row?.attempts ?? 1;
  return {
    allowed: attempts <= MAX_ATTEMPTS,
    remaining: Math.max(0, MAX_ATTEMPTS - attempts),
    retrySeconds: Math.max(1, Number(row?.seconds ?? 0)),
  };
}

/** Login berhasil: hitungan email ini dihapus, sekalian catatan lama yang sudah lewat. */
export async function clearLoginAttempts(email: string): Promise<void> {
  await prisma.$executeRaw`DELETE FROM login_attempts WHERE email = ${email} OR expires_at <= UTC_TIMESTAMP(3)`;
}
