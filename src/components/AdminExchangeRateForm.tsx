"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { updateExchangeRateSettingsAction } from "@/actions/admin";

export function AdminExchangeRateForm({
  initialRate,
  initialIsAuto,
  fechaHora,
}: {
  initialRate: number;
  initialIsAuto: boolean;
  fechaHora?: string;
}) {
  const router = useRouter();
  const [isAuto, setIsAuto] = useState(initialIsAuto);
  const [rate, setRate] = useState(initialRate.toFixed(2));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleToggleAuto = async (nextAuto: boolean) => {
    setIsAuto(nextAuto);
    setError("");
    setMessage("");

    if (nextAuto) {
      setLoading(true);
      const res = await updateExchangeRateSettingsAction({ mode: "auto" });
      setLoading(false);
      if (!res.ok) {
        setError(res.error);
        setIsAuto(false);
        return;
      }
      setRate(res.rate.toFixed(2));
      setMessage(
        `Sincronizado automáticamente desde BCV: Bs. ${res.rate.toFixed(2)}`
      );
      router.refresh();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const res = await updateExchangeRateSettingsAction(
      isAuto ? { mode: "auto" } : { mode: "manual", rate: Number(rate) }
    );

    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setRate(res.rate.toFixed(2));
    setMessage(
      res.isAuto
        ? `Tasa BCV actualizada: Bs. ${res.rate.toFixed(2)}`
        : `Tasa manual guardada: Bs. ${res.rate.toFixed(2)}`
    );
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4 max-w-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-primary">
            Tasa de cambio referencial (Bs / USD)
          </h2>
          <p className="text-body-sm text-on-surface-variant mt-0.5">
            {isAuto
              ? "Modo automático activo (bcv-tasas-api.vercel.app · truncado a 2 decimales)."
              : "Modo manual activo."}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer shrink-0 select-none">
          <input
            type="checkbox"
            checked={isAuto}
            disabled={loading}
            onChange={(e) => handleToggleAuto(e.target.checked)}
            className="rounded border-outline text-primary focus:ring-primary w-4 h-4"
          />
          <span className="text-label-md text-on-surface">Automático (BCV)</span>
        </label>
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          name="rate"
          step="0.01"
          min="0.01"
          value={rate}
          disabled={isAuto || loading}
          onChange={(e) => setRate(e.target.value)}
          className="flex-1 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low tabular-nums disabled:opacity-65"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
        >
          {isAuto && <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />}
          {loading
            ? "Actualizando..."
            : isAuto
            ? "Sincronizar BCV"
            : "Actualizar"}
        </button>
      </div>

      {fechaHora && isAuto && (
        <p className="text-body-sm text-on-surface-variant">
          Última fecha BCV: {new Date(fechaHora).toLocaleDateString("es-VE")}
        </p>
      )}

      {message && (
        <p className="text-body-sm text-success flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </p>
      )}

      {error && (
        <p className="text-body-sm text-error flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}
