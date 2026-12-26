import type { SiteSettings } from "@/lib/site-settings-schema";

/**
 * Isi awal data website, diambil dari "Profil Organisasi SWARA" (Humas SWARA). Dimasukkan ke
 * database oleh `pnpm db:seed`; setelah itu website membaca database dan isinya diubah lewat
 * /admin/settings. Hanya dipakai langsung bila suatu bagian tidak ada di database.
 * Bagian bertanda TODO perlu dikonfirmasi Humas.
 */
export const defaultSiteSettings: SiteSettings = {
  identity: {
    tagline: "Elegance in Words, Excellence in Performance",
    description:
      "Wadah resmi pembawa acara, MUA, dan wedding organizer Kota Batam. Temukan MC profesional untuk wedding, acara korporat, protokoler, hingga talk show.",
    heroText:
      "SWARA adalah wadah resmi pembawa acara, MUA, dan wedding organizer Kota Batam. Kami menghadirkan MC profesional untuk wedding, acara korporat, protokoler, hingga talk show.",
  },
  contact: {
    humasLabel: "Humas SWARA",
    humasPhone: "0822 8778 1607",
    handle: "swarakotabatam", // TODO: pastikan ini akun Instagram atau domain website
    area: "Tiban, Kota Batam", // TODO: alamat sekretariat lengkap
  },
  about: {
    body: "Solidaritas Pembawa Acara Kota Batam adalah perkumpulan pembawa acara, make up artist, dan wedding organizer Kota Batam yang dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si., pada 18 November 2025 di Megamall Batam. SWARA telah terdaftar di Kesbangpol Kota Batam dan memiliki SK Kemenkumham Republik Indonesia nomor AHU-0006700.AH.01.07 Tahun 2025.",
    photo: "/images/events/inauguration.jpg",
    photoAlt: "Anggota SWARA berfoto bersama dengan piagam saat pelantikan di Megamall Batam",
    photoCaption: "Pelantikan pengurus SWARA · Megamall Batam, 18 November 2025",
  },
  advisors: {
    welcomeFrom: "Drs. Ardiwinata",
    welcomeRole: "Kepala Dinas Kebudayaan dan Pariwisata Kota Batam",
    welcomeText: "Solidaritas Pembawa Acara Kota Batam bukan sekadar wadah berkumpulnya para insan pembawa acara, tetapi juga menjadi mitra strategis dalam menyampaikan informasi, mengedukasi masyarakat, dan menyuarakan berbagai program pemerintah kepada publik. Melalui kemampuan komunikasi, kreativitas, serta profesionalisme para anggotanya, SWARA Kota Batam memiliki potensi besar untuk menjadi perpanjangan tangan pemerintah dan program pembangunan daerah.",
    people: [
      {
        name: "Drs. Ardiwinata",
        role: "Pembina",
        photo: "/images/advisors/ardiwinata.jpg",
        quote:
          "SWARA adalah perpanjangan tangan pemerintah untuk masyarakat; banyak program pemerintah tersampaikan ketika mereka mengisi sebuah acara. Ini adalah bentuk loyalitas untuk negeri.",
      },
      {
        name: "Utusan Sarumaha, S.H.",
        role: "Pembina & Penasehat",
        photo: "/images/advisors/utusan-sarumaha.jpg",
        quote:
          "SWARA bukan sekadar suara yang terdengar, tetapi kekuatan yang menyatukan, menggerakkan, dan menghadirkan perubahan.",
      },
      {
        name: "David N",
        role: "Pembina & Penasehat",
        photo: "/images/advisors/david-n.jpg",
        // TODO: kutipan di PDF terpotong ("…semuanya boleh minum, siap")
        quote: "SWARA bagaikan mata air yang jernih, semuanya boleh minum…",
      },
    ],
  },
};
