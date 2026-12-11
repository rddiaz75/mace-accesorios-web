"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Search, ShoppingBag, User, Menu, X, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";

const NAV_ITEMS = [
  { href: "/", label: "Inicio", categorySlug: null },
  { href: "/catalogo", label: "Catálogo", categorySlug: "" },
  { href: "/catalogo?categoria=proteccion", label: "Amuletos", categorySlug: "proteccion" },
  { href: "/catalogo?categoria=carteras", label: "Carteras", categorySlug: "carteras" },
  { href: "/catalogo?categoria=relojes", label: "Relojes", categorySlug: "relojes" },
];

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  priceUsd: number;
}

function DesktopNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCat = searchParams.get("categoria") || "";
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const resolvedHref =
    NAV_ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === "/catalogo" && activeCat === item.categorySlug
    )?.href ?? null;
  const [optimisticHref, setOptimisticHref] = useState<string | null>(resolvedHref);

  useEffect(() => {
    setOptimisticHref(resolvedHref);
  }, [resolvedHref]);

  const activeHref = optimisticHref ?? resolvedHref;

  const updateIndicator = useCallback(() => {
    if (!activeHref) {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const el = itemRefs.current[activeHref];
    if (!el) return;
    setIndicator({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  }, [activeHref]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener("resize", updateIndicator, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateIndicator).catch(() => {});
    }
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  return (
    <nav
      ref={navRef}
      aria-label="Navegación principal"
      className="relative hidden lg:flex items-center gap-1 p-1 rounded-full bg-surface-container-low/75 border border-outline-variant/60 text-label-md text-on-surface-variant"
    >
      <span
        aria-hidden="true"
        style={{
          width: `${indicator.width}px`,
          transform: `translate3d(${indicator.left}px, 0, 0)`,
          opacity: indicator.opacity,
        }}
        className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-surface-container-lowest shadow-sm transition-[transform,width,opacity] duration-150 ease-out motion-reduce:transition-none"
      />
      {NAV_ITEMS.map((item) => {
        const isActive = item.href === activeHref;
        return (
          <Link
            key={item.href}
            ref={(node) => {
              itemRefs.current[item.href] = node;
            }}
            href={item.href}
            onClick={() => setOptimisticHref(item.href)}
            aria-current={isActive ? "page" : undefined}
            className={`relative z-10 min-h-[40px] inline-flex items-center px-4 rounded-full transition-colors duration-100 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? "text-primary font-semibold"
                : "hover:text-primary hover:bg-surface-container-lowest/40"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const router = useRouter();
  const { totalCount } = useCart();
  const { data: session } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [bagPulse, setBagPulse] = useState(false);
  const [bagDrop, setBagDrop] = useState(false);
  const [scrollShadow, setScrollShadow] = useState<{
    active: boolean;
    offsetY: number;
  }>({ active: false, offsetY: 0 });

  const prevCountRef = useRef(totalCount);
  const bagPulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);

  const triggerBagPulse = useCallback(() => {
    if (bagPulseTimerRef.current) clearTimeout(bagPulseTimerRef.current);
    setBagPulse(false);
    requestAnimationFrame(() => {
      setBagPulse(true);
      bagPulseTimerRef.current = setTimeout(() => setBagPulse(false), 750);
    });
  }, []);

  const triggerBagDrop = useCallback(() => {
    if (bagPulseTimerRef.current) clearTimeout(bagPulseTimerRef.current);
    setBagPulse(false);
    setBagDrop(false);
    requestAnimationFrame(() => {
      setBagDrop(true);
      bagPulseTimerRef.current = setTimeout(() => setBagDrop(false), 580);
    });
  }, []);

  useEffect(() => {
    if (totalCount > prevCountRef.current) {
      triggerBagPulse();
    } else if (totalCount < prevCountRef.current) {
      triggerBagDrop();
    }
    prevCountRef.current = totalCount;
  }, [totalCount, triggerBagPulse, triggerBagDrop]);

  useEffect(() => {
    const onBagLanded = () => triggerBagPulse();
    window.addEventListener("mace:bag-landed", onBagLanded);
    return () => {
      window.removeEventListener("mace:bag-landed", onBagLanded);
      if (bagPulseTimerRef.current) clearTimeout(bagPulseTimerRef.current);
    };
  }, [triggerBagPulse]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let lastY = window.scrollY;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;
      if (delta === 0) return;

      // Al bajar (delta > 0) la sombra sube (offsetY negativo); al subir baja
      const clamped = Math.max(-14, Math.min(14, -Math.sign(delta) * Math.min(14, Math.max(6, Math.abs(delta) * 0.45))));
      setScrollShadow({ active: true, offsetY: clamped });

      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        setScrollShadow({ active: false, offsetY: 0 });
      }, 180);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      setDropdownOpen(false);
      setActiveIndex(-1);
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
        setActiveIndex(-1);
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
        setActiveIndex(-1);
      } else if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        desktopSearchInputRef.current?.focus();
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

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && results[activeIndex]) {
      e.preventDefault();
      setDropdownOpen(false);
      setMobileSearchOpen(false);
      router.push(`/producto/${results[activeIndex].slug}`);
    }
  };

  const renderSearchDropdown = () => {
    if (!dropdownOpen || query.trim().length < 2) return null;
    return (
      <div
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
          <ul role="list" className="divide-y divide-outline-variant/40">
            {results.map((r, idx) => (
              <li key={r.id} role="listitem">
                <Link
                  href={`/producto/${r.slug}`}
                  onClick={() => {
                    setDropdownOpen(false);
                    setMobileSearchOpen(false);
                  }}
                  className={`flex items-center justify-between px-3 py-2.5 text-body-sm transition-colors focus-visible:outline-none focus-visible:bg-surface-container-low ${
                    idx === activeIndex
                      ? "bg-surface-container-low font-medium"
                      : "hover:bg-surface-container-low"
                  }`}
                >
                  <span className="truncate">{r.name}</span>
                  <span className="font-semibold text-primary tabular-nums ml-2">
                    ${r.priceUsd.toFixed(2)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-3 z-30 px-2.5 sm:px-4 md:px-6 pointer-events-none">
      <div
        style={{
          boxShadow: scrollShadow.active
            ? `0 ${scrollShadow.offsetY}px 24px -2px rgba(169, 119, 106, 0.58)`
            : "0 0px 0px 0px rgba(169, 119, 106, 0)",
        }}
        className="pointer-events-auto max-w-6xl mx-auto rounded-2xl lg:rounded-full bg-surface/85 backdrop-blur-md border border-outline-variant/80 transition-[box-shadow] duration-300 ease-out px-2.5 sm:px-4 lg:px-6 py-2 flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-primary hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="min-h-[48px] flex items-center gap-2 rounded-full pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Logo MACE Accesorios"
            >
              <circle cx="20" cy="20" r="20" fill="var(--color-primary)" />
              <text
                x="20"
                y="20"
                textAnchor="middle"
                fill="var(--color-on-primary)"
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
                fill="var(--color-primary-container)"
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
              <span className="hidden lg:block font-label text-label-sm text-on-surface-variant leading-none">
                @mace_accesories
              </span>
            </div>
          </Link>
        </div>

        <Suspense fallback={<div className="hidden lg:block w-80" />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0" ref={searchContainerRef}>
          <div className="relative hidden sm:block w-48 lg:w-64">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={desktopSearchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => {
                if (query.trim().length >= 2) setDropdownOpen(true);
              }}
              placeholder="Buscar piezas..."
              aria-label="Buscar piezas en el catálogo"
              className="w-full min-h-[40px] pl-10 pr-10 py-2 text-body-sm rounded-full bg-surface-container-lowest/90 border border-outline-variant text-on-surface placeholder:text-on-surface-variant/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {!query && (
              <kbd
                aria-hidden="true"
                className="hidden xl:inline-flex items-center justify-center px-1.5 h-5 text-[11px] font-medium text-on-surface-variant/80 bg-surface-container-low border border-outline-variant/80 rounded absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                /
              </kbd>
            )}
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
              className="hidden lg:inline-flex items-center gap-1 px-3 min-h-[40px] rounded-full bg-primary-container text-on-primary-container text-label-sm hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title="Panel de administración"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          )}

          <Link
            href={session?.user ? "/mi-cuenta" : "/login"}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full hover:bg-surface-container text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={session?.user ? "Mi cuenta" : "Iniciar sesión"}
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            id="mace-bag-button"
            href="/carrito"
            className={`relative min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-primary text-on-primary hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
              bagPulse ? "animate-mace-bag-bounce" : ""
            }`}
            aria-label={`Mi bolsa de compras (${totalCount})`}
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 && (
              <span
                id="mace-bag-count"
                className={`absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-accent text-on-accent text-[11px] font-bold flex items-center justify-center tabular-nums ${
                  bagPulse
                    ? "animate-mace-badge-pop"
                    : bagDrop
                    ? "animate-mace-badge-drop"
                    : ""
                }`}
              >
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
              onKeyDown={handleSearchKeyDown}
              placeholder="Buscar collares, carteras, relojes..."
              aria-label="Buscar piezas en el catálogo"
              className="w-full pl-9 pr-3 py-2.5 text-body-md rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {renderSearchDropdown()}
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-outline-variant/80 bg-surface/95 backdrop-blur-md shadow-md px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 rounded-md text-label-lg text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {item.label}
            </Link>
          ))}
          {session?.user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 rounded-md text-label-lg text-primary font-semibold hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Panel Admin
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
