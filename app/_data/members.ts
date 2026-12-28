import { waLink } from "./site";

export type Member = {
  id: number;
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
  /** Waktu data dibuat (ISO 8601), untuk urutan terbaru/terlama. */
  createdAt: string;
};

type Sortable = Pick<Member, "id" | "name" | "createdAt">;

/** Pembanding urutan anggota; ID dipakai bila waktunya sama (mis. hasil impor sekaligus). */
export const memberSorters = {
  name_asc: (a: Sortable, b: Sortable) => a.name.localeCompare(b.name, "id"),
  name_desc: (a: Sortable, b: Sortable) => b.name.localeCompare(a.name, "id"),
  newest: (a: Sortable, b: Sortable) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id,
  oldest: (a: Sortable, b: Sortable) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id,
};
export type MemberSort = keyof typeof memberSorters;

export const memberSortOptions: { value: MemberSort; label: string }[] = [
  { value: "name_asc", label: "Nama (A → Z)" },
  { value: "name_desc", label: "Nama (Z → A)" },
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
];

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
