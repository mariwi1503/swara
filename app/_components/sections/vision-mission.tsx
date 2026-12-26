import { misi, visi } from "../../_data/organization";
import SectionHeading from "../section-heading";

export default function VisionMission() {
  return (
    <section className="bg-swara-cream py-24 text-swara-950 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <SectionHeading tone="light" eyebrow="Visi & Misi" title="Arah langkah SWARA." />

        <h3 className="reveal mt-14 text-sm font-semibold tracking-[0.2em] text-swara-primary uppercase">Visi</h3>
        <ol className="mt-5 grid gap-5 md:grid-cols-3">
          {visi.map((v, i) => (
            <li key={v} className="reveal rounded-3xl bg-swara-primary p-8 text-white">
              <span className="font-serif text-5xl text-swara-gold italic">0{i + 1}</span>
              <p className="mt-6 text-lg leading-snug font-medium">{v}</p>
            </li>
          ))}
        </ol>

        <h3 className="reveal mt-16 text-sm font-semibold tracking-[0.2em] text-swara-primary uppercase">Misi</h3>
        <ol className="mt-5 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {misi.map((m, i) => (
            <li key={m} className="reveal flex gap-5 border-t border-swara-950/10 pt-6">
              <span className="font-mono text-sm text-swara-primary">{String(i + 1).padStart(2, "0")}</span>
              <p className="leading-relaxed text-swara-950/75">{m}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
