import type { Metadata } from "next";
import ActivityGallery from "../_components/activity-gallery";
import SectionHeading from "../_components/section-heading";
import Cta from "../_components/sections/cta";
import { activities } from "../_data/activities";

export const metadata: Metadata = {
  title: "Kegiatan",
  description:
    "Kegiatan SWARA Kota Batam: pelantikan resmi oleh Walikota Batam, One Day with Swara, hingga pelatihan public speaking dan kolaborasi acara.",
  alternates: { canonical: "/activities" },
};

export default function ActivitiesPage() {
  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <section className="pt-10 pb-24 text-swara-950 lg:pt-14 lg:pb-32">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Kegiatan"
            title="Jejak SWARA di panggung Batam."
            intro="Dari pelantikan resmi hingga kelas public speaking, inilah kegiatan anggota SWARA bersama masyarakat Batam."
          />

          <div className="mt-10 lg:mt-12">
            <ActivityGallery activities={activities} />
          </div>
        </div>
      </section>
      <Cta tone="light" />
    </main>
  );
}
