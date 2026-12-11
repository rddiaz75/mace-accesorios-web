"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function HeroParallax({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const container = containerRef.current;
      const media = mediaRef.current;
      if (!container || !media) return;

      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      // Progreso relativo en [-1, 1] según su posición vertical en pantalla
      const centerOffset = rect.top + rect.height / 2 - viewportH / 2;
      const progress = Math.max(-1, Math.min(1, centerOffset / viewportH));
      const translateY = Math.round(progress * -28 * 10) / 10;

      media.style.transform = `translate3d(0, ${translateY}px, 0) scale(1.12)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="order-1 md:order-2 relative w-full h-[240px] sm:h-[300px] md:h-full md:min-h-[380px] bg-surface-container-low overflow-hidden animate-mace-hero-delayed"
    >
      <div
        ref={mediaRef}
        className="absolute inset-0 transition-transform duration-75 ease-out will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.12)" }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
