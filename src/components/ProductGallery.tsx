"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean)));
  const [selected, setSelected] = useState(0);
  const current = uniqueImages[selected] || uniqueImages[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-surface-container-lowest border border-outline-variant">
        <Image
          key={current}
          src={current}
          alt={`${productName} — foto ${selected + 1}`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover animate-mace-gallery"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {uniqueImages.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setSelected(idx)}
              aria-label={`Ver foto ${idx + 1} de ${productName}`}
              className={`relative w-16 h-20 rounded-md overflow-hidden border-2 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                idx === selected
                  ? "border-primary"
                  : "border-outline-variant opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={url}
                alt={`${productName} miniatura ${idx + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
