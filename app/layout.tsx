import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Big_Shoulders_Stencil, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Intro } from "@/components/layout/intro";
import { LiveProvider } from "@/components/live/live-provider";
import { StaffConsole } from "@/components/admin/staff-console";

const display = Big_Shoulders({ subsets: ["latin"], variable: "--font-big-shoulders", axes: ["opsz"], display: "swap", adjustFontFallback: false });
const stencil = Big_Shoulders_Stencil({ subsets: ["latin"], variable: "--font-big-shoulders-stencil", weight: ["800"], display: "swap", preload: false, adjustFontFallback: false });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-plex-mono", weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.fullName}`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.fullName,
  openGraph: {
    type: "website",
    siteName: site.fullName,
    title: site.fullName,
    description: site.description,
    images: [{ url: "/og/site.jpg", width: 1200, height: 630, alt: "Site-416 Professional Roleplay" }],
  },
  twitter: { card: "summary_large_image", images: ["/og/site.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#090a0b",
  colorScheme: "dark",
};

// Runs before first paint: enables reveal motion and the once-per-session opening.
const boot = `(function(){var d=document.documentElement;d.classList.remove('no-js');try{var p=location.pathname;if(p.slice(-1)==='/')p=p.slice(0,-1);if(p==='${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}'&&!sessionStorage.getItem('s416-intro')&&matchMedia('(pointer: fine) and (min-width: 1024px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-intro','play');sessionStorage.setItem('s416-intro','1');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`no-js ${display.variable} ${stencil.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip-link meta-l">Skip to content</a>
        <Intro />
        <LiveProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <StaffConsole />
        </LiveProvider>
      </body>
    </html>
  );
}
