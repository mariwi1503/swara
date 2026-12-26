import type { Metadata } from "next";
import Join from "@/app/_components/sections/join";

export const metadata: Metadata = {
  title: "Gabung SWARA",
  description:
    "Bergabung dengan SWARA, komunitas resmi pembawa acara, MUA, dan wedding organizer Kota Batam. Dapatkan pelatihan public speaking, jejaring, dan panggung untuk berkembang.",
  alternates: { canonical: "/join" },
};

export default function JoinPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <Join headingAs="h1" />
    </main>
  );
}
