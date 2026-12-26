import type { ReactNode } from "react";
import SiteFooter from "./site-footer";
import SiteHeader from "./site-header";

/** Header, footer, dan tautan lompat untuk halaman publik (panel admin punya kerangka sendiri). */
export default function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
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
    </>
  );
}
