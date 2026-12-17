import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AppMotionProvider } from "@/components/motion/MotionPrimitives";
import { PageTransition } from "@/components/motion/PageTransition";
import { AtmosphereProvider } from "@/components/three/AtmosphereContext";
import { GlobalMountainBackdrop } from "@/components/three/GlobalMountainBackdrop";
import { siteConfig } from "@/data/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s`,
  },
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    siteName: siteConfig.name,
    type: "website",
    images: [
      {
        url: "/images/demo/hero-sahyadri.jpg",
        width: 1600,
        height: 900,
        alt: "Karwaan Escapes — Misty Sahyadri mountain ridgelines at dawn",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-charcoal text-ivory">
        <AppMotionProvider>
          <AtmosphereProvider>
            <GlobalMountainBackdrop />
            <Navbar />
            <main className="relative z-10 flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <div className="relative z-10">
              <Footer />
            </div>
          </AtmosphereProvider>
        </AppMotionProvider>
      </body>
    </html>
  );
}
