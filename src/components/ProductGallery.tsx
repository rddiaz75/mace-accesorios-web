"use client";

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
    <div className="space-y-3">
      <div className="aspect-[4/5] rounded-lg overflow-hidden bg-surface-container-lowest border border-outline-variant">
        <img
          key={current}
          src={current}
          alt={`${productName} — foto ${selected + 1}`}
          className="w-full h-full object-cover animate-mace-gallery"
        />
      </div>

      {uniqueImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto scrollbar-none pb-1">
          {uniqueImages.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setSelected(idx)}
              aria-label={`Ver foto ${idx + 1} de ${productName}`}
              className={`w-16 h-20 rounded-md overflow-hidden border-2 shrink-0 transition-colors ${
                idx === selected
                  ? "border-primary"
                  : "border-outline-variant opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={url}
                alt={`${productName} miniatura ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
