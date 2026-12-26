import { getSiteSettings } from "@/lib/content";
import AdvisorsCarousel from "../advisors-carousel";
import SectionHeading from "../section-heading";

export default async function Advisors() {
  const { advisors } = await getSiteSettings();

  return (
    <section className="relative overflow-hidden bg-swara-primary py-24 text-white lg:py-32">
      <div
        aria-hidden
        className="absolute -top-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-white/10 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-7xl px-6 lg:px-10">
        <SectionHeading tone="primary" eyebrow="Sambutan Pembina" title="Suara yang menjadi jembatan pemerintah dan masyarakat." />

        <blockquote className="reveal mt-12 max-w-4xl border-l-2 border-swara-gold pl-6 sm:pl-10">
          <p className="font-serif text-xl leading-relaxed text-white/90 italic sm:text-2xl lg:text-[1.7rem] lg:leading-relaxed">
            “{advisors.welcomeText}”
          </p>
          <footer className="mt-6 text-sm">
            <span className="font-semibold text-white">{advisors.welcomeFrom}</span>
            <span className="block text-white/85">{advisors.welcomeRole}</span>
          </footer>
        </blockquote>

        <div className="mt-16 lg:mt-20">
          <AdvisorsCarousel people={advisors.people} />
        </div>
      </div>
    </section>
  );
}
