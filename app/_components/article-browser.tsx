"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Article, ArticleCategory } from "../_data/article-types";
import ArticleCard from "./article-card";
import { ArrowLeft, ArrowRight, Close } from "./icons";

const PER_PAGE = 6;

type View = { q: string; category: ArticleCategory | null; page: number };

/** Huruf kecil, tanpa aksen, spasi dirapikan: "Dámaris" cocok dengan "damaris". */
function normalize(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

function searchable(a: Article) {
  const body = a.body.map((b) => (b.type === "ul" ? b.items.join(" ") : b.text)).join(" ");
  return normalize(`${a.title} ${a.excerpt} ${a.category} ${body}`);
}

function readView(params: URLSearchParams | null, categories: ArticleCategory[]): View {
  const slug = params?.get("category") ?? "";
  const category = categories.find((c) => c.toLowerCase() === slug.toLowerCase()) ?? null;
  const page = Number.parseInt(params?.get("page") ?? "1", 10);
  return { q: params?.get("q") ?? "", category, page: Number.isFinite(page) && page > 0 ? page : 1 };
}

function toQuery(v: View) {
  const p = new URLSearchParams();
  if (v.category) p.set("category", v.category.toLowerCase());
  if (v.q.trim()) p.set("q", v.q.trim());
  if (v.page > 1) p.set("page", String(v.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Membaca status dari URL; harus berada di dalam <Suspense> (useSearchParams). */
export function ArticleBrowserFromUrl(props: { articles: Article[]; categories: ArticleCategory[] }) {
  return <ArticleBrowser {...props} params={useSearchParams()} />;
}

/**
 * Daftar artikel dengan filter kategori, pencarian, dan pagination. Status disimpan di URL
 * (?category=tips&q=mc&page=2) agar hasil bisa dibagikan dan tombol Back berfungsi.
 * `params = null` dipakai untuk render awal (halaman 1 tanpa filter) sebelum URL terbaca.
 */
export default function ArticleBrowser({
  articles,
  categories,
  params,
}: {
  articles: Article[];
  categories: ArticleCategory[];
  params: URLSearchParams | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const view = readView(params, categories);
  const listTop = useRef<HTMLDivElement>(null);

  // Ketikan langsung tampil di kotak pencarian; URL diperbarui setelah jeda singkat.
  const [query, setQuery] = useState(view.q);
  const [syncedQ, setSyncedQ] = useState(view.q);
  const [sentQ, setSentQ] = useState(view.q);
  if (view.q !== syncedQ) {
    setSyncedQ(view.q);
    // Hanya ikuti URL bila perubahannya dari luar (Back/Forward, reset), bukan hasil ketikan
    // sendiri; jika tidak, huruf yang diketik saat URL sedang diperbarui akan tertimpa.
    if (view.q !== sentQ) {
      setSentQ(view.q);
      setQuery(view.q);
    }
  }

  function go(next: Partial<View>, mode: "push" | "replace" = "push") {
    const url = `${pathname}${toQuery({ ...view, ...next })}`;
    if (mode === "replace") router.replace(url, { scroll: false });
    else router.push(url, { scroll: false });
  }

  useEffect(() => {
    if (normalize(query) === normalize(view.q)) return;
    const id = setTimeout(() => {
      setSentQ(query.trim());
      go({ q: query, page: 1 }, "replace");
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` membaca `view` terbaru
  }, [query]);

  const terms = normalize(view.q).split(" ").filter(Boolean);
  const matches = articles.filter(
    (a) =>
      (!view.category || a.category === view.category) &&
      terms.every((t) => searchable(a).includes(t)),
  );

  const filtering = Boolean(view.category || terms.length);
  // Tanpa filter, artikel terbaru tampil besar di halaman 1 dan tidak ikut dihitung di grid.
  const featured = !filtering && view.page === 1 ? matches[0] : undefined;
  const pool = filtering ? matches : matches.slice(1);
  const pages = Math.max(1, Math.ceil(pool.length / PER_PAGE));
  const page = Math.min(view.page, pages);
  const shown = pool.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const counts = new Map(categories.map((c) => [c, articles.filter((a) => a.category === c).length]));

  // Pindah halaman: gulir ke awal daftar, bukan ke paling atas halaman.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = listTop.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  const reset = () => {
    setQuery("");
    setSentQ("");
    go({ q: "", category: null, page: 1 });
  };

  return (
    <div ref={listTop} className="mt-10 scroll-mt-24 lg:mt-12 lg:scroll-mt-28">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Saring berdasarkan kategori" className="flex flex-wrap gap-2">
          {[null, ...categories].map((c) => {
            const active = view.category === c;
            return (
              <button
                key={c ?? "semua"}
                type="button"
                aria-pressed={active}
                onClick={() => go({ category: c, page: 1 })}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-swara-primary text-white"
                    : "border border-swara-950/15 text-swara-950/70 hover:border-swara-950/40 hover:text-swara-950"
                }`}
              >
                {c ?? "Semua"}
                <span className={`ml-1.5 tabular-nums ${active ? "text-white/70" : "text-swara-950/40"}`}>
                  {c ? counts.get(c) : articles.length}
                </span>
              </button>
            );
          })}
        </div>

        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative lg:w-80">
          <label htmlFor="article-search" className="sr-only">
            Cari artikel
          </label>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-swara-950/45"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari artikel…"
            autoComplete="off"
            className="w-full rounded-full border border-swara-950/15 bg-white py-2.5 pr-10 pl-11 text-sm text-swara-950 placeholder:text-swara-950/45 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSentQ("");
                go({ q: "", page: 1 }, "replace");
              }}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-swara-950/50 hover:bg-swara-950/5 hover:text-swara-950"
            >
              <Close className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>

      <p aria-live="polite" className="mt-5 text-sm text-swara-950/65">
        {filtering ? (
          <>
            {matches.length} artikel
            {view.category && (
              <>
                {" "}
                di <strong className="font-semibold text-swara-950">{view.category}</strong>
              </>
            )}
            {terms.length > 0 && (
              <>
                {" "}
                untuk “<strong className="font-semibold text-swara-950">{view.q.trim()}</strong>”
              </>
            )}
            {" · "}
            <button type="button" onClick={reset} className="font-semibold text-swara-primary hover:underline">
              Hapus filter
            </button>
          </>
        ) : (
          <>{articles.length} artikel</>
        )}
      </p>

      {featured && (
        <div className="mt-6">
          <ArticleCard article={featured} featured />
        </div>
      )}

      {shown.length > 0 ? (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((a) => (
            <li key={a.slug} className="fade-in">
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      ) : (
        !featured && (
          <div className="mt-6 rounded-3xl border border-dashed border-swara-950/15 px-6 py-16 text-center">
            <p className="text-lg font-semibold">Belum ada artikel yang cocok.</p>
            <p className="mt-2 text-swara-950/65">Coba kata kunci lain atau pilih kategori yang berbeda.</p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-full bg-swara-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-swara-primary-dark"
            >
              Tampilkan semua artikel
            </button>
          </div>
        )
      )}

      {pages > 1 && <Pagination page={page} pages={pages} href={(p) => `${pathname}${toQuery({ ...view, page: p })}`} />}
    </div>
  );
}

/** 1 … 4 5 6 … 10: halaman pertama, terakhir, dan tetangga halaman aktif. */
function pageList(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["gap" as const, p] : [p]));
}

function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  const base = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold transition-colors";
  const idle = "border border-swara-950/15 text-swara-950/75 hover:border-swara-950/40 hover:text-swara-950";
  const disabled = "border border-swara-950/10 text-swara-950/25";

  return (
    <nav aria-label="Halaman artikel" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} scroll={false} aria-label="Halaman sebelumnya" className={`${base} ${idle}`}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span aria-hidden className={`${base} ${disabled}`}>
          <ArrowLeft className="h-4 w-4" />
        </span>
      )}

      {pageList(page, pages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-swara-950/40">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            scroll={false}
            aria-label={`Halaman ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "bg-swara-primary text-white" : idle}`}
          >
            {p}
          </Link>
        ),
      )}

      {page < pages ? (
        <Link href={href(page + 1)} scroll={false} aria-label="Halaman berikutnya" className={`${base} ${idle}`}>
          <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <span aria-hidden className={`${base} ${disabled}`}>
          <ArrowRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
