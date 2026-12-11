"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { CategoryCoverRotator } from "@/components/CategoryCoverRotator";

export interface CarouselCategory {
  id: string;
  name: string;
  slug: string;
  coverImage?: string | null;
  productImages?: string[];
}

export function CategoryCarousel({
  categories,
}: {
  categories: CarouselCategory[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [triggers, setTriggers] = useState<number[]>(() =>
    categories.map(() => 0)
  );
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const cursorRef = useRef(0);

  const syncPagination = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 8 || track.clientWidth === 0) {
      setPageCount(1);
      setActivePage(0);
      return;
    }
    const pages = Math.max(2, Math.ceil(track.scrollWidth / track.clientWidth));
    const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
    const current = Math.min(pages - 1, Math.round(ratio * (pages - 1)));
    setPageCount(pages);
    setActivePage(current);
  }, []);

  useEffect(() => {
    syncPagination();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => syncPagination());
    ro.observe(track);
    return () => ro.disconnect();
  }, [syncPagination, categories.length]);

  useEffect(() => {
    setTriggers(categories.map(() => 0));
    cursorRef.current = 0;
  }, [categories.length]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setRevealed(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Rotación de imagen en efecto cascada: cada 10s cambia la primera de la izquierda y continúa una a una
  useEffect(() => {
    if (!revealed || reducedMotion || paused || categories.length === 0) return;

    const rotatableIndices = categories
      .map((cat, idx) => {
        const pool = Array.from(new Set((cat.productImages || []).filter(Boolean)));
        return pool.length > 1 ? idx : -1;
      })
      .filter((idx) => idx >= 0);

    if (rotatableIndices.length === 0) return;

    const CASCADE_STEP_MS = 420;
    const CASCADE_CYCLE_MS = 10_000;
    let cascadeTimers: ReturnType<typeof setTimeout>[] = [];

    const clearCascadeTimers = () => {
      cascadeTimers.forEach((t) => clearTimeout(t));
      cascadeTimers = [];
    };

    const runCascade = () => {
      clearCascadeTimers();
      rotatableIndices.forEach((targetIdx, stepIdx) => {
        const t = setTimeout(() => {
          setActiveSlot(targetIdx);
          setTriggers((prev) => {
            const next = [...prev];
            next[targetIdx] = (next[targetIdx] ?? 0) + 1;
            return next;
          });
        }, stepIdx * CASCADE_STEP_MS);
        cascadeTimers.push(t);
      });

      const endTimer = setTimeout(() => {
        setActiveSlot(null);
      }, rotatableIndices.length * CASCADE_STEP_MS + 750);
      cascadeTimers.push(endTimer);
    };

    const interval = setInterval(runCascade, CASCADE_CYCLE_MS);

    return () => {
      clearInterval(interval);
      clearCascadeTimers();
    };
  }, [revealed, reducedMotion, paused, categories]);

  const goToPage = (pageIndex: number) => {
    const track = trackRef.current;
    if (!track || pageCount <= 1) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = (pageIndex / (pageCount - 1)) * maxScroll;
    track.scrollTo({ left: targetLeft, behavior: "smooth" });
  };

  if (categories.length === 0) return null;

  return (
    <section ref={sectionRef} className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-headline text-headline-md text-primary">
          Categorías destacadas
        </h2>

        <div className="flex items-center gap-1">
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={
                paused
                  ? "Reanudar rotación de categorías"
                  : "Pausar rotación de categorías"
              }
              title={paused ? "Reanudar rotación" : "Pausar rotación"}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {paused ? (
                <Play className="w-4 h-4" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </button>
          )}
          <Link
            href="/catalogo"
            className="min-h-[44px] inline-flex items-center px-2 text-label-md text-secondary hover:underline shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Ver todas →
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={syncPagination}
        className="flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none pb-2 px-0.5"
      >
        {categories.map((cat, idx) => {
          const isChanging = activeSlot === idx;
          return (
            <Link
              key={cat.id}
              href={`/catalogo?categoria=${cat.slug}`}
              style={
                reducedMotion
                  ? undefined
                  : { transitionDelay: `${idx * 220}ms` }
              }
              className={`group snap-start shrink-0 flex-[0_0_calc((100%-16px)/2)] sm:flex-[0_0_calc((100%-32px)/3)] md:flex-[0_0_calc((100%-60px)/4)] lg:flex-[0_0_calc((100%-80px)/5)] flex flex-col gap-2.5 rounded-2xl p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
                revealed
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-6 scale-95"
              }`}
            >
              <div
                className={`relative w-full aspect-square rounded-2xl p-1 border-2 overflow-hidden bg-surface-container-lowest transition-colors duration-500 ${
                  isChanging
                    ? "border-accent"
                    : "border-outline-variant group-hover:border-accent"
                }`}
              >
                <CategoryCoverRotator
                  images={cat.productImages || []}
                  fallback={
                    cat.coverImage ||
                    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80"
                  }
                  alt={cat.name}
                  triggerCount={triggers[idx] ?? 0}
                />
              </div>
              <span className="text-title-sm font-medium text-on-surface group-hover:text-primary transition-colors text-center truncate px-1">
                {cat.name}
              </span>
            </Link>
          );
        })}
      </div>

      {pageCount > 1 && (
        <div
          className="flex items-center justify-center gap-2 pt-1"
          role="tablist"
          aria-label="Paginación de categorías"
        >
          {Array.from({ length: pageCount }).map((_, pageIdx) => {
            const isActive = activePage === pageIdx;
            return (
              <button
                key={pageIdx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ir a página ${pageIdx + 1} de categorías`}
                onClick={() => goToPage(pageIdx)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-7 bg-primary"
                      : "w-2 bg-on-surface-variant/35 hover:bg-on-surface-variant/60"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
