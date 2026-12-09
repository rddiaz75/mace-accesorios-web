"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Search, ShoppingBag, User, Menu, X, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?categoria=proteccion", label: "Protección" },
  { href: "/catalogo?categoria=carteras", label: "Carteras" },
  { href: "/catalogo?categoria=relojes", label: "Relojes" },
];

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  priceUsd: number;
}

export function Header() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const { data: session } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      setDropdownOpen(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError("");
    setDropdownOpen(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("No se pudo buscar");
        }
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("Error de conexión al buscar. Intenta de nuevo.");
          setResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
        setMobileSearchOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const renderSearchDropdown = () => {
    if (!dropdownOpen || query.trim().length < 2) return null;
    return (
      <div
        role="listbox"
        aria-live="polite"
        className="absolute left-0 right-0 mt-1.5 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg overflow-hidden z-40"
      >
        {searching ? (
          <p className="px-3 py-2.5 text-body-sm text-on-surface-variant">
            Buscando piezas...
          </p>
        ) : searchError ? (
          <p className="px-3 py-2.5 text-body-sm text-error">{searchError}</p>
        ) : results.length === 0 ? (
          <p className="px-3 py-2.5 text-body-sm text-on-surface-variant">
            No encontramos piezas para &ldquo;{query.trim()}&rdquo;.
          </p>
        ) : (
          results.map((r) => (
            <Link
              key={r.id}
              href={`/producto/${r.slug}`}
              onClick={() => {
                setDropdownOpen(false);
                setMobileSearchOpen(false);
              }}
              className="flex items-center justify-between px-3 py-2.5 text-body-sm hover:bg-surface-container-low focus-visible:outline-none focus-visible:bg-surface-container-low"
            >
              <span className="truncate">{r.name}</span>
              <span className="font-semibold text-primary tabular-nums ml-2">
                ${r.priceUsd.toFixed(2)}
              </span>
            </Link>
          ))
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-3 z-30 px-2.5 sm:px-4 md:px-6 pointer-events-none">
      <div className="pointer-events-auto max-w-6xl mx-auto rounded-2xl md:rounded-full bg-surface/85 backdrop-blur-md border border-outline-variant/80 shadow-sm px-2.5 sm:px-4 md:px-6 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-primary hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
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
                fontFamily="var(--font-montserrat), sans-serif"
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
                fontFamily="var(--font-cormorant), serif"
                fontSize="5.5"
                fontWeight="500"
              >
                Accesorios
              </text>
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-lg text-primary leading-none">
                MACE
              </span>
              <span className="hidden sm:block font-label text-label-sm text-on-surface-variant leading-none">
                @mace_accesories
              </span>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-5 text-label-lg text-on-surface-variant"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("?")[0]);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-1 transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "text-primary font-semibold"
                    : "hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0" ref={searchContainerRef}>
          <div className="relative hidden sm:block w-48 lg:w-64">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (query.trim().length >= 2) setDropdownOpen(true);
              }}
              placeholder="Buscar piezas..."
              aria-label="Buscar piezas en el catálogo"
              className="w-full pl-9 pr-3 py-2 text-body-sm rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {renderSearchDropdown()}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileOpen(false);
            }}
            aria-expanded={mobileSearchOpen}
            aria-label={mobileSearchOpen ? "Cerrar buscador" : "Buscar piezas"}
            className="sm:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Search className="w-5 h-5" />
          </button>

          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 px-3 min-h-[40px] rounded-full bg-primary-container text-on-primary-container text-label-sm hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title="Panel de administración"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}

          <Link
            href={session?.user ? "/mi-cuenta" : "/login"}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={session?.user ? "Mi cuenta" : "Iniciar sesión"}
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            href="/carrito"
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label={`Mi bolsa de compras (${totalCount})`}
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

      {mobileSearchOpen && (
        <div className="pointer-events-auto sm:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-outline-variant/80 bg-surface/95 backdrop-blur-md shadow-md p-3">
          <div className="relative">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar collares, carteras, relojes..."
              aria-label="Buscar piezas en el catálogo"
              className="w-full pl-9 pr-3 py-2.5 text-body-md rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {renderSearchDropdown()}
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="pointer-events-auto md:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-outline-variant/80 bg-surface/95 backdrop-blur-md shadow-md px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 rounded-md text-label-lg text-on-surface hover:bg-surface-container-low"
            >
              {item.label}
            </Link>
          ))}
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 rounded-md text-label-lg text-primary font-semibold hover:bg-surface-container-low"
            >
              Panel Admin
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
