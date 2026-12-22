import type { StaticImageData } from "next/image";
import alfredo from "@/public/images/members/alfredo-sihombing.png";
import anan from "@/public/images/members/anan-dimar.png";
import fitri from "@/public/images/members/fitri-ali-warni.png";
import happy from "@/public/images/members/happy-rainy.png";
import johansem from "@/public/images/members/johansem-tampubolon.png";
import maharani from "@/public/images/members/maharani-purba.png";
import morten from "@/public/images/members/morten-hasugian.png";
import rangga from "@/public/images/members/rangga-aquarista.png";
import rio from "@/public/images/members/rio-sauti.png";
import sabianri from "@/public/images/members/sabianri-albi.png";
import yogi from "@/public/images/members/yogi-ferdiansyah.png";
import yokhebed from "@/public/images/members/yokhebed-rajagukguk.png";

export const categories = [
  "Wedding",
  "Formal & Korporat",
  "Talk Show & Podcast",
  "Hiburan & Seni",
] as const;
export type Category = (typeof categories)[number];

export type Member = {
  slug: string;
  name: string;
  /** Gelar akademik/profesi, ditampilkan terpisah dari nama. */
  credential?: string;
  specialty: string;
  /** true = menangani semua jenis acara; tampil di setiap filter. */
  allEvent: boolean;
  categories: Category[];
  tagline: string;
  phone: string;
  instagram: string;
  photo: StaticImageData;
  /** Cuplikan suara 10–15 detik di /public/audio, mis. "/audio/maharani-purba.m4a". */
  audio?: string;
};

const DEFAULT_TAGLINE = "Elegance in Words, Excellence in Performance";

// Sumber: halaman profil anggota di PDF. Urutan mengikuti PDF.
export const members: Member[] = [
  {
    slug: "maharani-purba",
    name: "Maharani Purba",
    specialty: "MC All Event",
    allEvent: true,
    categories: [],
    tagline: DEFAULT_TAGLINE,
    phone: "0878 3170 0411",
    instagram: "rani_cutezz",
    photo: maharani,
    audio: "/audio/female1.mp3",
  },
  {
    slug: "fitri-ali-warni",
    name: "Fitri Ali Warni",
    credential: "C.Mc",
    specialty: "All Event Handling",
    allEvent: true,
    categories: [],
    tagline: DEFAULT_TAGLINE,
    phone: "0853 5510 0197",
    instagram: "fitriwarni_mcbatam",
    photo: fitri,
    audio: "/audio/female4.mp3",
  },
  {
    slug: "happy-rainy",
    name: "Happy Rainy",
    credential: "S.Psi",
    specialty: "All Event Handling",
    allEvent: true,
    categories: [],
    tagline: DEFAULT_TAGLINE,
    phone: "0813 7450 5398",
    instagram: "mc_rainy_ceria",
    photo: happy,
    audio: "/audio/female2.mp3",
  },
  {
    slug: "johansem-tampubolon",
    name: "Johansem Tampubolon",
    specialty: "All Event Handling",
    allEvent: true,
    categories: [],
    tagline: DEFAULT_TAGLINE,
    phone: "0813 7244 0059",
    instagram: "Jo_Tampubolon",
    photo: johansem,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "rangga-aquarista",
    name: "Rangga Aquarista Suhartono",
    credential: "S.I.Kom",
    specialty: "MC, MUA, Fashion Carnaval, Koreografer, Coach Modelling",
    allEvent: false,
    categories: ["Hiburan & Seni"],
    tagline: DEFAULT_TAGLINE,
    phone: "0852 6397 9778",
    instagram: "Angga_rampink",
    photo: rangga,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "alfredo-sihombing",
    name: "Alfredo Sihombing",
    specialty: "Communications Practitioner",
    allEvent: false,
    categories: ["Formal & Korporat"],
    tagline: DEFAULT_TAGLINE,
    // TODO: di PDF nomor ini sama dengan nomor Rangga — minta nomor yang benar.
    phone: "0852 6397 9778",
    instagram: "siabangedo",
    photo: alfredo,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "yogi-ferdiansyah",
    name: "Yogi Ferdiansyah",
    credential: "S.Pd., Gr.",
    specialty: "Wedding • Corporate • Formal • Entertainment",
    allEvent: false,
    categories: ["Wedding", "Formal & Korporat", "Hiburan & Seni"],
    tagline: "Every Moment Deserves a Remarkable Host",
    phone: "0822 8778 1607",
    // TODO: "giferdian-22" bukan username Instagram yang valid (tanda "-") — konfirmasi.
    instagram: "giferdian-22",
    photo: yogi,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "rio-sauti",
    name: "Rio Sauti", // TODO: Instagram "riosayuti" — konfirmasi ejaan nama.
    credential: "S.H.",
    specialty: "Wedding & Storytelling",
    allEvent: false,
    categories: ["Wedding"],
    tagline: DEFAULT_TAGLINE,
    phone: "0852 7477 4727",
    instagram: "riosayuti",
    photo: rio,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "sabianri-albi",
    name: "Sabianri Albi",
    credential: "S.Pd., Gr.",
    specialty: "Talk Show, Wedding, Formal & Informal Event",
    allEvent: false,
    categories: ["Talk Show & Podcast", "Wedding", "Formal & Korporat"],
    tagline: DEFAULT_TAGLINE,
    phone: "0853 5574 5289",
    instagram: "Mc_swaraandryasmin21",
    photo: sabianri,
    audio: "/audio/female4.mp3",
  },
  {
    slug: "yokhebed-rajagukguk",
    name: "Yokhebed Rajagukguk",
    credential: "A.Md.Ak.",
    specialty: "All Events",
    allEvent: true,
    categories: [],
    tagline: DEFAULT_TAGLINE,
    phone: "0811 7702 770",
    instagram: "keke.aritra",
    photo: yokhebed,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "morten-hasugian",
    name: "Morten Hasugian",
    credential: "S.T.",
    specialty: "Talk Show, Podcast",
    allEvent: false,
    categories: ["Talk Show & Podcast"],
    tagline: DEFAULT_TAGLINE,
    phone: "0811 7002 348",
    instagram: "Mortenhasugian",
    photo: morten,
    audio: "/audio/male1.mp3",
  },
  {
    slug: "anan-dimar",
    name: "Anan Dimar Miguna Alam",
    specialty: "MC All Event, Singer & Acting",
    allEvent: true,
    categories: ["Hiburan & Seni"],
    tagline: DEFAULT_TAGLINE,
    phone: "0813 8855 853",
    instagram: "duosachet.batam",
    photo: anan,
    audio: "/audio/female3.mp3",
  },
];

export function getMember(slug: string) {
  return members.find((m) => m.slug === slug);
}

export function fullName(m: Member) {
  return m.credential ? `${m.name}, ${m.credential}` : m.name;
}

export function instagramUrl(handle: string) {
  return `https://instagram.com/${handle}`;
}
