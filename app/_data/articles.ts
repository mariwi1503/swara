import oneDayFull from "@/public/images/events/one-day-with-swara-full.jpg";
import pelantikanFull from "@/public/images/events/inauguration-full.jpg";
import weddingPhoto from "@/public/images/articles/tujuh-pertanyaan-sebelum-memilih-mc-pernikahan.jpg";
import stageFrightPhoto from "@/public/images/articles/mengatasi-demam-panggung.jpg";
import rolesPhoto from "@/public/images/articles/mc-moderator-atau-host.jpg";
import rundownPhoto from "@/public/images/articles/menyusun-rundown-acara-korporat.jpg";
import formalPhoto from "@/public/images/articles/menyebut-sapaan-dalam-acara-resmi.jpg";
import voicePhoto from "@/public/images/articles/merawat-suara-untuk-pembawa-acara.jpg";
import { misi, pembina, sambutan } from "./site";

/**
 * Artikel SWARA. Urutan tampil otomatis dari tanggal terbaru; artikel tanpa tanggal di akhir.
 *
 * - Artikel tanpa `dummy` memakai fakta dari "Profil Organisasi SWARA" (Humas SWARA).
 *   Bagian bertanda TODO perlu dilengkapi/dikonfirmasi Humas.
 * - Foto artikel dummy dari Unsplash (Unsplash License: gratis, termasuk komersial; kredit
 *   fotografer tetap dicantumkan sebagai bentuk apresiasi).
 * - Artikel `dummy: true` adalah contoh isi untuk melihat tampilan. Halamannya diberi
 *   noindex dan tidak masuk sitemap. Hapus atau ganti dengan tulisan asli sebelum rilis.
 */

import type { Article } from "./article-types";

export * from "./article-types";

