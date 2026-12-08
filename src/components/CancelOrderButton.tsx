"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { XCircle } from "lucide-react";
import { cancelOrderAction } from "@/actions/checkout";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = async () => {
    setLoading(true);
    setError("");
    const res = await cancelOrderAction(orderId);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setConfirming(false);
    router.refresh();
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        {error && <span className="text-body-sm text-error">{error}</span>}
        <button
          type="button"
          disabled={loading}
          onClick={handleCancel}
          className="px-3 py-1 rounded-md bg-error text-on-error text-label-sm hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Cancelando..." : "Confirmar cancelación"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => setConfirming(false)}
          className="px-2.5 py-1 rounded-md border border-outline-variant text-label-sm text-on-surface"
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="inline-flex items-center gap-1 px-3 py-1 rounded-md border border-error text-error text-label-sm hover:bg-error/10 transition-colors"
    >
      <XCircle className="w-3.5 h-3.5" />
      Cancelar compra
    </button>
  );
}
