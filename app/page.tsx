import type { Metadata } from "next";
import { members } from "./_data/members";
import { org, SITE_URL } from "./_data/site";
import Hero from "./_components/hero";
import About from "./_components/sections/about";
import Cta from "./_components/sections/cta";
import MembersMarquee from "./_components/sections/members-marquee";
import Advisors from "./_components/sections/advisors";
import VisionMission from "./_components/sections/vision-mission";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: org.fullName,
  alternateName: org.name,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.jpeg`,
  description: org.description,
  slogan: org.tagline,
  areaServed: "Kota Batam",
  address: { "@type": "PostalAddress", addressLocality: "Batam", addressRegion: "Kepulauan Riau", addressCountry: "ID" },
  contactPoint: { "@type": "ContactPoint", telephone: "+62 822-8778-1607", contactType: "customer service", availableLanguage: "Indonesian" },
  member: members.map((m) => ({ "@type": "Person", name: m.name, url: `${SITE_URL}/mc/${m.slug}` })),
};

export default function Home() {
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
