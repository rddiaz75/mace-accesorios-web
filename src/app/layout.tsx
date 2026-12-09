import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ConsentBanner } from "@/components/ConsentBanner";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXTAUTH_URL || "https://mace-accesorios-web.vercel.app"
  ),
  title: {
    default: "MACE Accesorios — Joyería, Relojes y Amuletos en Venezuela",
    template: "%s | MACE Accesorios",
  },
  description:
    "Boutique venezolana de bisutería en acero inoxidable, EarCuffs, relojes, carteras y amuletos de protección. Precios en USD y Bs.",
  openGraph: {
    type: "website",
    locale: "es_VE",
    siteName: "MACE Accesorios",
    title: "MACE Accesorios — Joyería, Relojes y Amuletos",
    description:
      "Descubre piezas delicadas en acero inoxidable, carteras y amuletos de protección.",
    images: [
      {
        url: "/og-mace.jpg",
        width: 1024,
        height: 1024,
        alt: "MACE Accesorios — Accesorios, Bisutería y Joyería",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MACE Accesorios — Joyería, Relojes y Amuletos",
    description:
      "Boutique venezolana de bisutería en acero inoxidable, EarCuffs, relojes, carteras y amuletos de protección.",
    images: ["/og-mace.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="font-body bg-surface text-on-surface min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-primary focus:text-on-primary focus:text-label-md"
        >
          Saltar al contenido
        </a>
        <Providers>
          <Header />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer />
          <ConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
