"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "./icons";

/** Nomor halaman dari URL (?page=2); nilai yang tidak valid dianggap halaman 1. */
export function parsePage(value: string | null | undefined): number {
  const page = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

/** Saat `view` (mis. nomor halaman) berubah: gulir ke awal daftar, bukan ke paling atas halaman. */
export function useScrollToListTop<T extends HTMLElement>(view: number | string) {
  const listTop = useRef<T>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = listTop.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  return listTop;
}

/** 1 … 4 5 6 … 10: halaman pertama, terakhir, dan tetangga halaman aktif. */
export function pageList(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["gap" as const, p] : [p]));
}

/** Navigasi halaman berbasis tautan, sehingga tiap halaman punya URL sendiri. */
export default function Pagination({
  label,
  page,
  pages,
  href,
  className = "",
}: {
  label: string;
  page: number;
  pages: number;
  href: (p: number) => string;
  className?: string;
}) {
  const base = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold transition-colors";
  const idle = "border border-swara-950/15 text-swara-950/75 hover:border-swara-950/40 hover:text-swara-950";
  const disabled = "border border-swara-950/10 text-swara-950/25";

  return (
    <nav aria-label={label} className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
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
