import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { siteConfig } from "@/lib/site-config";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: `${siteConfig.name} | ${siteConfig.role}`,
  description: `Portfolio of ${siteConfig.name} - ${siteConfig.bio}`,
  keywords: [siteConfig.name, "Forward Deployed AI Engineer", "Forward Deployed Engineer", "AI Engineer", "Full Stack Engineer", "Software Engineer", "Backend Engineer", "RAG", "FastAPI", "Next.js", "TypeScript", "Python", "Portfolio"],
  authors: [{ name: siteConfig.name }],
  icons: {
    icon: siteConfig.faviconUrl,
  },
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.role}`,
    description: "Portfolio showcasing projects, skills, and live GitHub activity",
    url: siteConfig.siteUrl,
    siteName: `${siteConfig.name} Portfolio`,
    type: "website",
    images: [
      {
        url: siteConfig.avatarUrl,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} - ${siteConfig.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.role}`,
    description: "Portfolio showcasing projects, skills, and live GitHub activity",
    images: [siteConfig.avatarUrl],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable}`}>
      <body className="antialiased" suppressHydrationWarning>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
