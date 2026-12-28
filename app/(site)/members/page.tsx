import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicMemberCategories, getPublicMembers, getSiteSettings } from "@/lib/content";
import { humasAdviceLink } from "@/app/_data/site";
import { WhatsApp } from "@/app/_components/icons";
import SectionHeading from "@/app/_components/section-heading";
import Members, { MembersFromUrl } from "@/app/_components/sections/members";

export const metadata: Metadata = {
  title: "Anggota SWARA · MC Profesional Batam",
  description:
    "Kenali anggota SWARA, komunitas MC profesional Kota Batam untuk wedding, acara korporat, formal, talk show, dan hiburan. Lihat profil, dengar suaranya, dan hubungi langsung lewat WhatsApp.",
  alternates: { canonical: "/members" },
};

export default async function MembersPage() {
  const [members, categories, { contact }] = await Promise.all([
    getPublicMembers(),
    getPublicMemberCategories(),
    getSiteSettings(),
  ]);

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
          <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-swara-950/70">
            Bingung memilih?
            <a
              href={humasAdviceLink(contact)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-swara-primary underline-offset-4 hover:text-swara-primary-dark hover:underline"
            >
              <WhatsApp className="h-5 w-5" />
              Minta saran {contact.humasLabel}
            </a>
          </p>
          {/* Halaman 1 tanpa filter dirender statis; setelah URL terbaca di browser,
              kategori dan halaman dari URL diterapkan. */}
          <Suspense fallback={<Members members={members} categories={categories} params={null} />}>
            <MembersFromUrl members={members} categories={categories} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
