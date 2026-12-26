import type { Metadata } from "next";
import { getPublicMembers, getSiteSettings } from "@/lib/content";
import { ORG_FULL_NAME, ORG_NAME, SITE_URL, toWaNumber } from "@/app/_data/site";
import Hero from "@/app/_components/hero";
import About from "@/app/_components/sections/about";
import Cta from "@/app/_components/sections/cta";
import MembersMarquee from "@/app/_components/sections/members-marquee";
import Advisors from "@/app/_components/sections/advisors";
import VisionMission from "@/app/_components/sections/vision-mission";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [{ identity: org, contact }, members] = await Promise.all([getSiteSettings(), getPublicMembers()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORG_FULL_NAME,
    alternateName: ORG_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.jpeg`,
    description: org.description,
    slogan: org.tagline,
    areaServed: "Kota Batam",
    address: { "@type": "PostalAddress", addressLocality: "Batam", addressRegion: "Kepulauan Riau", addressCountry: "ID" },
    contactPoint: { "@type": "ContactPoint", telephone: `+${toWaNumber(contact.humasPhone)}`, contactType: "customer service", availableLanguage: "Indonesian" },
    member: members.map((m) => ({ "@type": "Person", name: m.name, url: `${SITE_URL}/mc/${m.slug}` })),
  };

  return (
    <main className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <MembersMarquee />
      <Advisors />
      <VisionMission />
      <Cta tone="light" />
    </main>
  );
}
