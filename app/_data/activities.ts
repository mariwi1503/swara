import type { StaticImageData } from "next/image";
import oneDayFull from "@/public/images/events/one-day-with-swara-full.jpg";
import pelantikanFull from "@/public/images/events/inauguration-full.jpg";
import pelajar1 from "@/public/images/activities/kelas-public-speaking-pelajar-1.jpg";
import pelajar2 from "@/public/images/activities/kelas-public-speaking-pelajar-2.jpg";
import pelajar3 from "@/public/images/activities/kelas-public-speaking-pelajar-3.jpg";
import pelajar4 from "@/public/images/activities/kelas-public-speaking-pelajar-4.jpg";
import kampus1 from "@/public/images/activities/swara-goes-to-campus-1.jpg";
import kampus2 from "@/public/images/activities/swara-goes-to-campus-2.jpg";
import kampus3 from "@/public/images/activities/swara-goes-to-campus-3.jpg";
import kampus4 from "@/public/images/activities/swara-goes-to-campus-4.jpg";
import instansi1 from "@/public/images/activities/coaching-public-speaking-instansi-1.jpg";
import instansi2 from "@/public/images/activities/coaching-public-speaking-instansi-2.jpg";
import instansi3 from "@/public/images/activities/coaching-public-speaking-instansi-3.jpg";
import instansi4 from "@/public/images/activities/coaching-public-speaking-instansi-4.jpg";
import berbagi1 from "@/public/images/activities/swara-berbagi-1.jpg";
import berbagi2 from "@/public/images/activities/swara-berbagi-2.jpg";
import berbagi3 from "@/public/images/activities/swara-berbagi-3.jpg";
import berbagi4 from "@/public/images/activities/swara-berbagi-4.jpg";
import festival1 from "@/public/images/activities/kolaborasi-festival-pesisir-1.jpg";
import festival2 from "@/public/images/activities/kolaborasi-festival-pesisir-2.jpg";
import festival3 from "@/public/images/activities/kolaborasi-festival-pesisir-3.jpg";
import festival4 from "@/public/images/activities/kolaborasi-festival-pesisir-4.jpg";
import latihan1 from "@/public/images/activities/latihan-rutin-anggota-1.jpg";
import latihan2 from "@/public/images/activities/latihan-rutin-anggota-2.jpg";
import latihan3 from "@/public/images/activities/latihan-rutin-anggota-3.jpg";
import latihan4 from "@/public/images/activities/latihan-rutin-anggota-4.jpg";

/**
 * Isi halaman Galeri (/activities): judul, deskripsi singkat, waktu, dan foto. Kartu langsung
 * membuka fotonya satu layar penuh. Urutan tampil otomatis dari tanggal terbaru; kegiatan tanpa tanggal di akhir.
 *
 * - Kegiatan tanpa `dummy` memakai fakta dari "Profil Organisasi SWARA" (Humas SWARA).
 *   Bagian bertanda TODO perlu dilengkapi/dikonfirmasi Humas.
 * - Kegiatan `dummy: true` adalah contoh isi untuk melihat tampilan (judul, waktu, dan lokasi
 *   rekaan). Fotonya dari Unsplash (Unsplash License: gratis, termasuk komersial; kredit
 *   fotografer tetap dicantumkan di galeri). Ganti dengan kegiatan dan foto asli sebelum rilis.
 */

export type PhotoCredit = { name: string; url: string; source: string; photoUrl: string };

export type ActivityPhoto = { src: StaticImageData; alt: string; credit?: PhotoCredit };

export type Activity = {
  slug: string;
  title: string;
  /** Deskripsi singkat (satu-dua kalimat), tampil saat foto dibuka. */
  description: string;
  /** Tanggal pelaksanaan, "YYYY-MM-DD". */
  date?: string;
  /** Jam pelaksanaan, mis. "08.30–12.00 WIB". */
  time?: string;
  location?: string;
  /** Foto pertama dipakai sebagai sampul. */
  photos: ActivityPhoto[];
  /** Slug artikel terkait di /articles (tautan "Baca artikel" di galeri). */
  article?: string;
  dummy?: true;
};

const unsplash = (name: string, handle: string, photo: string): PhotoCredit => ({
  name,
  url: `https://unsplash.com/@${handle}`,
  source: "Unsplash",
  photoUrl: `https://unsplash.com/photos/${photo}`,
});

