import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicArticles } from "@/lib/content";
import ArticleBrowser, { ArticleBrowserFromUrl } from "@/app/_components/article-browser";
import SectionHeading from "@/app/_components/section-heading";
import Cta from "@/app/_components/sections/cta";
import { articleCategories } from "@/app/_data/article-types";

export const metadata: Metadata = {
  title: "Artikel",
  description:
    "Artikel SWARA Kota Batam: kabar organisasi, kegiatan anggota, serta tips dan wawasan seputar MC dan public speaking.",
  alternates: { canonical: "/articles" },
};

export default async function ArticlesPage() {
  const articles = await getPublicArticles();
  // Hanya kategori yang punya artikel, dengan urutan tetap.
  const categories = articleCategories.filter((c) => articles.some((a) => a.category === c));

  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <section className="pt-10 pb-24 text-swara-950 lg:pt-14 lg:pb-32">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Artikel"
            title="Cerita & wawasan dari panggung."
            intro="Kabar organisasi, kegiatan anggota, serta tips seputar MC dan public speaking dari SWARA Kota Batam."
          />

          {/* Isi awal (halaman 1, tanpa filter) ikut dirender statis; setelah URL terbaca di
              browser, filter/pencarian/halaman dari URL diterapkan. */}
          <Suspense fallback={<ArticleBrowser articles={articles} categories={categories} params={null} />}>
            <ArticleBrowserFromUrl articles={articles} categories={categories} />
          </Suspense>
        </div>
      </section>
      <Cta tone="light" />
    </main>
  );
}
