"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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
  const stickyInnerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [triggers, setTriggers] = useState<number[]>(() =>
    categories.map(() => 0)
  );
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const [scrollExtraPx, setScrollExtraPx] = useState(0);
  const [scrollRevealedCount, setScrollRevealedCount] = useState(categories.length);
  const cursorRef = useRef(0);
  const manualOverrideRef = useRef(false);

  const syncPagination = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 8 || track.clientWidth === 0) {
      setPageCount(1);
      setActivePage(0);
      setScrollExtraPx(0);
      return;
    }
    const pages = Math.max(2, Math.ceil(track.scrollWidth / track.clientWidth));
    const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
    const current = Math.min(pages - 1, Math.round(ratio * (pages - 1)));
    setPageCount(pages);
    setActivePage(current);
    setScrollExtraPx(Math.min(360, Math.max(180, Math.round(maxScroll))));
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
    if (!revealed || reducedMotion || categories.length === 0) return;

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
  }, [revealed, reducedMotion, categories]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (reducedMotion || scrollExtraPx <= 0) {
      setScrollRevealedCount(categories.length);
      return;
    }

    let rafId = 0;
    const STICKY_TOP_PX = 96;

    const updateOnScroll = () => {
      rafId = 0;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 8) return;

      // Progreso 0..1 mientras la sección está fijada en sticky
      const scrolledInSticky = STICKY_TOP_PX - rect.top;
      const progress = Math.min(1, Math.max(0, scrolledInSticky / scrollExtraPx));

      // Revelar categorías progresivamente mientras se avanza en el scroll
      const baseVisible = window.innerWidth >= 1024 ? 5 : window.innerWidth >= 768 ? 4 : window.innerWidth >= 640 ? 3 : 2;
      const revealedNow = Math.min(
        categories.length,
        Math.max(baseVisible, Math.ceil(baseVisible + progress * (categories.length - baseVisible)))
      );
      setScrollRevealedCount(revealedNow);

      if (!manualOverrideRef.current) {
        track.scrollLeft = progress * maxScroll;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, scrollExtraPx, categories.length]);

  const goToPage = (pageIndex: number) => {
    const track = trackRef.current;
    if (!track || pageCount <= 1) return;
    manualOverrideRef.current = true;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = (pageIndex / (pageCount - 1)) * maxScroll;
    track.scrollTo({ left: targetLeft, behavior: "smooth" });
    setTimeout(() => {
      manualOverrideRef.current = false;
    }, 1200);
  };

  if (categories.length === 0) return null;

  const stickyHeightStyle =
    !reducedMotion && scrollExtraPx > 0 && stickyInnerRef.current
      ? { minHeight: `${stickyInnerRef.current.offsetHeight + scrollExtraPx}px` }
      : undefined;

  return (
    <section ref={sectionRef} style={stickyHeightStyle}>
      <div
        ref={stickyInnerRef}
        className={!reducedMotion && scrollExtraPx > 0 ? "sticky top-24 space-y-4" : "space-y-4"}
      >
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-headline text-headline-md text-primary">
          Categorías destacadas
        </h2>
      </div>

      <div
        ref={trackRef}
        onScroll={syncPagination}
        className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none pb-2 px-1"
      >
        {categories.map((cat, idx) => {
          const isChanging = activeSlot === idx;
          const isItemVisible = revealed && idx < scrollRevealedCount;
          return (
            <Link
              key={cat.id}
              href={`/catalogo?categoria=${cat.slug}`}
              style={
                reducedMotion
                  ? undefined
                  : { transitionDelay: `${Math.min(idx, 3) * 80}ms` }
              }
              className={`group snap-start shrink-0 flex-[0_0_calc((100%-16px)/2)] sm:flex-[0_0_calc((100%-32px)/3)] md:flex-[0_0_calc((100%-72px)/4)] lg:flex-[0_0_calc((100%-96px)/5)] flex flex-col gap-2 rounded-lg p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all duration-500 ease-out hover:-translate-y-1 ${
                isItemVisible
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-4 scale-95"
              }`}
            >
              <div
                className={`relative w-full aspect-square rounded-lg p-1 border-2 overflow-hidden bg-surface-container-lowest transition-colors duration-500 ${
                  isChanging
                    ? "border-accent"
                    : "border-outline-variant group-hover:border-accent"
                }`}
              >
                <CategoryCoverRotator
                  images={cat.productImages || []}
                  fallback={cat.coverImage || "/hero-mace.jpg"}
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
          className="flex items-center justify-center gap-2 pt-2"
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
                className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-8 bg-primary"
                      : "w-2 bg-on-surface-variant/35 hover:bg-on-surface-variant/60"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
      </div>
    </section>
  );
}
