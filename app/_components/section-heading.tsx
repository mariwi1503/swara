import type { ReactNode } from "react";

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  tone = "dark",
  align = "left",
  as: Title = "h2",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** "dark" = latar gelap, "light" = latar terang, "primary" = blok teal utama. */
  tone?: "dark" | "light" | "primary";
  align?: "left" | "center";
  /** Pakai "h1" bila heading ini adalah judul utama halaman. */
  as?: "h1" | "h2";
}) {
  const light = tone === "light";
  return (
    <div className={`reveal max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p
        className={`flex items-center gap-3 text-xs font-semibold tracking-[0.25em] uppercase ${
          align === "center" ? "justify-center" : ""
        } ${light ? "text-swara-primary" : tone === "primary" ? "text-swara-aqua-light" : "text-swara-aqua"}`}
      >
        <span className={`h-px w-8 ${light ? "bg-swara-primary/50" : tone === "primary" ? "bg-swara-aqua-light/60" : "bg-swara-aqua/60"}`} />
        {eyebrow}
      </p>
      <Title
        className={`mt-5 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl ${
          light ? "text-swara-950" : "text-white"
        }`}
      >
        {title}
      </Title>
      {intro && (
        <p
          className={`mt-5 text-base leading-relaxed sm:text-lg ${Title === "h1" ? "hidden lg:block" : ""} ${
            light ? "text-swara-950/65" : "text-white/65"
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}
