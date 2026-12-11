import Link from "next/link";
import { MapPin, ShieldCheck, Sparkles, Truck, MessageCircle } from "lucide-react";
import { getCategories, getExchangeRate, getProducts } from "@/lib/catalog-data";
import { ProductCard } from "@/components/ProductCard";
import { CategoryCarousel } from "@/components/CategoryCarousel";
import { ScrollRevealItem } from "@/components/ScrollRevealItem";
import { HeroParallax } from "@/components/HeroParallax";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, products, exchangeRate] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true }),
    getExchangeRate(),
  ]);

  const highlighted = categories.filter((c) => c.isHighlight);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-12">
      {/* Hero Editorial */}
      <section className="rounded-xl bg-surface-container-lowest border border-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-2 items-center">
        <div className="order-2 md:order-1 p-6 sm:p-8 md:p-12 space-y-5 animate-mace-hero">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-on-accent text-label-md font-medium">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Nueva colección
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-primary text-balance">
            Detalles que elevan tu día a día
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-md">
            Piezas en acero inoxidable, earcuffs, relojes, carteras y amuletos de
            protección listos para brillar contigo.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/catalogo"
              className="min-h-[44px] inline-flex items-center px-6 py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Ver lo más nuevo
            </Link>
            <Link
              href="#tienda-fisica"
              className="min-h-[44px] inline-flex items-center px-6 py-3 rounded-md border border-outline bg-surface-container-lowest text-on-surface text-label-lg hover:bg-surface-container-low hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Visitar tienda
            </Link>
          </div>
          <p className="text-body-sm text-on-surface-variant tabular-nums pt-1">
            Tasa BCV del día:{" "}
            <strong className="text-on-surface">
              1 USD = Bs. {exchangeRate.toFixed(2).replace(".", ",")}
            </strong>{" "}
            · Pago Móvil, Zelle y Binance
          </p>
        </div>

        <HeroParallax
          src="/hero-mace.jpg"
          alt="Colección MACE Accesorios"
        />
      </section>

      {/* Destacados tipo carrusel */}
      <CategoryCarousel categories={highlighted} />

      {/* Grid de productos destacados */}
      <section className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
            Piezas favoritas
          </h2>
          <Link
            href="/catalogo"
            className="text-label-md md:text-label-lg text-primary hover:underline shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Ver todo →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="p-8 text-center rounded-lg bg-surface-container-lowest border border-outline-variant space-y-3">
            <p className="text-title-md text-on-surface">
              Pronto verás nuestras nuevas piezas destacadas aquí.
            </p>
            <Link
              href="/catalogo"
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Explorar catálogo completo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-5">
            {products.slice(0, 10).map((product, idx) => (
              <ScrollRevealItem key={product.id} index={idx} columns={5}>
                <ProductCard
                  product={product}
                  exchangeRate={exchangeRate}
                />
              </ScrollRevealItem>
            ))}
          </div>
        )}
      </section>

      {/* Beneficios y Tienda Física */}
      <section
        id="tienda-fisica"
        className="grid grid-cols-1 md:grid-cols-3 gap-4 scroll-mt-24"
      >
        <ScrollRevealItem index={0}>
          <div className="h-full group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-md">
            <ShieldCheck className="w-6 h-6 text-primary transition-transform duration-300 group-hover:scale-110" />
            <h3 className="font-title text-title-md text-on-surface">
              Pagos seguros en USD y Bs
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Pago Móvil, Transferencia, Zelle, Binance USDT y efectivo en tienda.
            </p>
          </div>
        </ScrollRevealItem>
        <ScrollRevealItem index={1}>
          <div className="h-full group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-md">
            <Truck className="w-6 h-6 text-primary transition-transform duration-300 group-hover:scale-110" />
            <h3 className="font-title text-title-md text-on-surface">
              Envíos a toda Venezuela
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Despacho por MRW, Zoom o Tealca, delivery local y retiro gratis.
            </p>
          </div>
        </ScrollRevealItem>
        <ScrollRevealItem index={2}>
          <div className="h-full group p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-md">
            <MapPin className="w-6 h-6 text-primary transition-transform duration-300 group-hover:scale-110" />
            <h3 className="font-title text-title-md text-on-surface">
              Visítanos en tienda
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              CC Paseo Las Delicias, Local 14 · Lun a Sáb 10:00 AM - 6:00 PM.
            </p>
          </div>
        </ScrollRevealItem>
      </section>

      {/* Cierre / Asesoría */}
      <section className="rounded-xl bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-headline text-headline-md text-primary">
            ¿Buscas un regalo o asesoría personalizada?
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Explora todas nuestras piezas disponibles o escríbenos directo por WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/catalogo"
            className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Explorar catálogo
          </Link>
          <a
            href="https://wa.me/584125550192"
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-outline bg-surface-container-lowest text-success text-label-lg hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MessageCircle className="w-4 h-4" />
            Asesoría WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
