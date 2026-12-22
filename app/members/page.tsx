import type { Metadata } from "next";
import SectionHeading from "../_components/section-heading";
import Members from "../_components/sections/members";
import { members } from "../_data/members";

export const metadata: Metadata = {
  title: "Anggota SWARA · MC Profesional Batam",
  description:
    "Kenali anggota SWARA, komunitas MC profesional Kota Batam untuk wedding, acara korporat, formal, talk show, dan hiburan. Lihat profil, dengar suaranya, dan booking via WhatsApp.",
  alternates: { canonical: "/members" },
};

export default function MembersPage() {
  return (
    <main className="flex flex-1 flex-col pt-16 lg:pt-[72px]">
      <section className="flex-1 bg-swara-cream pt-10 pb-24 text-swara-950 lg:pt-14 lg:pb-32">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Anggota SWARA"
            title={
              <>
                Temukan <em className="font-serif font-normal text-swara-gold-deep">suara</em> untuk acara Anda.
              </>
            }
            intro="Kenali para MC anggota SWARA. Saring sesuai jenis acara, buka profilnya, lalu hubungi langsung lewat WhatsApp."
          />
          <Members members={members} />
        </div>
      </section>
    </main>
  );
}
