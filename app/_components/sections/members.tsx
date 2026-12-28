"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { memberSorters, memberSortOptions, type Member, type MemberSort } from "../../_data/members";
import MemberCard from "../member-card";
import Pagination, { parsePage, useScrollToListTop } from "../pagination";
import PerPageSelect, { DEFAULT_PER_PAGE, parsePerPage, type PerPage } from "../per-page-select";

const fieldCls = "flex min-w-0 flex-col gap-1.5";
// text-base di layar kecil: iOS memperbesar halaman bila teks kolom isian di bawah 16px.
const selectCls =
  "w-full min-w-0 cursor-pointer truncate rounded-lg border border-swara-950/15 bg-white px-3 py-2.5 text-base font-semibold text-swara-950 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none lg:w-auto lg:px-2 lg:py-1.5 lg:text-sm";

type View = { category: string | null; page: number; perPage: PerPage; sort: MemberSort | null };

function readView(params: URLSearchParams | null, categories: string[]): View {
  const wanted = params?.get("category")?.toLowerCase();
  const category = categories.find((c) => c.toLowerCase() === wanted) ?? null;
  return {
    category,
    page: parsePage(params?.get("page")),
    perPage: parsePerPage(params?.get("perPage")),
    sort: memberSortOptions.find((o) => o.value === params?.get("sort"))?.value ?? null,
  };
}

function toQuery({ category, page, perPage, sort }: View) {
  const p = new URLSearchParams();
  if (category) p.set("category", category.toLowerCase());
  if (sort) p.set("sort", sort);
  if (perPage !== DEFAULT_PER_PAGE) p.set("perPage", String(perPage));
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Membaca status dari URL; harus berada di dalam <Suspense> (useSearchParams). */
export function MembersFromUrl(props: { members: Member[]; categories: string[] }) {
  return <Members {...props} params={useSearchParams()} />;
}

/**
 * Daftar anggota dengan filter kategori, urutan, jumlah per halaman, dan pagination. Status disimpan di URL
 * (?category=wedding&sort=name_asc&perPage=25&page=2) agar tombol Back dari profil kembali ke halaman yang sama.
 * `params = null` dipakai untuk render awal (halaman 1 tanpa filter) sebelum URL terbaca.
 */
export default function Members({
  members,
  categories,
  params,
}: {
  members: Member[];
  categories: string[];
  params: URLSearchParams | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { category, page: requestedPage, perPage, sort } = readView(params, categories);

  // Urutan bawaan: spesialis kategori tampil lebih dulu, lalu MC "semua acara".
  const filtered = category
    ? [
        ...members.filter((m) => m.categories.includes(category)),
        ...members.filter((m) => m.allEvent && !m.categories.includes(category)),
      ]
    : members;
  const matches = sort ? [...filtered].sort(memberSorters[sort]) : filtered;

  const pages = Math.max(1, Math.ceil(matches.length / perPage));
  const page = Math.min(requestedPage, pages);
  const start = (page - 1) * perPage;
  const shown = matches.slice(start, start + perPage);
  const listTop = useScrollToListTop<HTMLDivElement>(`${page}/${perPage}`);

  const go = (next: Partial<View>) =>
    router.push(`${pathname}${toQuery({ category, perPage, sort, page: 1, ...next })}`, { scroll: false });

  return (
    <div ref={listTop} className="mt-10 scroll-mt-24 lg:scroll-mt-28">
      <div role="group" aria-label="Saring berdasarkan jenis acara" className="reveal hidden flex-wrap gap-2 lg:flex">
        {[null, ...categories].map((c) => (
          <button
            key={c ?? "semua"}
            type="button"
            aria-pressed={category === c}
            onClick={() => go({ category: c })}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              category === c
                ? "bg-swara-primary text-white"
                : "border border-swara-950/15 text-swara-950/70 hover:border-swara-950/40 hover:text-swara-950"
            }`}
          >
            {c ?? "Semua"}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4 text-sm text-swara-950/65 lg:mt-4 lg:flex-row-reverse lg:items-center lg:justify-between">
        <div className="grid grid-cols-2 gap-3 lg:block">
          {/* Pengganti tombol kategori di layar kecil. */}
          <label className={`${fieldCls} lg:hidden`}>
            Kategori
            <select
              value={category ?? ""}
              onChange={(e) => go({ category: e.target.value || null })}
              className={selectCls}
            >
              <option value="">Semua</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={`${fieldCls} lg:flex-row lg:items-center lg:gap-2`}>
            Urutkan
            <select
              value={sort ?? ""}
              onChange={(e) => go({ sort: memberSortOptions.find((o) => o.value === e.target.value)?.value ?? null })}
              className={selectCls}
            >
              <option value="">Bawaan</option>
              {memberSortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p aria-live="polite">
          {matches.length} MC
          {category && " · termasuk MC yang menangani semua jenis acara"}
        </p>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6 xl:grid-cols-4">
        {shown.map((m) => (
          <li key={m.slug}>
            <MemberCard member={m} showAllEventBadge={false} />
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col items-center gap-4 text-sm text-swara-950/65 lg:flex-row lg:justify-between">
        <p>
          {pages > 1
            ? `Menampilkan ${start + 1}–${start + shown.length} dari ${matches.length} MC`
            : `Menampilkan ${matches.length} MC`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <PerPageSelect value={perPage} onChange={(n) => go({ perPage: n })} />
          {pages > 1 && (
            <Pagination
              label="Halaman anggota"
              page={page}
              pages={pages}
              href={(p) => `${pathname}${toQuery({ category, perPage, sort, page: p })}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
