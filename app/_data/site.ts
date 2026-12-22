import ardiwinata from "@/public/images/advisors/ardiwinata.jpg";
import davidN from "@/public/images/advisors/david-n.jpg";
import utusan from "@/public/images/advisors/utusan-sarumaha.jpg";
import oneDay from "@/public/images/events/one-day-with-swara.jpg";
import oneDayFull from "@/public/images/events/one-day-with-swara-full.jpg";
import pelantikan from "@/public/images/events/inauguration.jpg";
import pelantikanFull from "@/public/images/events/inauguration-full.jpg";
import talenta from "@/public/images/events/talents.jpg";

/**
 * Konten organisasi, diambil dari "Profil Organisasi SWARA" (Humas SWARA).
 * Salah ketik di PDF sudah dirapikan. Bagian bertanda TODO perlu dikonfirmasi Humas.
 */

// Set NEXT_PUBLIC_SITE_URL saat deploy (mis. https://swarakotabatam.id).
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const org = {
  name: "SWARA",
  fullName: "Solidaritas Pembawa Acara Kota Batam",
  tagline: "Elegance in Words, Excellence in Performance",
  description:
    "Wadah resmi pembawa acara, MUA, dan wedding organizer Kota Batam. Temukan MC profesional untuk wedding, acara korporat, protokoler, hingga talk show.",
  humas: { label: "Humas SWARA", phone: "0822 8778 1607" },
  handle: "swarakotabatam", // TODO: pastikan ini akun Instagram atau domain website
  area: "Tiban, Kota Batam", // TODO: alamat sekretariat lengkap
};

export const credentials = [
  { title: "Dilantik Walikota Batam", detail: "28 Oktober 2025" },
  { title: "Terdaftar Kesbangpol", detail: "Kota Batam" },
  { title: "SK Kemenkumham RI", detail: "AHU-0006700.AH.01.07 Th. 2025" },
];

export const about = {
  body: "Solidaritas Pembawa Acara Kota Batam adalah perkumpulan pembawa acara, make up artist, dan wedding organizer Kota Batam yang dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si., pada 28 Oktober 2025 di Megamall Batam. SWARA telah terdaftar di Kesbangpol Kota Batam dan memiliki SK Kemenkumham Republik Indonesia nomor AHU-0006700.AH.01.07 Tahun 2025.",
  photo: pelantikan,
};

export const sambutan = {
  from: "Drs. Ardiwinata",
  role: "Kepala Dinas Kebudayaan dan Pariwisata Kota Batam",
  text: "Solidaritas Pembawa Acara Kota Batam bukan sekadar wadah berkumpulnya para insan pembawa acara, tetapi juga menjadi mitra strategis dalam menyampaikan informasi, mengedukasi masyarakat, dan menyuarakan berbagai program pemerintah kepada publik. Melalui kemampuan komunikasi, kreativitas, serta profesionalisme para anggotanya, SWARA Kota Batam memiliki potensi besar untuk menjadi perpanjangan tangan pemerintah dan program pembangunan daerah.",
};

export const pembina = [
  {
    name: "Drs. Ardiwinata",
    role: "Pembina",
    photo: ardiwinata,
    quote:
      "SWARA adalah perpanjangan tangan pemerintah untuk masyarakat; banyak program pemerintah tersampaikan ketika mereka mengisi sebuah acara. Ini adalah bentuk loyalitas untuk negeri.",
  },
  {
    name: "Utusan Sarumaha, S.H.",
    role: "Pembina & Penasehat",
    photo: utusan,
    quote:
      "SWARA bukan sekadar suara yang terdengar, tetapi kekuatan yang menyatukan, menggerakkan, dan menghadirkan perubahan.",
  },
  {
    name: "David N",
    role: "Pembina & Penasehat",
    photo: davidN,
    // TODO: kutipan di PDF terpotong ("…semuanya boleh minum, siap")
    quote: "SWARA bagaikan mata air yang jernih, semuanya boleh minum…",
  },
];

export const visi = [
  "Menjadi organisasi pembawa acara yang terdepan dalam memberikan pelayanan kepada masyarakat.",
  "Menjadi ruang belajar terkemuka bagi pembawa acara di Kota Batam.",
  "Menjadi referensi utama dalam menjalin kerja sama dengan instansi pemerintahan dan perusahaan swasta.",
];

