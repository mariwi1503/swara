import Image from "next/image";
import Link from "next/link";
import { formatDate, readingMinutes, type Article } from "../_data/article-types";
import { ArrowRight, WaveMark } from "./icons";

export function ArticleMeta({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${className}`}>
      <span className="rounded-full bg-swara-primary/10 px-3 py-0.5 font-semibold text-swara-primary">
        {article.category}
      </span>
      {/* Tanggal dan waktu baca turun baris bersama, agar titik pemisah tak menggantung. */}
      <span className="whitespace-nowrap">
        {article.date && (
          <>
            <time dateTime={article.date}>{formatDate(article.date)}</time>
            <span aria-hidden className="mx-2">
              ·
            </span>
          </>
        )}
        {readingMinutes(article)} menit baca
      </span>
    </p>
  );
}

/**
 * Sampul artikel: foto bila ada; bila tidak, sampul bergaya SWARA (teal gelap, gelombang,
 * dan kategori) supaya kartu tetap terlihat utuh. Mengisi kotak induknya (`absolute inset-0`).
 */
export function ArticleCover({ article, sizes, preload }: { article: Article; sizes: string; preload?: boolean }) {
  if (article.cover) {
    return (
      <Image
        src={article.cover}
        alt={article.coverAlt ?? ""}
        fill
        preload={preload}
        unoptimized={article.cover.startsWith("/api/uploads/")}
        sizes={sizes}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
      />
    );
  }
  const theme = coverTheme[article.category];
  const wave = wavePlacement[hash(article.slug) % wavePlacement.length];
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-gradient-to-br ${theme.bg}`}>
      <div className={`absolute inset-0 ${theme.glow}`} />
      <WaveMark
        className={`absolute w-auto transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none ${wave} ${theme.wave}`}
      />
      <span className={`absolute top-5 left-6 text-xs font-semibold tracking-[0.25em] uppercase ${theme.label}`}>
        {article.category}
      </span>
      <span className="absolute bottom-5 left-6 font-serif text-2xl text-white/90 italic">SWARA</span>
    </div>
  );
}

/** Warna sampul per kategori, agar kartu tanpa foto tetap beragam. */
const coverTheme: Record<Article["category"], { bg: string; glow: string; wave: string; label: string }> = {
  Tips: {
    bg: "from-swara-primary to-swara-950",
    glow: "bg-[radial-gradient(circle_at_80%_10%,rgb(127_227_240/0.25),transparent_55%)]",
    wave: "text-white/10",
    label: "text-swara-aqua-light",
  },
  Wawasan: {
    bg: "from-swara-gold-deep to-swara-950",
    glow: "bg-[radial-gradient(circle_at_80%_10%,rgb(246_228_184/0.25),transparent_55%)]",
    wave: "text-swara-gold-light/15",
    label: "text-swara-gold-light",
  },
  Organisasi: {
    bg: "from-swara-900 to-swara-950",
    glow: "bg-[radial-gradient(circle_at_20%_0%,rgb(2_113_125/0.5),transparent_60%)]",
    wave: "text-swara-primary/40",
    label: "text-swara-aqua",
  },
  Kegiatan: {
    bg: "from-swara-primary-light to-swara-primary-dark",
    glow: "bg-[radial-gradient(circle_at_85%_90%,rgb(10_35_40/0.5),transparent_60%)]",
    wave: "text-white/15",
    label: "text-white",
  },
};

const wavePlacement = [
  "-right-6 -bottom-10 h-[85%]",
  "right-[18%] -bottom-16 h-[105%]",
  "-right-10 top-[12%] h-[70%] rotate-90",
  "left-[38%] -bottom-6 h-[60%]",
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Kartu artikel. `featured` = kartu lebar (sampul di kiri) untuk artikel teratas. */
export default function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`group grid h-full overflow-hidden rounded-3xl border border-swara-950/10 bg-white shadow-sm shadow-swara-950/5 transition-shadow outline-none hover:shadow-xl hover:shadow-swara-950/10 focus-visible:ring-2 focus-visible:ring-swara-primary focus-visible:ring-offset-2 focus-visible:ring-offset-swara-cream ${
        featured ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "grid-rows-[auto_1fr]"
      }`}
    >
      <div className={`relative overflow-hidden bg-swara-950/5 ${featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-96" : "aspect-[16/10]"}`}>
        <ArticleCover
          article={article}
          sizes={featured ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"}
        />
      </div>
      <div className={`flex flex-col p-6 ${featured ? "sm:p-8 lg:justify-center lg:p-10" : ""}`}>
        <ArticleMeta article={article} className="text-swara-950/60" />
        <h2
          className={`mt-4 font-bold tracking-tight text-balance text-swara-950 ${
            featured ? "text-2xl leading-tight sm:text-3xl" : "text-xl leading-snug"
          }`}
        >
          {article.title}
        </h2>
        <p className="mt-3 text-swara-950/70">{article.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-swara-primary">
          Baca selengkapnya
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
