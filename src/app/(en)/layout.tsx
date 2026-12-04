import type { Metadata, Viewport } from "next";
import "../globals.css";
import "../design-system.css";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LanguageMetadataSync } from "@/components/LanguageMetadataSync";
import { AnalyticsConsent } from "@/components/AnalyticsConsent";
import { AIMascotAssistant } from "@/components/AIMascotAssistant";
import { Geist } from "next/font/google";
import { homeBuildCrewBootstrap } from "@/lib/home-build-crew-bootstrap";
import { SiteFooter } from "@/components/SiteFooter";
import { brand } from "@/lib/brand";

const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-sans" });
const siteUrl = "https://bernecki.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kacper Bernecki — Websites, CRM & AI Automation",
    // Page titles are already composed by the route; appending the brand here duplicates it.
    template: "%s",
  },
  description:
    "Custom websites, CRM software and business applications. Marketing, Meta Ads and automation solutions for companies across Poland.",
  keywords: [
    "Kacper Bernecki",
    "business growth",
    "product sourcing",
    "business implementation",
    "marketing and sales",
    "Frontend Developer",
    "Web App Developer",
    "React Developer",
    "TypeScript Developer",
    "Next.js Developer",
    "Supabase",
    "CRM",
    "AI for businesses",
    "AI and automation",
    "AI assistants for business",
    "dashboardy",
    "aplikacje biznesowe",
    "lead forms",
    "React",
    "TypeScript",
  ],
  authors: [{ name: "Kacper Bernecki" }],
  creator: "Kacper Bernecki",
  openGraph: {
    title: "Kacper Bernecki — websites, CRM, marketing and AI",
    description:
      "Business development, websites, CRM, marketing and AI. Practical help from initial idea through implementation.",
    siteName: "Kacper Bernecki — Websites, CRM and Advertising",
    type: "website",
    locale: "en_US",
    alternateLocale: "pl_PL",
    images: [
      {
        url: "/opengraph-image?hero=20261108-01",
        width: 1200,
        height: 630,
        alt: "Kacper Bernecki with real projects including StarCars, Isto Kebab and B-CRM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kacper Bernecki — Websites, CRM and Digital Advertising",
    description:
      "Custom websites, CRM, Google and Meta advertising, and business automation. See real projects and transparent service pricing.",
    images: ["/opengraph-image?hero=20261108-01"],
  },

  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg?v=kb-silver-circle-20261112-02", type: "image/svg+xml" },
      { url: "/icon?v=kb-silver-circle-20261112-02", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/favicon.svg?v=kb-silver-circle-20261112-02", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon?v=kb-silver-circle-20261112-02", type: "image/png", sizes: "180x180" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brand.background,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`scroll-smooth font-sans ${geist.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: homeBuildCrewBootstrap }} /></head>
      <body>
        <LanguageProvider initialLang="en">
          <AnalyticsConsent />
          <LanguageMetadataSync />
          <LanguageSwitcher />
          {children}
          <SiteFooter />
          <AIMascotAssistant />
        </LanguageProvider>
      </body>
    </html>
  );
}
