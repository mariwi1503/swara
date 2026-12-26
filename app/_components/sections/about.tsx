import Image from "next/image";
import { getPublicMembers, getSiteSettings } from "@/lib/content";
import { layanan } from "../../_data/services";
import SectionHeading from "../section-heading";

export default async function About() {
  const [{ about }, members] = await Promise.all([getSiteSettings(), getPublicMembers()]);
  const stats = [
    ...(members.length > 0 ? [{ value: String(members.length), label: "Anggota yang siap Anda hubungi" }] : []),
    { value: String(layanan[0].tags.length), label: "Jenis acara yang kami tangani" },
    { value: "2025", label: "Resmi dilantik Walikota Batam" },
  ];

  return (
    <section className="bg-swara-cream py-24 text-swara-950 lg:py-32">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:px-10">
        <div>
          <SectionHeading
            tone="light"
            eyebrow="Tentang Kami"
            title={
              <>
                Wadah resmi insan <em className="font-serif font-normal text-swara-gold-deep">pembawa acara</em>{" "}
                Kota Batam.
              </>
            }
          />
          <p className="reveal mt-6 text-base leading-relaxed text-swara-950/70 sm:text-lg">{about.body}</p>
          <dl className="reveal mt-10 grid grid-cols-3 gap-4 border-t border-swara-950/10 pt-8">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-3xl font-bold text-swara-primary sm:text-4xl">{s.value}</dd>
                <dd className="mt-1 text-xs leading-snug text-swara-950/65 sm:text-sm">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="reveal relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-swara-950/20">
            <Image
              src={about.photo}
              alt={about.photoAlt}
              fill
              unoptimized={about.photo.startsWith("/api/uploads/")}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="absolute -bottom-6 left-6 right-6 rounded-2xl bg-swara-primary px-5 py-4 text-sm text-white shadow-xl sm:left-auto sm:-right-6 sm:max-w-xs">
            <span className="mb-1 block h-0.5 w-8 bg-swara-gold" />
            {about.photoCaption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
