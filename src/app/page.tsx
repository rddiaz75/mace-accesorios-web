import Link from "next/link";
import { Sparkles, MapPin, ShieldCheck, Truck } from "lucide-react";
import { getCategories, getExchangeRate, getProducts } from "@/lib/catalog-data";
import { ProductCard } from "@/components/ProductCard";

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
      <section className="relative overflow-hidden rounded-xl bg-surface-container border border-outline-variant p-6 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-md">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Nueva colección cálida · Tasa BCV: Bs. {exchangeRate.toFixed(2)}
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-primary">
            Tu nuevo amuleto favorito 🧿
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-md">
            Piezas delicadas en acero inoxidable, EarCuffs, relojes minimalistas y
            carteras pensadas para acompañarte todos los días.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/catalogo"
              className="px-6 py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary transition-colors"
            >
              Explorar catálogo
            </Link>
            <Link
              href="/catalogo?categoria=proteccion"
              className="px-6 py-3 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface text-label-lg hover:bg-surface-container-low transition-colors"
            >
              Ver amuletos
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/3] md:aspect-square rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low">
          <img
            src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900&q=80"
            alt="Colección MACE Accesorios"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Destacados estilo Instagram */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-primary">
            Categorías destacadas
          </h2>
          <Link href="/catalogo" className="text-label-md text-secondary hover:underline">
            Ver todas →
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {highlighted.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalogo?categoria=${cat.slug}`}
              className="flex flex-col items-center gap-2 shrink-0 group"
            >
              <div className="w-20 h-20 rounded-full p-0.5 border-2 border-accent overflow-hidden bg-surface-container-lowest">
                <img
                  src={
                    cat.coverImage ||
                    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80"
                  }
                  alt={cat.name}
                  className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform"
                />
              </div>
              <span className="text-label-md text-on-surface">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Grid de productos destacados */}
      <section className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-label-sm text-terracota uppercase tracking-wider">
              Selección MACE
            </p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
              Piezas favoritas
            </h2>
          </div>
          <Link href="/catalogo" className="text-label-lg text-primary hover:underline">
            Ver catálogo completo
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {products.slice(0, 6).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              exchangeRate={exchangeRate}
            />
          ))}
        </div>
      </section>

      {/* Beneficios y Tienda Física */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <h3 className="font-title text-title-md text-on-surface">
            Pagos seguros en USD y Bs
          </h3>
          <p className="text-body-sm text-on-surface-variant">
            Pago Móvil, Transferencia, Zelle, Binance USDT y efectivo en tienda.
          </p>
        </div>
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2">
          <Truck className="w-6 h-6 text-primary" />
          <h3 className="font-title text-title-md text-on-surface">
            Envíos a toda Venezuela
          </h3>
          <p className="text-body-sm text-on-surface-variant">
            Despacho por MRW, Zoom o Tealca, delivery local y retiro gratis.
          </p>
        </div>
        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2">
          <MapPin className="w-6 h-6 text-primary" />
          <h3 className="font-title text-title-md text-on-surface">
            Visítanos en tienda
          </h3>
          <p className="text-body-sm text-on-surface-variant">
            CC Paseo Las Delicias, Local 14 · Lun a Sáb 10:00 AM - 6:00 PM.
          </p>
        </div>
      </section>
    </div>
  );
}