export const misi = [
  "Memberikan motivasi dan pelatihan langsung kepada seluruh anggota—pembawa acara, host, pembaca berita, moderator, penyiar radio, maupun presenter televisi di Kota Batam—agar percaya diri, berkarakter, berwawasan luas, cerdas, berkepribadian baik, dan berprestasi.",
  "Memberikan pembekalan materi, baik teori maupun praktik, serta berpartisipasi aktif dalam berbagai kegiatan untuk meningkatkan keterampilan dan pengetahuan anggota di bidang public speaking.",
  "Mendorong terciptanya komunitas pembawa acara yang profesional, solid, dan memiliki kepedulian sosial terhadap masyarakat.",
  "Mengembangkan jejaring kemitraan yang luas dengan berbagai pihak untuk memperluas kesempatan dan potensi anggota.",
];

export const layanan = [
  {
    id: "mc",
    title: "Master of Ceremony",
    summary: "MC profesional untuk setiap jenis acara, dari yang sakral hingga meriah.",
    tags: [
      "Wedding",
      "Corporate",
      "Protokoler",
      "Formal",
      "Non-formal",
      "Entertainment",
      "Pendidikan",
      "Religi",
      "Olahraga",
      "Brand Activation",
    ],
  },
  {
    id: "coaching",
    title: "Coaching Public Speaking",
    summary: "Pelatihan berbicara di depan umum untuk organisasi, instansi, dan calon pemimpin.",
    tags: ["Public Speaking Organisasi", "Kepemimpinan"],
  },
  {
    id: "influencer",
    title: "Influencer",
    summary: "Promosi produk dan brand lewat suara dan wajah yang dipercaya audiens Batam.",
    tags: ["Promosi Brand", "Makanan & Minuman", "Kecantikan & Perawatan"],
  },
] as const;

export const eventTypes = [
  "Wedding",
  "Corporate / Gathering",
  "Protokoler / Formal",
  "Talk Show / Podcast",
  "Pendidikan / Wisuda",
  "Religi",
  "Olahraga",
  "Brand Activation / Promosi",
  "Coaching Public Speaking",
  "Lainnya",
];

// TODO: deskripsi portofolio belum ada di PDF — minta detail & foto ke Humas.
// `gallery` = buka foto kegiatan di galeri; `href` = halaman tujuan; `wa` = pesan pembuka ke Humas.
export type PortfolioItem = { title: string; detail: string } & (
  | { gallery: GalleryKey }
  | { href: string }
  | { wa: string }
);

export const portofolio: PortfolioItem[] = [
  { title: "One Day with Swara", detail: "Program kebersamaan dan apresiasi anggota.", gallery: "oneDay" },
  {
    title: "Industri Film",
    detail: "Anggota terlibat di produksi dan akting film.",
    wa: "Halo Humas SWARA, saya ingin bertanya soal talenta SWARA untuk produksi film.",
  },
  { title: "MC All Event", detail: "Wedding, korporat, protokoler, hingga hiburan.", href: "/services" },
  {
    title: "Event Collaboration",
    detail: "Kolaborasi penyelenggaraan acara bersama mitra.",
    wa: "Halo Humas SWARA, saya ingin berkolaborasi menyelenggarakan acara bersama SWARA.",
  },
  {
    title: "Business Collaboration",
    detail: "Kerja sama dengan brand dan pelaku usaha.",
    wa: "Halo Humas SWARA, saya ingin menjajaki kerja sama brand/bisnis dengan SWARA.",
  },
];

/** `image` = potongan untuk grid; `full` = foto utuh untuk galeri (lightbox). */
export const gallery = {
  pelantikan: {
    image: pelantikan,
    full: pelantikanFull,
    alt: "Pelantikan SWARA di Megamall Batam",
    caption: "Pelantikan pengurus SWARA · Megamall Batam, 28 Oktober 2025",
  },
  talenta: {
    image: talenta,
    full: talenta,
    alt: "Kolase foto anggota SWARA",
    caption: "Talenta SWARA",
  },
  oneDay: {
    image: oneDay,
    full: oneDayFull,
    alt: "Anggota SWARA menerima piagam penghargaan pada acara One Day with Swara",
    caption: "One Day with Swara",
  },
};
export type GalleryKey = keyof typeof gallery;

/** "0878 3170 0411" → "6287831700411" */
export function toWaNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${toWaNumber(phone)}?text=${encodeURIComponent(text)}`;
}

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Layanan" },
  { href: "/members", label: "Anggota" },
  { href: "/portfolio", label: "Portofolio" },
  { href: "/articles", label: "Artikel" },
  { href: "/contact", label: "Kontak" },
];
