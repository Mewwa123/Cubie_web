import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Providers } from "./providers";
import { SEO_DESCRIPTION } from "@/lib/seo";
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

const DEFAULT_TITLE = "Cubie | 3D Printing in Sri Lanka: Figures, Custom Parts & Projects";

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.siteUrl),
  title: {
    default: DEFAULT_TITLE,
    template: "%s · Cubie",
  },
  description: SEO_DESCRIPTION,
  applicationName: "Cubie",
  keywords: [
    "3D printing Sri Lanka",
    "3D printing service",
    "custom 3D printing",
    "3D printed figures",
    "anime figures Sri Lanka",
    "3D printed vehicle parts",
    "university project 3D printing",
    "hand-painted figures",
    "3D printed gifts",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Cubie",
    locale: "en_LK",
    title: DEFAULT_TITLE,
    description: SEO_DESCRIPTION,
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Cubie: 3D printing in Sri Lanka" }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SEO_DESCRIPTION,
    images: ["/og.jpg"],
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
  // suppressHydrationWarning: the page loader's inline script adds classes to <html> before React hydrates.
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
      {/* Google Analytics: production builds only, so local testing isn't counted.
          Loads after the page is interactive. */}
      {process.env.NODE_ENV === "production" && <GoogleAnalytics gaId={SHOP.gaId} />}
    </html>
  );
}
