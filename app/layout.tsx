import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Pinyon_Script } from "next/font/google";

import { MotionProvider } from "@/components/ui/motion-provider";
import { INTRO_BOOT_SCRIPT } from "@/components/intro/intro-state";
import { coupleNames, dates } from "@/lib/site";

import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const title = `${coupleNames} · One Year of Forever`;
const description = `Celebrate the first wedding anniversary of ${coupleNames}, who married on ${dates.weddingLong}. Leave a wish or share a photo from the wedding.`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    images: [{ url: "/img/hero.jpeg", width: 810, height: 1080, alt: coupleNames }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/img/hero.jpeg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#361612",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cinzel.variable} ${pinyon.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Decides before first paint whether the intro plays, so there's no flash. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <noscript>
          <style>{`#intro{display:none!important}[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-svh overflow-x-clip">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