const all: Article[] = [
  {
    slug: "swara-resmi-dilantik-walikota-batam",
    title: "SWARA resmi dilantik Walikota Batam",
    excerpt:
      "Solidaritas Pembawa Acara Kota Batam dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si., pada 18 November 2025 di Megamall Batam.",
    category: "Organisasi",
    date: "2025-10-28",
    cover: pelantikanFull,
    coverAlt: "Pengurus dan anggota SWARA berfoto bersama di Megamall Batam usai pelantikan",
    body: [
      {
        type: "p",
        text: "Solidaritas Pembawa Acara (SWARA) Kota Batam resmi dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si., pada 18 November 2025 di Megamall Batam.",
      },
      {
        type: "p",
        text: "SWARA adalah perkumpulan pembawa acara, make up artist, dan wedding organizer Kota Batam. Selain dilantik, SWARA telah terdaftar di Kesbangpol Kota Batam dan memiliki SK Kemenkumham Republik Indonesia nomor AHU-0006700.AH.01.07 Tahun 2025.",
      },
      { type: "h2", text: "Mitra strategis pemerintah" },
      {
        type: "p",
        text: `Kepala Dinas Kebudayaan dan Pariwisata Kota Batam, ${sambutan.from}, dalam sambutannya untuk SWARA menyebut organisasi ini lebih dari sekadar tempat berkumpul para pembawa acara.`,
      },
      { type: "quote", text: sambutan.text, by: sambutan.from, role: sambutan.role },
      { type: "h2", text: "Arah ke depan" },
      {
        type: "p",
        text: "SWARA menargetkan diri menjadi organisasi pembawa acara yang terdepan dalam memberikan pelayanan kepada masyarakat, ruang belajar terkemuka bagi pembawa acara di Kota Batam, serta referensi utama dalam menjalin kerja sama dengan instansi pemerintahan dan perusahaan swasta.",
      },
    ],
  },
  {
    slug: "one-day-with-swara",
    title: "One Day with Swara: apresiasi untuk para anggota",
    excerpt:
      "Lewat One Day with Swara, SWARA Kota Batam memberikan piagam penghargaan kepada anggotanya sebagai bentuk kebersamaan dan apresiasi.",
    category: "Kegiatan",
    // TODO: tanggal, lokasi, dan rangkaian acara One Day with Swara belum ada di PDF; minta ke Humas.
    cover: oneDayFull,
    coverAlt: "Anggota SWARA berfoto bersama memegang piagam penghargaan pada acara One Day with Swara",
    body: [
      {
        type: "p",
        text: "One Day with Swara adalah program kebersamaan dan apresiasi bagi anggota Solidaritas Pembawa Acara (SWARA) Kota Batam. Pada kegiatan ini, sejumlah anggota menerima piagam penghargaan atas peran mereka.",
      },
      {
        type: "p",
        text: `Kegiatan seperti ini sejalan dengan salah satu misi SWARA: ${lowerFirst(misi[2])}`,
      },
      { type: "quote", text: pembina[1].quote, by: pembina[1].name, role: `${pembina[1].role} SWARA` },
    ],
  },

  // ───── DUMMY: contoh isi, ganti dengan tulisan asli ─────
  {
    dummy: true,
    slug: "tujuh-pertanyaan-sebelum-memilih-mc-pernikahan",
    title: "7 pertanyaan sebelum memilih MC pernikahan",
    excerpt:
      "MC menentukan alur dan suasana hari bahagia Anda. Ajukan tujuh pertanyaan ini sebelum menandatangani kesepakatan.",
    category: "Tips",
    date: "2026-12-10",
    cover: weddingPhoto,
    coverAlt: "Pengantin berjalan di antara tamu yang bersorak di acara pernikahan",
    credit: { name: "Victoria Priessnitz", url: "https://unsplash.com/@victoriapriessnitz", source: "Unsplash", photoUrl: "https://unsplash.com/photos/bride-and-groom-standing-beside-brown-wooden-wall-JFAPl7brL6U" },
    body: [
      {
        type: "p",
        text: "Dekorasi dan katering sering mendapat perhatian paling besar saat menyiapkan pernikahan. Padahal, MC adalah orang yang memegang mikrofon sepanjang acara: ia menjaga waktu, menghidupkan suasana, dan memastikan setiap momen penting tidak terlewat.",
      },
      { type: "h2", text: "Pertanyaan yang perlu diajukan" },
      {
        type: "ul",
        items: [
          "Sudah berapa kali memandu pernikahan dengan adat atau konsep yang sama dengan acara kami?",
          "Apakah bisa membawakan acara dalam dua bahasa atau bahasa daerah tertentu?",
          "Bagaimana cara berkoordinasi dengan wedding organizer, keluarga, dan pengisi acara?",
          "Apakah ada sesi technical meeting atau gladi sebelum hari H?",
          "Pakaian seperti apa yang akan dikenakan, dan apakah bisa menyesuaikan tema?",
          "Apa rencana cadangan jika jadwal mundur atau ada kendala teknis?",
          "Apa saja yang termasuk dalam biaya, dan bagaimana ketentuan pembatalan?",
        ],
      },
      {
        type: "p",
        text: "Jawaban yang jelas dan tenang biasanya menjadi tanda MC yang berpengalaman. Jangan ragu meminta contoh video atau rekaman suara agar Anda bisa menilai gaya bawaannya.",
      },
    ],
  },
  {
    dummy: true,
    slug: "mengatasi-demam-panggung",
    title: "Mengatasi demam panggung: latihan sederhana sebelum naik panggung",
    excerpt:
      "Gugup itu wajar, bahkan bagi pembawa acara berpengalaman. Kuncinya bukan menghilangkan rasa gugup, tetapi mengelolanya.",
    category: "Tips",
    date: "2026-11-24",
    cover: stageFrightPhoto,
    coverAlt: "Pembicara di atas panggung menghadap ratusan penonton",
    credit: { name: "Miguel Henriques", url: "https://unsplash.com/@miguel_photo", source: "Unsplash", photoUrl: "https://unsplash.com/photos/man-speaking-in-front-of-crowd-RfiBK6Y_upQ" },
    body: [
      {
        type: "p",
        text: "Jantung berdebar, tangan dingin, dan suara bergetar adalah reaksi alami tubuh saat menghadapi sorotan. Energi itu bisa diarahkan menjadi semangat di atas panggung bila dikelola dengan benar.",
      },
      { type: "h2", text: "Sebelum acara" },
      {
        type: "ul",
        items: [
          "Kuasai pembukaan: hafalkan dua atau tiga kalimat pertama agar awal acara berjalan mulus.",
          "Datang lebih awal untuk mengenal ruangan, posisi mikrofon, dan arah pandang ke audiens.",
          "Lakukan pernapasan perut: tarik napas empat hitungan, tahan empat, embuskan enam.",
        ],
      },
      { type: "h2", text: "Di atas panggung" },
      {
        type: "p",
        text: "Cari beberapa wajah yang ramah di beberapa sudut ruangan dan bicaralah seolah kepada mereka. Bila lupa susunan kata, berhenti sejenak dan tersenyum: jeda yang tenang terlihat jauh lebih profesional daripada kata yang terburu-buru.",
      },
    ],
  },
  {
    dummy: true,
    slug: "mc-moderator-atau-host",
    title: "MC, moderator, atau host? Kenali bedanya",
    excerpt:
      "Tiga peran ini sama-sama memegang mikrofon, tetapi tugasnya berbeda. Memilih peran yang tepat membuat acara lebih efektif.",
    category: "Wawasan",
    date: "2026-11-05",
    cover: rolesPhoto,
    coverAlt: "Pembawa acara memegang mikrofon di depan audiens",
    credit: { name: "Dámaris Azócar", url: "https://unsplash.com/@az_damariss", source: "Unsplash", photoUrl: "https://unsplash.com/photos/a-woman-standing-in-front-of-a-crowd-holding-a-microphone-NK02ShlfWDM" },
    body: [
      {
        type: "p",
        text: "Dalam percakapan sehari-hari, istilah MC, moderator, dan host sering dipakai bergantian. Di dunia acara, ketiganya punya fokus yang berbeda.",
      },
      { type: "h2", text: "MC (Master of Ceremony)" },
      {
        type: "p",
        text: "MC memandu jalannya acara dari awal sampai akhir sesuai rundown: membuka acara, memperkenalkan pengisi acara, menjaga waktu, dan menutup acara.",
      },
      { type: "h2", text: "Moderator" },
      {
        type: "p",
        text: "Moderator memimpin sesi diskusi atau seminar. Tugasnya mengatur giliran bicara narasumber, menjaga diskusi tetap pada topik, dan memandu tanya jawab.",
      },
      { type: "h2", text: "Host" },
      {
        type: "p",
        text: "Host lebih banyak ditemui di program hiburan, talk show, atau podcast. Ia membangun interaksi dengan bintang tamu dan penonton, sehingga kepribadian dan spontanitas menjadi kekuatan utamanya.",
      },
    ],
  },
  {
    dummy: true,
    slug: "menyusun-rundown-acara-korporat",
    title: "Menyusun rundown acara korporat yang rapi",
    excerpt:
      "Rundown yang baik membuat semua pihak bergerak dengan irama yang sama. Berikut kerangka sederhana untuk acara kantor Anda.",
    category: "Tips",
    date: "2026-10-18",
    cover: rundownPhoto,
    coverAlt: "Ruang konferensi dengan meja bundar dan tiga layar proyektor",
    credit: { name: "CHUTTERSNAP", url: "https://unsplash.com/@chuttersnap", source: "Unsplash", photoUrl: "https://unsplash.com/photos/conference-room-with-round-tables-Q_KdjKxntH8" },
    body: [
      {
        type: "p",
        text: "Rundown bukan sekadar daftar jam. Rundown adalah alat komunikasi antara panitia, MC, operator suara, dan pengisi acara, sehingga harus mudah dibaca semua orang.",
      },
      { type: "h2", text: "Kolom yang sebaiknya ada" },
      {
        type: "ul",
        items: [
          "Waktu mulai dan durasi setiap segmen.",
          "Nama segmen dan penanggung jawabnya.",
          "Kebutuhan teknis: musik, video, mikrofon tambahan, atau pencahayaan.",
          "Catatan untuk MC, misalnya nama dan jabatan yang harus disebut dengan benar.",
        ],
      },
      {
        type: "p",
        text: "Sisihkan 10–15 persen waktu sebagai cadangan. Acara korporat hampir selalu mengalami pergeseran, dan cadangan waktu inilah yang membuat acara tetap selesai tepat waktu.",
      },
    ],
  },
  {
    dummy: true,
    slug: "menyebut-sapaan-dalam-acara-resmi",
    title: "Menyebut sapaan dalam acara resmi tanpa keliru",
    excerpt:
      "Salah menyebut nama atau jabatan tamu kehormatan bisa mengurangi wibawa acara. Ini prinsip dasar yang perlu dipegang pembawa acara.",
    category: "Wawasan",
    date: "2026-09-27",
    cover: formalPhoto,
    coverAlt: "Audiens berbusana formal duduk di ruang acara",
    credit: { name: "Headway", url: "https://unsplash.com/@headwayio", source: "Unsplash", photoUrl: "https://unsplash.com/photos/crowd-of-people-sitting-on-chairs-inside-room-F2KRf_QfCqw" },
    body: [
      {
        type: "p",
        text: "Dalam acara resmi, sapaan pembuka adalah bentuk penghormatan kepada tamu. Karena itu, pembawa acara perlu menyiapkannya dengan teliti, bukan mengandalkan ingatan di atas panggung.",
      },
      {
        type: "ul",
        items: [
          "Minta daftar tamu kehormatan yang sudah dikonfirmasi panitia menjelang acara dimulai.",
          "Urutkan sapaan dari jabatan tertinggi, sesuai ketentuan protokol yang berlaku di instansi penyelenggara.",
          "Periksa ejaan nama, gelar, dan jabatan; tanyakan cara pelafalan nama yang jarang ditemui.",
          "Bila pejabat diwakilkan, sebutkan dengan jelas siapa yang mewakili.",
        ],
      },
      {
        type: "p",
        text: "Ketelitian kecil seperti ini sering tidak disadari audiens ketika benar, tetapi langsung terasa ketika salah.",
      },
    ],
  },
  {
    dummy: true,
    slug: "merawat-suara-untuk-pembawa-acara",
    title: "Suara adalah alat kerja: merawat vokal untuk pembawa acara",
    excerpt:
      "Pembawa acara bisa berbicara berjam-jam dalam sehari. Kebiasaan sederhana ini membantu suara tetap jernih sampai akhir acara.",
    category: "Tips",
    date: "2026-09-08",
    cover: voicePhoto,
    coverAlt: "Mikrofon vintage berwarna perak dengan latar ungu",
    credit: { name: "Matt Botsford", url: "https://unsplash.com/@mattbotsford", source: "Unsplash", photoUrl: "https://unsplash.com/photos/vintage-microphone-with-purple-background-OKLqGsCT8qs" },
    body: [
      {
        type: "p",
        text: "Seperti atlet merawat otot, pembawa acara perlu merawat pita suara. Suara yang serak di tengah acara bukan hanya mengganggu pendengar, tetapi juga melelahkan pembicaranya.",
      },
      {
        type: "ul",
        items: [
          "Minum air putih bersuhu ruang secara berkala, bukan sekaligus banyak.",
          "Lakukan pemanasan ringan: bersenandung, lip trill, dan latihan artikulasi.",
          "Biarkan mikrofon yang bekerja; tidak perlu berteriak untuk terdengar jelas.",
          "Istirahatkan suara di sela segmen dan cukupi waktu tidur sebelum hari H.",
        ],
      },
      {
        type: "p",
        text: "Jika suara serak berlangsung lama atau terasa nyeri, sebaiknya periksakan ke tenaga kesehatan.",
      },
    ],
  },
];

/** Terbaru dulu; artikel tanpa tanggal di akhir dengan urutan seperti ditulis. */
export const articles: Article[] = [...all].sort((a, b) => {
  if (a.date && b.date) return b.date.localeCompare(a.date);
  return a.date ? -1 : b.date ? 1 : 0;
});

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
