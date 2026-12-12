import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Manrope, IBM_Plex_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ViewTracker } from "@/components/engagement";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://driflare.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Driflare — Useful tools. Real solutions.",
    template: "%s — Driflare",
  },
  description:
    "Driflare is a collection of practical online tools for documents, images, calculations, productivity and development. Fast, free and without an account.",
  applicationName: "Driflare",
  keywords: [
    "online tools",
    "pdf tools",
    "image tools",
    "calculators",
    "productivity tools",
    "developer tools",
    "driflare",
  ],
  openGraph: {
    type: "website",
    siteName: "Driflare",
    title: "Driflare — Useful tools. Real solutions.",
    description:
      "Compress a PDF, resize an image, plan your day, convert a file. Practical tools that work without an account.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Driflare — Useful tools. Real solutions.",
    description:
      "Compress a PDF, resize an image, plan your day, convert a file. Practical tools that work without an account.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090b0a" },
  ],
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("driflare-theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (stored === "dark" || (!stored && prefersDark)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable} ${plexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 btn btn-primary"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <ViewTracker />
      </body>
    </html>
  );
}
