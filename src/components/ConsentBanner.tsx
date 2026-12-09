"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const CONSENT_KEY = "mace_cookie_consent_v1";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      // ignorar
    }
  }, []);

  const handleAccept = (level: "essential" | "all") => {
    try {
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ level, acceptedAt: new Date().toISOString() })
      );
    } catch {
      // ignorar
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Aviso de cookies y privacidad"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-xl p-4 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-body-sm text-on-surface-variant">
          <p className="font-semibold text-on-surface mb-1">
            Tu privacidad en MACE Accesorios
          </p>
          Usamos cookies esenciales de sesión y almacenamiento local para mantener
          tu bolsa de compras y proteger tu cuenta. Consulta nuestra{" "}
          <Link
            href="/privacidad"
            className="text-primary underline font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            Política de Privacidad
          </Link>
          .
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleAccept("essential")}
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-md border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => handleAccept("all")}
          className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
