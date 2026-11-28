import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { site } from "@/config/site";

/*
 * Type system — free stand-ins for the faces recurring on recent Awwwards
 * Sites of the Day (Neue Montreal + a condensed grotesk + a display serif):
 *   Archivo (variable width) → condensed display, width animates on scroll
 *   Instrument Serif italic  → editorial accent words
 *   Geist / Geist Mono       → text and interface labels
 */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const serif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const title = `${site.name} — ${site.role}`;
const description = `Portfolio of ${site.fullName} — ${site.role.toLowerCase()} building production web products, distributed systems, and applied AI.`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description: site.statement,
    url: site.url,
    siteName: site.name,
    images: [{ url: "/media/hero-portrait.webp", width: 1920, height: 1080, alt: site.name }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.statement,
    images: ["/media/hero-portrait.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050706",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${serif.variable} ${geist.variable} ${geistMono.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
