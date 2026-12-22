import PortfolioGallery from "../portfolio-gallery";
import SectionHeading from "../section-heading";

export default function Portfolio({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  return (
    <section
      className={`bg-swara-cream pb-24 text-swara-950 lg:pb-32 ${headingAs === "h1" ? "pt-10 lg:pt-14" : "pt-24 lg:pt-32"}`}
    >
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <SectionHeading
          as={headingAs}
          tone="light"
          eyebrow="Portofolio"
          title="Jejak SWARA di panggung Batam."
          intro="Dari pelantikan resmi hingga kolaborasi bisnis, anggota kami hadir di berbagai panggung."
        />

        <PortfolioGallery className={headingAs === "h1" ? "mt-10 lg:mt-12" : "mt-14"} />
      </div>
    </section>
  );
}
