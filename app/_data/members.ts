import { waLink } from "./site";

export type Member = {
  slug: string;
  name: string;
  /** Gelar akademik/profesi, ditampilkan terpisah dari nama. */
  credential?: string;
  specialty: string;
  /** true = menangani semua jenis acara; tampil di setiap filter. */
  allEvent: boolean;
  categories: string[];
  skills?: string[];
  tagline: string;
  phone: string;
  instagram?: string;
  photo: string;
  /** Cuplikan suara 10–15 detik, di-upload lewat panel admin. */
  audio?: string;
};

export function fullName(m: Member) {
  return m.credential ? `${m.name}, ${m.credential}` : m.name;
}

export function instagramUrl(handle: string) {
  return `https://instagram.com/${handle}`;
}

/** Isi berbagi profil. Link-nya halaman khusus satu MC (/profil), bukan profil di website (/mc). */
export function memberShareData(m: Pick<Member, "slug" | "name" | "specialty"> & { credential?: string | null }, origin: string) {
  const name = m.credential ? `${m.name}, ${m.credential}` : m.name;
  return {
    title: `${name} — SWARA Kota Batam`,
    text: `Coba lihat profil MC ini: ${name} (${m.specialty}), anggota SWARA Kota Batam.`,
    url: `${origin}/profil/${m.slug}`,
  };
}

/** Chat WhatsApp langsung ke anggota, dengan pembuka yang tinggal dilengkapi pengunjung. */
export function memberChatLink(m: Member) {
  return waLink(
    m.phone,
    `Halo Kak ${m.name.split(" ")[0]}, saya melihat profil Anda di website SWARA dan ingin menanyakan ketersediaan sebagai MC.\n\nJenis acara: \nTanggal: \nLokasi: `,
  );
}
