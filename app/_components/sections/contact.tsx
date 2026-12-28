import Link from "next/link";
import { getSiteSettings } from "@/lib/content";
import { humasAdviceLink, humasChatLink } from "../../_data/site";
import { instagramUrl } from "../../_data/members";
import { Instagram, MapPin, WhatsApp } from "../icons";
import SectionHeading from "../section-heading";

export default async function Contact() {
  const { contact } = await getSiteSettings();

  return (
    <section className="bg-swara-cream pt-10 pb-24 text-swara-950 lg:pt-14 lg:pb-32">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-20 lg:px-10">
        <div>
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Kontak"
            title="Butuh MC untuk acara Anda?"
            intro={`Ceritakan acara Anda ke ${contact.humasLabel} lewat WhatsApp dan kami bantu carikan MC yang cocok. Atau pilih sendiri dari daftar anggota dan hubungi MC-nya langsung.`}
          />
          <div className="mt-10 grid gap-3 sm:w-fit sm:auto-cols-fr sm:grid-flow-col">
            <a
              href={humasAdviceLink(contact)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-swara-primary px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-swara-primary-dark"
            >
              <WhatsApp className="h-5 w-5 text-swara-gold" />
              Minta Saran Humas
            </a>
            <Link
              href="/members"
              className="inline-flex items-center justify-center rounded-full border border-swara-950/25 px-7 py-3.5 font-semibold transition-colors hover:bg-swara-950/5"
            >
              Pilih Sendiri
            </Link>
          </div>
        </div>
        <div className="reveal rounded-[2rem] bg-white p-6 shadow-xl shadow-swara-950/5 sm:p-10">
          <ul className="space-y-6">
            <li>
              <a
                href={humasChatLink(contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                  <WhatsApp className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm text-swara-950/65">{contact.humasLabel}</span>
                  <span className="font-semibold group-hover:text-swara-primary">{contact.humasPhone}</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={instagramUrl(contact.handle)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                  <Instagram className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm text-swara-950/65">Instagram</span>
                  <span className="font-semibold group-hover:text-swara-primary">@{contact.handle}</span>
                </span>
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-swara-primary text-swara-gold">
                <MapPin className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-swara-950/65">Sekretariat</span>
                <span className="font-semibold">{contact.area}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
