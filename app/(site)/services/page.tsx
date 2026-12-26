import type { Metadata } from "next";
import Cta from "@/app/_components/sections/cta";
import Services from "@/app/_components/sections/services";

export const metadata: Metadata = {
  title: "Layanan MC, Coaching Public Speaking & Influencer",
  description:
    "Layanan anggota SWARA Kota Batam: MC wedding, acara korporat, protokoler, talk show, coaching public speaking, hingga influencer dan brand activation.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <Services headingAs="h1" />
      <Cta tone="light" />
    </main>
  );
}
