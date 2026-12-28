import type { Metadata } from "next";
import { Suspense } from "react";
import ActivityBrowser, { ActivityBrowserFromUrl } from "@/app/_components/activity-browser";
import SectionHeading from "@/app/_components/section-heading";
import Cta from "@/app/_components/sections/cta";
import { getPublicActivities } from "@/lib/content";

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Galeri SWARA Kota Batam: pelantikan resmi oleh Walikota Batam, One Day with Swara, hingga pelatihan public speaking dan kolaborasi acara.",
  alternates: { canonical: "/activities" },
};

export default async function ActivitiesPage() {
  const activities = await getPublicActivities();

  return (
    <main className="flex flex-1 flex-col bg-swara-cream pt-16 lg:pt-[72px]">
      <section className="pt-10 pb-24 text-swara-950 lg:pt-14 lg:pb-32">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Galeri"
            title="Jejak SWARA di panggung Batam."
            intro="Dari pelantikan resmi hingga kelas public speaking, inilah galeri momen anggota SWARA bersama masyarakat Batam."
          />

          <div className="mt-10 lg:mt-12">
            {activities.length > 0 ? (
              // Halaman 1 dirender statis; setelah URL terbaca di browser, halaman dari URL diterapkan.
              <Suspense fallback={<ActivityBrowser activities={activities} params={null} />}>
                <ActivityBrowserFromUrl activities={activities} />
              </Suspense>
            ) : (
              <p className="text-swara-950/60">Belum ada kegiatan yang ditampilkan.</p>
            )}
          </div>
        </div>
      </section>
      <Cta tone="light" />
    </main>
  );
}
