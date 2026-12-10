"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function CategoryCoverRotator({
  images,
  fallback,
  alt,
  triggerCount,
}: {
  images: string[];
  fallback: string;
  alt: string;
  triggerCount?: number;
}) {
  const pool = Array.from(new Set(images.filter(Boolean)));
  const candidates = pool.length > 0 ? pool : [fallback];
  const [index, setIndex] = useState(0);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const prevTriggerRef = useRef(triggerCount ?? 0);

  const advanceImage = () => {
    if (candidates.length <= 1) return;
    setIndex((prev) => {
      const currentUrl = candidates[prev % candidates.length] || fallback;
      setPrevSrc(currentUrl);
      return (prev + 1) % candidates.length;
    });
  };

  useEffect(() => {
    if (triggerCount === undefined) return;
    if (triggerCount === prevTriggerRef.current) return;
    prevTriggerRef.current = triggerCount;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    advanceImage();
  }, [triggerCount, candidates.length]);

  useEffect(() => {
    if (triggerCount !== undefined) return;
    if (candidates.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      advanceImage();
    }, 15_000);

    return () => clearInterval(interval);
  }, [triggerCount, candidates.length]);

  const current = candidates[index % candidates.length] || fallback;

  return (
    <div className="relative w-full h-full overflow-hidden rounded-[14px]">
      {prevSrc && prevSrc !== current && (
        <Image
          src={prevSrc}
          alt=""
          aria-hidden="true"
          fill
          sizes="(max-width: 768px) 180px, 220px"
          className="object-cover"
        />
      )}
      <Image
        key={current}
        src={current}
        alt={alt}
        fill
        sizes="(max-width: 768px) 180px, 220px"
        className="object-cover group-hover:scale-105 transition-transform duration-500 animate-mace-category-swap"
      />
    </div>
  );
}
