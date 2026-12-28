import { useState } from "react";
import { ArrowLeft, ArrowRight } from "@/app/_components/icons";
import { pageList } from "@/app/_components/pagination";
import PerPageSelect, { DEFAULT_PER_PAGE, type PerPage } from "@/app/_components/per-page-select";

/** Memotong `rows` (sudah disaring dan diurutkan) per halaman untuk daftar di panel admin. */
export function usePagedRows<T>(rows: T[]) {
  const [requestedPage, setPage] = useState(1);
  const [perPage, setPerPageState] = useState<PerPage>(DEFAULT_PER_PAGE);

  // Dibatasi ke halaman terakhir, mis. setelah baris terakhir di halaman itu dihapus.
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const page = Math.min(requestedPage, pages);
  const start = (page - 1) * perPage;

  function setPerPage(n: PerPage) {
    setPerPageState(n);
    setPage(1);
  }

  return { shown: rows.slice(start, start + perPage), total: rows.length, start, page, pages, perPage, setPage, setPerPage };
}

/** Baris bawah daftar admin: keterangan jumlah, pilihan per halaman, dan nomor halaman. */
export function ListFooter({
  paged,
  noun,
  all,
  className = "",
}: {
  paged: ReturnType<typeof usePagedRows>;
  /** Sebutan data, mis. "anggota". */
  noun: string;
  /** Jumlah seluruh data sebelum disaring. */
  all: number;
  className?: string;
}) {
  const { shown, total, start, page, pages, perPage, setPage, setPerPage } = paged;
  return (
    <div
      className={`flex flex-col gap-3 bg-white px-5 py-3 text-xs text-swara-950/50 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p aria-live="polite">
        {pages > 1 ? `Menampilkan ${start + 1}–${start + shown.length} dari ${total} ${noun}` : `Menampilkan ${total} ${noun}`}
        {total !== all && ` (total ${all})`}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <PerPageSelect value={perPage} onChange={setPerPage} />
        {pages > 1 && <TablePagination label={`Halaman ${noun}`} page={page} pages={pages} onChange={setPage} />}
      </div>
    </div>
  );
}

function TablePagination({
  label,
  page,
  pages,
  onChange,
}: {
  label: string;
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  const base =
    "grid h-8 min-w-8 cursor-pointer place-items-center rounded-lg px-2 text-xs font-semibold tabular-nums transition";
  const idle =
    "text-swara-950/70 hover:bg-swara-950/5 hover:text-swara-950 disabled:cursor-default disabled:bg-transparent disabled:text-swara-950/25";

  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
        className={`${base} ${idle}`}
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      {pageList(page, pages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-swara-950/40">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-label={`Halaman ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "bg-swara-primary text-white" : idle}`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Halaman berikutnya"
        className={`${base} ${idle}`}
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
