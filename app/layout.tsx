import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SHOP } from "@/lib/shop";

/**
 * Root layout: document shell, fonts and app-wide context only.
 *
 * The navbar and footer live in app/(site)/layout.tsx rather than here, so the
 * dev-only thumbnail studio in app/(studio) can render a bare, transparent
 * page for screenshotting product images.
 *
 * Two font families, self-hosted by next/font at build time — no runtime
 * request to Google and no layout shift:
 *   Space Grotesk → headings
 *   Inter         → everything else
 */
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.siteUrl),
  title: {
    default: "Cubie — 3D printed objects, one layer at a time",
    template: "%s · Cubie",
  },
  description:
    "3D printed figures, collectibles and custom parts, from vehicle parts to university project pieces. Figures as clean prints or hand-painted. Message us on WhatsApp to order.",
  keywords: ["3D printing", "custom 3D printing", "3D printed figures", "3D printed vehicle parts", "university project 3D printing", "hand-painted figures", "3D printed gifts"],
  openGraph: {
    title: "Cubie — 3D printed objects, one layer at a time",
    description:
      "3D printed figures, collectibles and custom parts, made to order.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050b1a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Lets the sticky phone bars pad themselves clear of the iPhone home indicator.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
