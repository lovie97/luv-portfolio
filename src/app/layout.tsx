import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Background } from "@/components/site/Background";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { HashAnchorFix } from "@/components/site/HashAnchorFix";
import { site } from "@/lib/site";
import { isPreviewBuild } from "@/lib/paths";
import { ogImage } from "@/lib/seo";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["opsz", "wdth"],
  display: "swap",
});

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: "luvpatel.net",
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Luv Patel",
    "software engineer",
    "AI systems",
    "AI agents",
    "voice agents",
    "automation",
    "web applications",
    "internal tools",
    "Next.js",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [ogImage.url],
  },
  robots: isPreviewBuild ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08090b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} dark`} data-scroll-behavior="smooth">
      <body className="relative min-h-dvh antialiased">
        <MotionProvider>
          <a href="#content" className="skip-link">
            Skip to content
          </a>
          <Background />
          <HashAnchorFix />
          <SiteNav />
          <main id="content" tabIndex={-1} className="relative z-10 outline-none">
            {children}
          </main>
          <SiteFooter year={new Date().getFullYear()} />
        </MotionProvider>
      </body>
    </html>
  );
}
