import type { Metadata } from "next";
import Booking from "../_components/sections/booking";

export const metadata: Metadata = {
  title: "Kontak & Booking MC",
  description:
    "Hubungi Humas SWARA Kota Batam untuk booking MC atau konsultasi acara. Isi formulir singkat dan lanjutkan percakapan lewat WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <Booking headingAs="h1" />
    </main>
  );
}
