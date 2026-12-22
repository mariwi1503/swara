import { members } from "../../_data/members";
import { org, waLink } from "../../_data/site";
import BookingForm from "../booking-form";
import { Globe, MapPin, WhatsApp } from "../icons";
import SectionHeading from "../section-heading";

export default function Booking({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  return (
    <section
      className={`bg-swara-cream pb-24 text-swara-950 lg:pb-32 ${headingAs === "h1" ? "pt-10 lg:pt-14" : "pt-24 lg:pt-32"}`}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:px-10">
        <div>
          <SectionHeading
            as={headingAs}
            tone="light"
            eyebrow="Booking & Kontak"
            title="Ceritakan acara Anda."
            intro="Isi formulir singkat ini. Humas SWARA akan membantu mencarikan MC yang paling cocok dengan acara Anda."
          />
          <ul className="reveal mt-10 space-y-5">
            <li>
              <a
                href={waLink(org.humas.phone, "Halo Humas SWARA, saya ingin bertanya.")}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                  <WhatsApp className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm text-swara-950/65">{org.humas.label}</span>
                  <span className="font-semibold group-hover:text-swara-primary">{org.humas.phone}</span>
                </span>
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                <Globe className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-swara-950/65">Media sosial</span>
                <span className="font-semibold">{org.handle}</span>
              </span>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                <MapPin className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-swara-950/65">Sekretariat</span>
                <span className="font-semibold">{org.area}</span>
              </span>
            </li>
          </ul>
        </div>
        <div className="reveal rounded-[2rem] bg-white p-6 shadow-xl shadow-swara-950/5 sm:p-10">
          <BookingForm members={members.map((m) => ({ slug: m.slug, name: m.name }))} />
        </div>
      </div>
    </section>
  );
}
