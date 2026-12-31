import { getSiteSettings } from "@/lib/content";
import { waLink } from "../../_data/site";
import { WaveMark, WhatsApp } from "../icons";

const roles = [
  "Pembawa acara",
  "Host & moderator",
  "Pembaca berita",
  "Penyiar radio",
  "Presenter televisi",
  "Make up artist",
  "Wedding organizer",
];

export default async function Join({ headingAs: Title = "h2" }: { headingAs?: "h1" | "h2" }) {
  const { contact } = await getSiteSettings();

  return (
    <section
      className={`bg-swara-cream px-6 pb-24 lg:px-10 lg:pb-32 ${Title === "h1" ? "pt-8 lg:pt-10" : "pt-24 lg:pt-32"}`}
    >
      <div className="reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-swara-gold px-8 py-14 text-swara-950 sm:px-14 lg:py-20">
        <WaveMark aria-hidden className="absolute -right-10 -bottom-16 h-80 w-80 text-swara-950/[0.06]" />
        <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] uppercase">Gabung SWARA</p>
            <Title className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
              Tumbuh bersama komunitas resmi pembawa acara Kota Batam.
            </Title>
            <p className={`${Title === "h1" ? "hidden lg:block " : ""}mt-5 max-w-xl text-swara-950/75 sm:text-lg`}>
              Dapatkan pelatihan dan pembekalan public speaking, jejaring kemitraan dengan instansi dan
              perusahaan, serta panggung untuk berkembang.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {roles.map((r) => (
                <li key={r} className="rounded-full border border-swara-950/20 px-3 py-1 text-sm">
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:justify-self-end">
            <a
              href={waLink(
                contact.humasPhone,
                `Halo ${contact.humasLabel}, saya tertarik bergabung menjadi anggota SWARA. Boleh minta info pendaftarannya?`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-full bg-swara-950 px-8 py-4 font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              <WhatsApp className="h-5 w-5 text-swara-gold" />
              Daftar via WhatsApp Humas
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
