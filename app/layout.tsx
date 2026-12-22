import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import SiteFooter from "./_components/site-footer";
import SiteHeader from "./_components/site-header";
import { org, SITE_URL } from "./_data/site";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const serif = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${org.name} — ${org.fullName}`,
    template: `%s | ${org.name} Kota Batam`,
  },
  description: org.description,
  keywords: ["MC Batam", "MC wedding Batam", "pembawa acara Batam", "MC korporat Batam", "public speaking Batam", "SWARA"],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: `${org.name} — ${org.fullName}`,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2328",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#konten"
          className="sr-only z-[70] rounded-full bg-swara-gold px-4 py-2 text-swara-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Lewati ke konten
        </a>
        <SiteHeader />
        <div id="konten" className="flex flex-1 flex-col">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
