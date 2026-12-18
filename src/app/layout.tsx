import type { Metadata } from "next";
import { Sora, Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap"
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap"
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Precision Spares and Tools | Railway & Industrial Components Manufacturer India",
    template: "%s | Precision Spares and Tools"
  },
  description:
    "Precision Spares and Tools is a trusted manufacturer of high-grade electrical and mechanical components for Indian Railways, Metro Rail networks, and heavy industrial infrastructure.",
  keywords: [
    "Railway Components Manufacturer India",
    "Railway Spare Parts Supplier",
    "Electrical Railway Components",
    "Mechanical Railway Components",
    "Metro Rail Components",
    "Precision Engineering Manufacturer",
    "Industrial Spares and Tools"
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Precision Spares and Tools",
    title: "Precision Spares and Tools — Engineering Reliability for the Future of Railways",
    description:
      "Delivering high-grade electrical and mechanical components for Indian Railways, Metro Rail networks, and critical industrial infrastructure.",
    images: [
      {
        url: "/images/hero-railway-cnc.jpg",
        width: 1344,
        height: 756,
        alt: "Precision Spares and Tools — Industrial Engineering & Railway Components"
      }
    ]
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Precision Spares and Tools",
    url: siteUrl,
    logo: `${siteUrl}/images/logo-mark.svg`,
    description:
      "Trusted manufacturer of high-grade electrical and mechanical components for Indian Railways, Metro Rail networks, and heavy industrial infrastructure."
  };

  return (
    <html
      lang="en"
      className={`${sora.variable} ${spaceGrotesk.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-navy text-white antialiased selection:bg-amberaccent selection:text-navy">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
