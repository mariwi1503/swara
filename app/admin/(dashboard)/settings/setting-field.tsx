"use client";

import { useId, type ReactNode } from "react";
import MediaUploadField from "../../_components/media-upload-field";
import { cleanPhoneInput, phoneInputProps } from "@/lib/phone";
import type { FieldDef } from "./sections";

export type Path = (string | number)[];
type Item = Record<string, unknown>;
/** Pembaruan memakai nilai terbaru, agar upload yang baru selesai tidak menimpa ketikan lain. */
export type OnChange = (path: Path, update: (prev: unknown) => unknown) => void;

const inputCls =
  "w-full rounded-xl border border-swara-950/15 bg-white px-3.5 py-2.5 text-sm text-swara-950 placeholder:text-swara-950/40 focus:border-swara-primary focus:ring-2 focus:ring-swara-primary/20 focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold text-swara-950/75";
const smallBtn =
  "cursor-pointer rounded-lg border border-swara-950/12 bg-white px-2 py-1 text-xs font-semibold text-swara-950/75 transition hover:bg-swara-950/5 disabled:cursor-not-allowed disabled:opacity-40";

const rowsFor = (value: string) => Math.min(10, Math.max(2, Math.ceil(value.length / 95)));

export default function SettingField({
  def,
  value,
  path,
  onChange,
}: {
  def: FieldDef;
  value: unknown;
  path: Path;
  onChange: OnChange;
}) {
  const id = useId();
  const hint = def.hint && <p className="mt-1 text-[11px] text-swara-950/55">{def.hint}</p>;

  switch (def.type) {
    case "photo":
      return (
        <div>
          <MediaUploadField label={def.label} folder="site" required value={value as string} onChange={(url) => onChange(path, () => url)} />
          {hint}
        </div>
      );

    case "list":
      return (
        <ItemList
          label={def.label}
          itemLabel={def.itemLabel}
          items={value as Item[]}
          path={path}
          onChange={onChange}
          blank={Object.fromEntries(def.fields.map((f) => [f.name, ""]))}
        >
          {(item, i) => (
            <div className="space-y-4">
              {def.fields.map((f) => (
                <SettingField key={f.name} def={f} value={item[f.name]} path={[...path, i, f.name]} onChange={onChange} />
              ))}
            </div>
          )}
        </ItemList>
      );

    default: {
      const text = value as string;
      const props = {
        id,
        required: true,
        value: text,
        onChange: (e: { target: { value: string } }) => {
          const next = def.type === "phone" ? cleanPhoneInput(e.target.value) : e.target.value;
          onChange(path, () => next);
        },
        className: inputCls,
      };
      return (
        <div>
          <label htmlFor={id} className={labelCls}>
            {def.label}
          </label>
          {def.type === "textarea" ? <textarea rows={rowsFor(text)} {...props} /> : <input {...(def.type === "phone" && phoneInputProps)} {...props} />}
          {hint}
        </div>
      );
    }
  }
}

/** Daftar yang isinya bisa ditambah, dihapus, dan diurutkan. */
function ItemList<T>({
  label,
  itemLabel,
  items,
  path,
  onChange,
  blank,
  children,
}: {
  label: string;
  itemLabel: string;
  items: T[];
  path: Path;
  onChange: OnChange;
  blank: T;
  children: (item: T, index: number) => ReactNode;
}) {
  const update = (fn: (prev: T[]) => T[]) => onChange(path, (prev) => fn(prev as T[]));

  function move(from: number, to: number) {
    update((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  return (
    <fieldset>
      <legend className={labelCls}>{label}</legend>
      <ol className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="rounded-2xl border border-swara-950/10 bg-swara-950/[0.02] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-swara-950/55">
                {itemLabel} {i + 1}
              </span>
              <span className="flex items-center gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Naikkan ${itemLabel} ${i + 1}`} className={smallBtn}>
                  ↑
                </button>
                <button
                  type="button"
                  disabled={i === items.length - 1}
                  onClick={() => move(i, i + 1)}
                  aria-label={`Turunkan ${itemLabel} ${i + 1}`}
                  className={smallBtn}
                >
                  ↓
                </button>
                <button
                  type="button"
                  disabled={items.length === 1}
                  onClick={() => update((prev) => prev.filter((_, j) => j !== i))}
                  aria-label={`Hapus ${itemLabel} ${i + 1}`}
                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Hapus
                </button>
              </span>
            </div>
            {children(item, i)}
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => update((prev) => [...prev, blank])}
        className="mt-3 cursor-pointer rounded-xl border border-dashed border-swara-primary/40 px-4 py-2 text-xs font-semibold text-swara-primary transition hover:bg-swara-primary/5"
      >
        + Tambah {itemLabel}
      </button>
    </fieldset>
  );
}
