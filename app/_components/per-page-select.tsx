/** Pilihan jumlah baris per halaman; yang pertama adalah nilai bawaan. */
export const PER_PAGE_OPTIONS = [10, 25, 50] as const;
export type PerPage = (typeof PER_PAGE_OPTIONS)[number];
export const DEFAULT_PER_PAGE: PerPage = PER_PAGE_OPTIONS[0];

/** Nilai di luar pilihan (mis. URL yang diubah manual) kembali ke bawaan. */
export function parsePerPage(value: string | null | undefined): PerPage {
  return PER_PAGE_OPTIONS.find((n) => String(n) === value) ?? DEFAULT_PER_PAGE;
}

export default function PerPageSelect({
  value,
  onChange,
  className = "",
}: {
  value: PerPage;
  onChange: (value: PerPage) => void;
  className?: string;
}) {
  return (
    <label className={`inline-flex items-center gap-2 whitespace-nowrap ${className}`}>
      Per halaman
      <select
        value={value}
        onChange={(e) => onChange(parsePerPage(e.target.value))}
        className="cursor-pointer rounded-lg border border-swara-950/15 bg-white px-2 py-1.5 font-semibold text-swara-950 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none"
      >
        {PER_PAGE_OPTIONS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}
