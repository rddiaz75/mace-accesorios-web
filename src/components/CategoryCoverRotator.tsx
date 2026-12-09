"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function CategoryCoverRotator({
  images,
  fallback,
  alt,
}: {
  images: string[];
  fallback: string;
  alt: string;
}) {
  const pool = Array.from(new Set(images.filter(Boolean)));
  const candidates = pool.length > 0 ? pool : [fallback];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (candidates.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      setIndex((prev) => {
        if (candidates.length <= 1) return 0;
        let next = Math.floor(Math.random() * candidates.length);
        if (next === prev) next = (prev + 1) % candidates.length;
        return next;
      });
    }, 15_000);

    return () => clearInterval(interval);
  }, [candidates.length]);

  const current = candidates[index % candidates.length] || fallback;

  return (
    <Image
      key={current}
      src={current}
      alt={alt}
      fill
      sizes="96px"
      className="object-cover rounded-full group-hover:scale-105 transition-transform animate-mace-gallery"
    />
  );
}
