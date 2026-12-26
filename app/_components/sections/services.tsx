import { layanan } from "../../_data/services";
import { Mic, Presentation, Sparkle } from "../icons";
import SectionHeading from "../section-heading";

const icons = { mc: Mic, coaching: Presentation, influencer: Sparkle };

export default function Services({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  return (
    <section
      className={`bg-swara-cream pb-24 text-swara-950 lg:pb-32 ${headingAs === "h1" ? "pt-10 lg:pt-14" : "pt-24 lg:pt-32"}`}
    >
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <SectionHeading
          as={headingAs}
          tone="light"
          eyebrow="Layanan Kami"
          title="Satu organisasi, tiga cara kami bersuara."
          intro="Dari panggung pernikahan hingga ruang rapat perusahaan, anggota SWARA siap membawakan acara Anda dengan elegan."
        />
        <ul className={`${headingAs === "h1" ? "mt-10 lg:mt-12" : "mt-14"} grid gap-6 lg:grid-cols-3`}>
          {layanan.map((l) => {
            const Icon = icons[l.id];
            return (
              <li
                key={l.id}
                className="reveal group relative flex flex-col overflow-hidden rounded-3xl border border-swara-950/10 bg-white p-8 shadow-sm shadow-swara-950/5 transition hover:-translate-y-0.5 hover:border-swara-gold hover:shadow-lg hover:shadow-swara-950/10"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-swara-primary text-swara-gold transition-colors group-hover:bg-swara-gold group-hover:text-swara-950">
                  <Icon className="h-7 w-7" />
                </span>
                <h3 className="mt-8 text-2xl font-bold">{l.title}</h3>
                <p className="mt-3 text-swara-950/65">{l.summary}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {l.tags.map((t) => (
                    <li key={t} className="rounded-full border border-swara-950/15 px-3 py-1 text-xs text-swara-950/70">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
