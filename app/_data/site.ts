import { requireEnv } from "@/lib/env";

/** Nama organisasi; tetap, tidak diatur lewat admin. */
export const ORG_NAME = "SWARA";
export const ORG_FULL_NAME = "Solidaritas Pembawa Acara Kota Batam";

// Nilainya ditulis langsung (bukan hanya namanya) agar Next.js bisa menyertakannya di kode browser.
export const SITE_URL = requireEnv("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL);

/** "0878 3170 0411" → "6287831700411" */
export function toWaNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${toWaNumber(phone)}?text=${encodeURIComponent(text)}`;
}

type HumasContact = { humasLabel: string; humasPhone: string };

/** Chat ke Humas untuk pertanyaan umum. */
export function humasChatLink({ humasLabel, humasPhone }: HumasContact) {
  return waLink(humasPhone, `Halo ${humasLabel}, saya ingin bertanya.`);
}

/** Chat ke Humas untuk minta saran MC, dengan detail acara yang tinggal dilengkapi pengunjung. */
export function humasAdviceLink({ humasLabel, humasPhone }: HumasContact) {
  return waLink(
    humasPhone,
    `Halo ${humasLabel}, saya sedang mencari MC untuk acara saya. Boleh minta saran MC yang cocok?\n\nJenis acara: \nTanggal: \nLokasi: `,
  );
}

export const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/services", label: "Layanan" },
  { href: "/members", label: "Anggota" },
  { href: "/activities", label: "Galeri" },
  { href: "/articles", label: "Artikel" },
  { href: "/contact", label: "Kontak" },
];
