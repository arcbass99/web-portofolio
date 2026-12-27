import type { Metadata, Viewport } from "next";
import { SITE_URL } from "../lib/constants";
import { LiquidGlassFilter } from "../components/ui/LiquidGlassFilter";
import "./globals.css";

const siteUrl = SITE_URL;
const siteName = "I'm Nafis";
const siteTitle = "I'm Nafis - Profil, Track Record & Galeri Digital";
const siteDescription =
  "Profil digital Nafis yang menampilkan perjalanan akademik, track record, galeri karya & dokumentasi kegiatan, produk digital, dan ruang kolaborasi kreatif.";
const ogImage = "/og-image.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: "Muhammad Nafis Alfa Rizky" }],
  creator: "Muhammad Nafis Alfa Rizky",
  publisher: "Muhammad Nafis Alfa Rizky",
  keywords: [
    "Nafis",
    "Muhammad Nafis Alfa Rizky",
    "portfolio",
    "track record",
    "desain visual",
    "produk digital",
    "S1 Biologi UNESA",
  ],
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "I'm Nafis - Profil, Track Record, dan Karya Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    creator: "@imnafis",
    images: [ogImage],
  },
  verification: {
    google: "google41d246e98420bdc6",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Google Sans is not available via next/font/google */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=Google+Sans+Text:wght@400;500;600&display=swap"
        />
      </head>
      <body className="font-sans antialiased min-h-screen">
        <LiquidGlassFilter />
        {children}
      </body>
    </html>
  );
}