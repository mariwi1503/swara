"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { Activity } from "../_data/activity-types";
import ActivityGallery from "./activity-gallery";
import Pagination, { parsePage, useScrollToListTop } from "./pagination";

/** Habis dibagi 2 dan 4 kolom, jadi baris terakhir tiap halaman penuh. */
const PER_PAGE = 12;

/** Membaca halaman dari URL; harus berada di dalam <Suspense> (useSearchParams). */
export function ActivityBrowserFromUrl(props: { activities: Activity[] }) {
  return <ActivityBrowser {...props} params={useSearchParams()} />;
}

/**
 * Galeri dengan pagination; nomor halaman disimpan di URL (?page=2).
 * `params = null` dipakai untuk render awal (halaman 1) sebelum URL terbaca.
 */
export default function ActivityBrowser({
  activities,
  params,
}: {
  activities: Activity[];
  params: URLSearchParams | null;
}) {
  const pathname = usePathname();
  const pages = Math.max(1, Math.ceil(activities.length / PER_PAGE));
  const page = Math.min(parsePage(params?.get("page")), pages);
  const listTop = useScrollToListTop<HTMLDivElement>(page);

  return (
    <div ref={listTop} className="scroll-mt-24 lg:scroll-mt-28">
      {/* key: album yang sedang dibuka tidak terbawa ke halaman lain. */}
      <ActivityGallery key={page} activities={activities.slice((page - 1) * PER_PAGE, page * PER_PAGE)} />
      {pages > 1 && (
        <Pagination
          label="Halaman galeri"
          className="mt-12"
          page={page}
          pages={pages}
          href={(p) => (p > 1 ? `${pathname}?page=${p}` : pathname)}
        />
      )}
    </div>
  );
}
