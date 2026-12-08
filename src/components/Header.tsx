"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Search, ShoppingBag, User, Menu, X, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";

export function Header() {
  const { totalCount } = useCart();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Array<{ id: string; name: string; slug: string; priceUsd: number }>
  >([]);

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.trim().length < 2) {
      setResults([]);
      return;
    }
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(val.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch {
      // silencioso
    }
  };

  return (
    <header className="sticky top-3 z-30 px-3 md:px-6 pointer-events-none">
      <div className="pointer-events-auto max-w-6xl mx-auto rounded-2xl md:rounded-full bg-surface/65 backdrop-blur-md border border-outline-variant/60 shadow-sm px-4 md:px-6 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-md text-primary hover:bg-surface-container"
            aria-label="Abrir menú"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Logo MACE Accesorios"
            >
              <circle cx="20" cy="20" r="20" fill="#5A3A2E" />
              <text
                x="20"
                y="20"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Montserrat, sans-serif"
                fontSize="9.5"
                fontWeight="600"
                letterSpacing="1.2"
              >
                MACE
              </text>
              <text
                x="20"
                y="27.5"
                textAnchor="middle"
                fill="#EADFD2"
                fontFamily="Cormorant Garamond, serif"
                fontSize="5.5"
                fontWeight="500"
              >
                Accesorios
              </text>
            </svg>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-primary leading-none">
                MACE
              </span>
              <span className="font-label text-label-sm text-on-surface-variant leading-none">
                @mace_accesories
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-label-lg text-on-surface-variant">
          <Link href="/" className="hover:text-primary transition-colors">
            Inicio
          </Link>
          <Link href="/catalogo" className="hover:text-primary transition-colors">
            Catálogo
          </Link>
          <Link
            href="/catalogo?categoria=proteccion"
            className="hover:text-primary transition-colors"
          >
            Protección
          </Link>
          <Link
            href="/catalogo?categoria=carteras"
            className="hover:text-primary transition-colors"
          >
            Carteras
          </Link>
          <Link
            href="/catalogo?categoria=relojes"
            className="hover:text-primary transition-colors"
          >
            Relojes
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block w-48 lg:w-64">
            <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar piezas..."
              className="w-full pl-9 pr-3 py-1.5 text-body-sm rounded-full bg-surface-container-lowest border border-outline-variant focus:outline-none focus:border-primary"
            />
            {results.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg overflow-hidden z-40">
                {results.map((r) => (
                  <Link
                    key={r.id}
                    href={`/producto/${r.slug}`}
                    onClick={() => setResults([])}
                    className="flex items-center justify-between px-3 py-2 text-body-sm hover:bg-surface-container-low"
                  >
                    <span className="truncate">{r.name}</span>
                    <span className="font-semibold text-primary tabular-nums">
                      ${r.priceUsd.toFixed(2)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-primary-container text-on-primary-container text-label-sm hover:bg-surface-container-high"
              title="Panel de administración"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}

          <Link
            href={session?.user ? "/mi-cuenta" : "/login"}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface transition-colors"
            aria-label="Mi cuenta"
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            href="/carrito"
            className="relative p-2 rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors"
            aria-label="Mi bolsa de compras"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto md:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-outline-variant/60 bg-surface/90 backdrop-blur-md shadow-md px-4 py-3 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-label-lg text-on-surface"
          >
            Inicio
          </Link>
          <Link
            href="/catalogo"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-label-lg text-on-surface"
          >
            Catálogo completo
          </Link>
          <Link
            href="/catalogo?categoria=proteccion"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-label-lg text-on-surface"
          >
            Protección 🧿
          </Link>
          <Link
            href="/catalogo?categoria=earcuffs"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-label-lg text-on-surface"
          >
            EarCuffs y Aretes
          </Link>
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-label-lg text-primary font-semibold"
            >
              Panel Admin
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
