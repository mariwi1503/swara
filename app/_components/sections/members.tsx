"use client";

import { useState } from "react";
import { categories, type Category, type Member } from "../../_data/members";
import MemberCard from "../member-card";

type Filter = "Semua" | Category;

export default function Members({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState<Filter>("Semua");

  // Spesialis kategori tampil lebih dulu, lalu MC "semua acara".
  const shown =
    filter === "Semua"
      ? members
      : [
          ...members.filter((m) => m.categories.includes(filter)),
          ...members.filter((m) => m.allEvent && !m.categories.includes(filter)),
        ];

  const filters: Filter[] = ["Semua", ...categories];

  return (
    <>
      <div role="group" aria-label="Saring berdasarkan jenis acara" className="reveal mt-10 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-swara-primary text-white"
                : "border border-swara-950/15 text-swara-950/70 hover:border-swara-950/40 hover:text-swara-950"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-swara-950/65">
        Menampilkan {shown.length} MC
        {filter !== "Semua" && " · termasuk MC yang menangani semua jenis acara"}
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6 xl:grid-cols-4">
        {shown.map((m) => (
          <li key={m.slug}>
            <MemberCard member={m} />
          </li>
        ))}
      </ul>
    </>
  );
}
