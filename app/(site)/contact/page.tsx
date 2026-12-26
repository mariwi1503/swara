import type { Metadata } from "next";
import Contact from "@/app/_components/sections/contact";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Minta saran Humas SWARA Kota Batam lewat WhatsApp untuk menemukan MC yang cocok, atau pilih sendiri dari daftar anggota dan hubungi langsung.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <Contact />
    </main>
  );
}