const all: Activity[] = [
  {
    slug: "pelantikan-swara",
    title: "Pelantikan SWARA oleh Walikota Batam",
    description:
      "Pengurus Solidaritas Pembawa Acara Kota Batam dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si.",
    date: "2025-10-28",
    // TODO: jam pelantikan belum ada di PDF; minta ke Humas.
    location: "Megamall Batam",
    photos: [
      { src: pelantikanFull, alt: "Pengurus dan anggota SWARA berfoto bersama di Megamall Batam usai pelantikan" },
    ],
    article: "swara-resmi-dilantik-walikota-batam",
  },
  {
    slug: "one-day-with-swara",
    title: "One Day with Swara",
    description: "Program kebersamaan dan apresiasi: sejumlah anggota SWARA menerima piagam penghargaan.",
    // TODO: tanggal, jam, lokasi, dan foto lain One Day with Swara belum ada di PDF; minta ke Humas.
    photos: [
      {
        src: oneDayFull,
        alt: "Anggota SWARA berfoto bersama memegang piagam penghargaan pada acara One Day with Swara",
      },
    ],
    article: "one-day-with-swara",
  },

  // ───── DUMMY: contoh isi, ganti dengan kegiatan asli ─────
  {
    dummy: true,
    slug: "kelas-public-speaking-pelajar",
    title: "Kelas Public Speaking untuk Pelajar",
    description: "Anggota SWARA mengajak pelajar SMA berlatih berbicara di depan kelas dengan percaya diri.",
    date: "2026-11-14",
    time: "08.30–12.00 WIB",
    location: "Aula sekolah, Batam Kota",
    photos: [
      {
        src: pelajar1,
        alt: "Pembicara menyampaikan materi di depan kelas berisi pelajar",
        credit: unsplash("Herlambang Tinasih Gusti", "tinasihgusti", "a-man-standing-in-front-of-a-group-of-people-3kc_75Rdgyk"),
      },
      {
        src: pelajar2,
        alt: "Peserta kelas menyimak pemateri yang berdiri di depan ruangan",
        credit: unsplash("Vitaly Gariev", "silverkblack", "teacher-instructing-students-in-a-classroom-setting-MWdcDtDTq9E"),
      },
      {
        src: pelajar3,
        alt: "Peserta mengangkat tangan untuk bertanya kepada pemateri",
        credit: unsplash("Vitaly Gariev", "silverkblack", "teacher-asking-a-question-to-students-in-a-classroom-BBetMyb5ePA"),
      },
      {
        src: pelajar4,
        alt: "Suasana kelas saat pemateri menjelaskan sambil berjalan di antara meja",
        credit: unsplash("Vitaly Gariev", "silverkblack", "teacher-instructing-students-in-a-classroom-lecture-u6OsIM1ZEnk"),
      },
    ],
  },
  {
    dummy: true,
    slug: "swara-goes-to-campus",
    title: "SWARA Goes to Campus: Berani Bicara",
    description: "Seminar public speaking untuk mahasiswa, dari teknik dasar hingga tampil sebagai MC acara kampus.",
    date: "2026-09-19",
    time: "13.00–16.00 WIB",
    location: "Auditorium kampus, Batam",
    photos: [
      {
        src: kampus1,
        alt: "Pembicara di panggung auditorium di hadapan ratusan peserta",
        credit: unsplash("Marwen Larafa", "marwen_larafa", "speaker-presenting-to-large-audience-in-auditorium-_96edJ8IVC4"),
      },
      {
        src: kampus2,
        alt: "Peserta seminar memenuhi auditorium yang disorot lampu panggung",
        credit: unsplash("Marwen Larafa", "marwen_larafa", "speaker-presenting-to-a-large-audience-in-an-auditorium-qzO9a6oQ8AM"),
      },
      {
        src: kampus3,
        alt: "Peserta duduk di ruang kuliah sambil menyimak presentasi",
        credit: unsplash("Ufoma Ojo", "ladyufoma001", "audience-seated-in-a-lecture-hall-watching-a-presentation-1jvRMi8V1U0"),
      },
      {
        src: kampus4,
        alt: "Deretan kursi merah auditorium terisi peserta seminar",
        credit: unsplash("Ufoma Ojo", "ladyufoma001", "audience-seated-in-a-large-auditorium-with-red-chairs-fOHSpL58_3w"),
      },
    ],
  },
  {
    dummy: true,
    slug: "coaching-public-speaking-instansi",
    title: "Coaching Public Speaking untuk Mitra Instansi",
    description: "Pelatihan sehari bagi pegawai mitra instansi agar lebih percaya diri saat presentasi dan memimpin rapat.",
    date: "2026-07-23",
    time: "09.00–15.00 WIB",
    location: "Ruang pertemuan mitra, Batam Centre",
    photos: [
      {
        src: instansi1,
        alt: "Pemateri menjelaskan data di layar besar kepada peserta pelatihan",
        credit: unsplash("Vitaly Gariev", "silverkblack", "man-presenting-data-on-a-large-screen-to-colleagues-6CfjB_bQ_FY"),
      },
      {
        src: instansi2,
        alt: "Peserta pelatihan berdiskusi dengan pemateri di ruang rapat",
        credit: unsplash("Vitaly Gariev", "silverkblack", "man-presenting-to-colleagues-in-a-modern-office-setting-SvYifX5HkeQ"),
      },
      {
        src: instansi3,
        alt: "Peserta menyimak pemateri yang berdiri di depan ruangan kantor",
        credit: unsplash("Austin Distel", "austindistel", "man-standing-in-front-of-group-of-men-rxpThOwuVgE"),
      },
      {
        src: instansi4,
        alt: "Ruang pelatihan dengan layar proyektor dan peserta yang duduk menyimak",
        credit: unsplash("Quilia", "heyquilia", "a-group-of-people-in-a-room-with-a-projector-screen-1-aA2Fadydc"),
      },
    ],
  },
  {
    dummy: true,
    slug: "kolaborasi-festival-pesisir",
    title: "Kolaborasi MC di Festival Musik Pesisir",
    description: "Anggota SWARA bergantian memandu panggung festival musik sepanjang sore hingga malam.",
    date: "2026-05-16",
    time: "16.00–23.00 WIB",
    location: "Kawasan pesisir, Batam",
    photos: [
      {
        src: festival1,
        alt: "Penonton memadati area festival di depan panggung pada siang hari",
        credit: unsplash("Tony Pham", "tonyphamvn", "people-gathering-on-green-grass-field-during-daytime-FUmDe-Bx1LA"),
      },
      {
        src: festival2,
        alt: "Penonton mengangkat tangan di depan panggung yang disorot lampu ungu",
        credit: unsplash("Hanny Naibaho", "hannynaibaho", "group-of-people-raising-there-hands-in-concert-aWXVxy8BSzc"),
      },
      {
        src: festival3,
        alt: "Panggung festival dengan layar besar di hadapan kerumunan penonton",
        credit: unsplash("Colin Lloyd", "onthesearchforpineapples", "people-gathering-on-concert-during-daytime-eiQqGBAMgIE"),
      },
      {
        src: festival4,
        alt: "Konfeti berjatuhan di atas penonton saat pertunjukan malam",
        credit: unsplash("Nicolás Flor", "nicolasflor", "confetti-falls-on-a-crowd-at-a-concert-zd-N0n2Xqqw"),
      },
    ],
  },
  {
    dummy: true,
    slug: "swara-berbagi",
    title: "SWARA Berbagi: Paket Sembako untuk Warga",
    description: "Anggota SWARA mengemas dan membagikan paket sembako kepada warga sekitar.",
    date: "2026-03-08",
    time: "13.00–17.30 WIB",
    location: "Batu Aji, Batam",
    photos: [
      {
        src: berbagi1,
        alt: "Relawan bermasker mengemas paket ke dalam kantong kertas di bawah tenda",
        credit: unsplash("Ismael Paramo", "ismaelparamo", "women-packing-food-bags-at-distribution-Cns0h4ypRyA"),
      },
      {
        src: berbagi2,
        alt: "Relawan bersarung tangan memasukkan bahan makanan ke kantong plastik",
        credit: unsplash("Joel Muniz", "jmuniz", "people-packing-food-in-plastic-bags-qvzjG2pF4bE"),
      },
      {
        src: berbagi3,
        alt: "Tiga relawan berkaus kuning bertuliskan Volunteers",
        credit: unsplash("Rashpal Singh", "rashpalsingh", "three-men-wearing-yellow-volunteers-shirts-qKVSEuBT5EY"),
      },
      {
        src: berbagi4,
        alt: "Relawan menaikkan kardus bantuan ke bak mobil",
        credit: unsplash("Joel Muniz", "jmuniz", "people-loading-strawberry-boxes-onto-truck-A4Ax1ApccfA"),
      },
    ],
  },
  {
    dummy: true,
    slug: "latihan-rutin-anggota",
    title: "Latihan Rutin & Sharing Session Anggota",
    description: "Anggota SWARA berbagi pengalaman di panggung dan saling memberi masukan lewat latihan bersama.",
    date: "2026-01-24",
    time: "19.00–21.30 WIB",
    location: "Batam",
    photos: [
      {
        src: latihan1,
        alt: "Anggota duduk mengelilingi meja dan berdiskusi",
        credit: unsplash("Redd Francisco", "reddfrancisco", "talking-people-sitting-beside-table-PTRzqc_h1r4"),
      },
      {
        src: latihan2,
        alt: "Pembicara berlatih di panggung dengan mikrofon",
        credit: unsplash("Jametlene Reskp", "reskp", "a-woman-standing-on-a-stage-with-a-microphone-9zutjaUEN3Q"),
      },
      {
        src: latihan3,
        alt: "Pembicara berbicara di podium di hadapan peserta",
        credit: unsplash("charlesdeluvio", "charlesdeluvio", "woman-speaking-at-brick-walled-conference-wn7dOzUh3Rs"),
      },
      {
        src: latihan4,
        alt: "Mikrofon di atas stand dengan latar ruangan yang buram",
        credit: unsplash("Kane Reinholdtsen", "kanereinholdtsen", "silver-corded-microphone-in-shallow-focus-photography-LETdkk7wHQk"),
      },
    ],
  },
];

/** Terbaru di atas; kegiatan tanpa tanggal di akhir. */
export const activities = [...all].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

export function getActivity(slug: string) {
  return activities.find((a) => a.slug === slug);
}

const longDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-14" → "Sabtu, 14 November 2026" (long) atau "14 November 2026". */
export function formatActivityDate(date: string, style: "long" | "short" = "short") {
  return (style === "long" ? longDate : shortDate).format(new Date(`${date}T00:00:00Z`));
}
