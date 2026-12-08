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
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
