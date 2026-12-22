import type { Metadata } from "next";
import Cta from "../_components/sections/cta";
import Portfolio from "../_components/sections/portfolio";

export const metadata: Metadata = {
  title: "Portofolio",
  description:
    "Jejak kegiatan SWARA Kota Batam: pelantikan resmi oleh Walikota Batam, One Day with SWARA, hingga kolaborasi dengan berbagai brand dan instansi.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <Portfolio headingAs="h1" />
      <Cta tone="light" />
    </main>
  );
}
