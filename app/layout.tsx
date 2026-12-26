import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { ORG_FULL_NAME, ORG_NAME, SITE_URL } from "./_data/site";
import { getSiteSettings } from "@/lib/content";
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

export async function generateMetadata(): Promise<Metadata> {
  const { identity: org } = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${ORG_NAME} — ${ORG_FULL_NAME}`,
      template: `%s | ${ORG_NAME} Kota Batam`,
    },
    description: org.description,
    keywords: ["MC Batam", "MC wedding Batam", "pembawa acara Batam", "MC korporat Batam", "public speaking Batam", "SWARA"],
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: `${ORG_NAME} — ${ORG_FULL_NAME}`,
    },
  };
}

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
        {children}
      </body>
    </html>
  );
}
