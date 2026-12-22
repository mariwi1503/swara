import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArticleCard, { ArticleCover, ArticleMeta } from "../../_components/article-card";
import { ArrowLeft, WaveMark, WhatsApp } from "../../_components/icons";
import Cta from "../../_components/sections/cta";
import { articles, getArticle, type Block } from "../../_data/articles";
import { org, SITE_URL } from "../../_data/site";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.excerpt,
      publishedTime: a.date,
      ...(a.cover && {
        images: [{ url: a.cover.src, width: a.cover.width, height: a.cover.height, alt: a.coverAlt }],
      }),
    },
    // Contoh isi (dummy) tidak perlu diindeks mesin pencari.
    ...(a.dummy && { robots: { index: false, follow: true } }),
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
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="h-6 w-40 rounded-full bg-swara-950/10" />
        <div className="h-12 w-full rounded-2xl bg-swara-950/10" />
        <div className="h-6 w-2/3 rounded-full bg-swara-950/10" />
      </div>
      <div className="mx-auto mt-10 aspect-[16/9] max-w-5xl rounded-[2rem] bg-swara-950/10" />
    </div>
  );
}

async function ArticleContent({ params }: Pick<PageProps<"/articles/[slug]">, "params">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  // Artikel lain: kategori yang sama lebih dulu, lalu yang terbaru; ambil 3.
  const others = articles.filter((o) => o.slug !== a.slug);
  const related = [
    ...others.filter((o) => o.category === a.category),
    ...others.filter((o) => o.category !== a.category),
  ].slice(0, 3);
  const url = `${SITE_URL}/articles/${a.slug}`;
  const shareText = `${a.title} — ${org.name} Kota Batam\n${url}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    ...(a.cover && { image: [`${SITE_URL}${a.cover.src}`] }),
    ...(a.date && { datePublished: a.date }),
    mainEntityOfPage: url,
    publisher: { "@type": "Organization", name: org.fullName, url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="mx-auto w-full max-w-7xl px-6 pt-8 pb-24 lg:px-10 lg:pb-32">
        <header className="mx-auto max-w-3xl">
          <ArticleMeta article={a} className="text-swara-950/60" />
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">{a.title}</h1>
          <p className="mt-5 text-lg text-swara-950/70 sm:text-xl">{a.excerpt}</p>
        </header>

        {/* Artikel tanpa foto tidak diberi sampul besar: judul dan ringkasan sudah cukup. */}
        {a.cover ? (
          <figure className="mx-auto mt-10 max-w-5xl lg:mt-12">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] shadow-xl shadow-swara-950/10">
              <ArticleCover article={a} preload sizes="(min-width: 1120px) 1024px, 100vw" />
            </div>
            {a.credit && (
              <figcaption className="mt-3 text-right text-xs text-swara-950/50">
                Foto:{" "}
                <a href={a.credit.photoUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-swara-950 hover:underline">
                  {a.credit.name}
                </a>{" "}
                / {a.credit.source}
              </figcaption>
            )}
          </figure>
        ) : (
          <div aria-hidden className="mx-auto mt-10 flex max-w-3xl items-center gap-3 text-swara-primary/50">
            <WaveMark className="h-6 w-6" />
            <span className="h-px flex-1 bg-swara-950/10" />
          </div>
        )}

        <div className={`mx-auto max-w-3xl ${a.cover ? "mt-12" : "mt-8"}`}>
          {a.body.map((b, i) => (
            <BodyBlock key={i} block={b} />
          ))}

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-swara-950/10 pt-8">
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
        </div>

        {related.length > 0 && (
          <section className="mt-24 border-t border-swara-950/10 pt-16">
            <h2 className="text-2xl font-bold sm:text-3xl">Artikel lainnya</h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((o) => (
                <li key={o.slug}>
                  <ArticleCard article={o} />
                </li>
              ))}
            </ul>
          </section>
        )}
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
