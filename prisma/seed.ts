import "dotenv/config";
import bcrypt from "bcryptjs";
import { defaultSiteSettings } from "../app/_data/site-settings";
import { requireEnv } from "../lib/env";
import { prisma } from "../lib/prisma";
import { emailAddress } from "../lib/validators";

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

const initialArticles = [
  {
    slug: "swara-resmi-dilantik-walikota-batam",
    title: "SWARA resmi dilantik Walikota Batam",
    excerpt:
      "Solidaritas Pembawa Acara Kota Batam dilantik oleh Walikota Batam, Dr. H. Amsakar Achmad, M.Si., pada 18 November 2025 di Megamall Batam.",
    category: "Organisasi",
    date: "2025-11-18",
    coverUrl: "/images/events/inauguration-full.jpg",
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
        text: "Kepala Dinas Kebudayaan dan Pariwisata Kota Batam, Drs. Ardiwinata, dalam sambutannya untuk SWARA menyebut organisasi ini lebih dari sekadar tempat berkumpul para pembawa acara.",
      },
      {
        type: "quote",
        text: "Solidaritas Pembawa Acara Kota Batam bukan sekadar wadah berkumpulnya para insan pembawa acara, tetapi juga menjadi mitra strategis dalam menyampaikan informasi, mengedukasi masyarakat, dan menyuarakan berbagai program pemerintah kepada publik. Melalui kemampuan komunikasi, kreativitas, serta profesionalisme para anggotanya, SWARA Kota Batam memiliki potensi besar untuk menjadi perpanjangan tangan pemerintah dan program pembangunan daerah.",
        by: "Drs. Ardiwinata",
        role: "Kepala Dinas Kebudayaan dan Pariwisata Kota Batam",
      },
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
    coverUrl: "/images/events/one-day-with-swara-full.jpg",
    coverAlt: "Anggota SWARA berfoto bersama memegang piagam penghargaan pada acara One Day with Swara",
    body: [
      {
        type: "p",
        text: "One Day with Swara adalah program kebersamaan dan apresiasi bagi anggota Solidaritas Pembawa Acara (SWARA) Kota Batam. Pada kegiatan ini, sejumlah anggota menerima piagam penghargaan atas peran mereka.",
      },
      {
        type: "p",
        text: "Kegiatan seperti ini sejalan dengan salah satu misi SWARA: mendorong terciptanya komunitas pembawa acara yang profesional, solid, dan memiliki kepedulian sosial terhadap masyarakat.",
      },
      {
        type: "quote",
        text: "SWARA bukan sekadar suara yang terdengar, tetapi kekuatan yang menyatukan, menggerakkan, dan menghadirkan perubahan.",
        by: "Utusan Sarumaha, S.H.",
        role: "Pembina & Penasehat SWARA",
      },
    ],
  },
];

const initialMemberCategories = [
  { slug: "wedding", name: "Wedding" },
  { slug: "formal-korporat", name: "Formal & Korporat" },
  { slug: "talk-show-podcast", name: "Talk Show & Podcast" },
  { slug: "hiburan-seni", name: "Hiburan & Seni" },
];

const initialSkills = [
  { slug: "mc", name: "MC" },
  { slug: "mua", name: "MUA" },
  { slug: "eo", name: "EO" },
  { slug: "wedding-organizer", name: "Wedding Organizer" },
  { slug: "singer", name: "Singer" },
  { slug: "acting", name: "Acting" },
  { slug: "koreografer", name: "Koreografer" },
  { slug: "coach-modelling", name: "Coach Modelling" },
  { slug: "fashion-carnaval", name: "Fashion Carnaval" },
];

async function main() {
  // Aturan yang sama dengan form login, agar akun yang dibuat pasti bisa dipakai masuk.
  const email = emailAddress.safeParse(requireEnv("ADMIN_EMAIL"));
  if (!email.success) throw new Error(`ADMIN_EMAIL di .env: ${email.error.issues[0].message}`);
  const adminEmail = email.data;
  const adminPassword = requireEnv("ADMIN_PASSWORD");

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Admin SWARA",
        passwordHash: await hashPassword(adminPassword),
      },
    });
  } else if (!existingAdmin.passwordHash.startsWith("$2")) {
    await prisma.user.update({
      where: { id: existingAdmin.id },
      data: { passwordHash: await hashPassword(adminPassword) },
    });
  }

  for (const cat of initialMemberCategories) {
    await prisma.memberCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  for (const skill of initialSkills) {
    await prisma.skill.upsert({
      where: { slug: skill.slug },
      update: {},
      create: skill,
    });
  }

  for (const a of initialArticles) {
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: {},
      create: {
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        category: a.category,
        date: a.date ?? null,
        coverUrl: a.coverUrl ?? null,
        coverAlt: a.coverAlt ?? null,
        body: a.body,
        isPublished: true,
      },
    });
  }

  // Pengaturan website; yang sudah diubah lewat /admin/settings tidak ditimpa.
  const settings = Object.entries(defaultSiteSettings);
  for (const [section, value] of settings) {
    await prisma.siteSetting.upsert({ where: { section }, update: {}, create: { section, value } });
  }

  console.log(
    `Seeded admin (${adminEmail}), ${initialMemberCategories.length} categories, ${initialSkills.length} skills, ${initialArticles.length} articles, and ${settings.length} site settings.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
