"use client";

import { useEffect, useRef, useState } from "react";

export function ScrollRevealItem({
  index,
  columns = 4,
  children,
}: {
  index: number;
  columns?: 4 | 5;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const COLUMN_DELAYS =
    columns === 5 ? [20, 130, 240, 350, 460] : [20, 150, 300, 450];
  const delayMs = COLUMN_DELAYS[index % columns] ?? 20;

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`h-full transition-[opacity,transform] duration-500 ease-out ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 will-change-[opacity,transform]"
      }`}
    >
      {children}
    </div>
  );
}
