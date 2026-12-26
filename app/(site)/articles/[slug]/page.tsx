import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleCover, ArticleMeta } from "@/app/_components/article-card";
import { ArrowLeft, WaveMark, WhatsApp } from "@/app/_components/icons";
import Cta from "@/app/_components/sections/cta";
import { sanitizeArticleHtml } from "@/lib/article-html";
import { getPublicArticleBySlug, getPublicArticles } from "@/lib/content";
import type { Block } from "@/app/_data/article-types";
import { ORG_FULL_NAME, ORG_NAME, SITE_URL } from "@/app/_data/site";

export async function generateStaticParams() {
  const articles = await getPublicArticles();
  // Next.js menolak daftar kosong saat build; slug ini berakhir di notFound().
  if (articles.length === 0) return [{ slug: "__placeholder__" }];
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getPublicArticleBySlug(slug);
  if (!a) return {};
  const coverImage = a.cover ? [{ url: a.cover, alt: a.coverAlt }] : undefined;
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.excerpt,
      publishedTime: a.date,
      ...(coverImage && { images: coverImage }),
    },
  };
}

/**
 * Kerangka halaman (tombol kembali) tidak bergantung pada slug, jadi bisa dipakai bersama
 * oleh semua link artikel (Partial Prefetching). Isi artikel dibaca di dalam <Suspense>.
 */
export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 text-swara-950 lg:pt-[72px]">
      <div className="mx-auto w-full max-w-7xl px-6 pt-8 lg:px-10 lg:pt-12">
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 text-sm text-swara-950/60 transition-colors hover:text-swara-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Semua artikel
        </Link>
      </div>
      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>
      <Cta tone="light" />
    </main>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-7xl animate-pulse px-6 pt-8 pb-24 lg:px-10">
      <div className="max-w-4xl space-y-5">
        <div className="h-6 w-40 rounded-full bg-swara-950/10" />
        <div className="h-12 w-full rounded-2xl bg-swara-950/10" />
        <div className="h-6 w-2/3 rounded-full bg-swara-950/10" />
      </div>
      <div className="mt-10 aspect-[16/9] rounded-[2rem] bg-swara-950/10 lg:mt-12 lg:aspect-[21/9]" />
    </div>
  );
}

async function ArticleContent({ params }: Pick<PageProps<"/articles/[slug]">, "params">) {
  const { slug } = await params;
  const [a, articles] = await Promise.all([getPublicArticleBySlug(slug), getPublicArticles()]);
  if (!a) notFound();

  // Artikel lain: kategori yang sama lebih dulu, lalu yang terbaru; ambil 3.
  const others = articles.filter((o) => o.slug !== a.slug);
  const related = [
    ...others.filter((o) => o.category === a.category),
    ...others.filter((o) => o.category !== a.category),
  ].slice(0, 3);
  const url = `${SITE_URL}/articles/${a.slug}`;
  const shareText = `${a.title} — ${ORG_NAME} Kota Batam\n${url}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    ...(a.cover && { image: [`${SITE_URL}${a.cover}`] }),
    ...(a.date && { datePublished: a.date }),
    mainEntityOfPage: url,
    publisher: { "@type": "Organization", name: ORG_FULL_NAME, url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="mx-auto w-full max-w-7xl px-6 pt-8 pb-24 lg:px-10 lg:pb-32">
        <header className="max-w-4xl">
          <ArticleMeta article={a} className="text-swara-950/60" />
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">{a.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-swara-950/70 sm:text-xl">{a.excerpt}</p>
        </header>

        {/* Artikel tanpa foto tidak diberi sampul besar: judul dan ringkasan sudah cukup. */}
        {a.cover ? (
          <figure className="mt-10 lg:mt-12">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] shadow-xl shadow-swara-950/10 lg:aspect-[21/9]">
              <ArticleCover article={a} preload sizes="(min-width: 1280px) 1200px, 100vw" />
            </div>
          </figure>
        ) : (
          <div aria-hidden className="mt-10 flex items-center gap-3 text-swara-primary/50">
            <WaveMark className="h-6 w-6" />
            <span className="h-px flex-1 bg-swara-950/10" />
          </div>
        )}

        {/* Desktop: teks di kiri (lebar nyaman dibaca), bagikan dan artikel lain di kanan. */}
        <div
          className={`grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16 xl:grid-cols-[minmax(0,48rem)_minmax(0,1fr)] ${a.cover ? "mt-12" : "mt-8"}`}
        >
          <div className="min-w-0">
            {a.content ? (
              <div
                className="article-prose article-prose-lg"
                dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(a.content) }}
              />
            ) : (
              a.body.map((b, i) => <BodyBlock key={i} block={b} />)
            )}
          </div>

          <aside className="space-y-10 border-t border-swara-950/10 pt-8 lg:sticky lg:top-28 lg:self-start lg:border-t-0 lg:pt-0">
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm text-swara-950/60">Bagikan artikel ini</p>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-swara-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-swara-primary-dark"
              >
                <WhatsApp className="h-4 w-4" />
                WhatsApp
              </a>
            </div>

            {related.length > 0 && (
              <section>
                <h2 className="text-xl font-bold">Artikel lainnya</h2>
                <ul className="mt-4 divide-y divide-swara-950/10 border-y border-swara-950/10">
                  {related.map((o) => (
                    <li key={o.slug}>
                      <Link href={`/articles/${o.slug}`} className="group block py-5">
                        <ArticleMeta article={o} className="text-swara-950/60" />
                        <h3 className="mt-2 leading-snug font-semibold transition-colors group-hover:text-swara-primary">
                          {o.title}
                        </h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}

function BodyBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-12 mb-4 text-2xl font-bold tracking-tight">{block.text}</h2>;
    case "quote":
      return (
        <figure className="my-10 rounded-3xl bg-swara-950 p-6 text-white sm:p-10">
          <span aria-hidden className="block font-serif text-5xl leading-none text-swara-gold sm:text-6xl">
            “
          </span>
          <blockquote className="mt-2 font-serif text-lg leading-relaxed italic sm:text-2xl">{block.text}</blockquote>
          <figcaption className="mt-6 border-t border-white/10 pt-4">
            <span className="block font-semibold">{block.by}</span>
            {block.role && <span className="block text-sm text-swara-aqua">{block.role}</span>}
          </figcaption>
        </figure>
      );
    case "ul":
      return (
        <ul className="mt-5 space-y-3">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-lg leading-relaxed text-swara-950/80">
              <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-swara-primary" />
              {item}
            </li>
          ))}
        </ul>
      );
    default:
      return <p className="mt-5 text-lg leading-relaxed text-swara-950/80 first:mt-0">{block.text}</p>;
  }
}
