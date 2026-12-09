"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  toggleProductPublishedAction,
} from "@/actions/admin";

export function AdminProductActions({
  productId,
  isPublished,
}: {
  productId: string;
  isPublished: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleToggle = async () => {
    setBusy(true);
    await toggleProductPublishedAction(productId, isPublished);
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async () => {
    setBusy(true);
    await deleteProductAction(productId);
    setBusy(false);
    setConfirmDelete(false);
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-label-sm transition-colors disabled:opacity-50 ${
          isPublished
            ? "border-success/50 bg-success/10 text-success hover:bg-success/20"
            : "border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
        }`}
        title={isPublished ? "Ocultar de la tienda" : "Mostrar en la tienda"}
      >
        {isPublished ? (
          <>
            <Eye className="w-3.5 h-3.5" />
            En tienda
          </>
        ) : (
          <>
            <EyeOff className="w-3.5 h-3.5" />
            Oculto
          </>
        )}
      </button>

      {confirmDelete ? (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="px-2.5 py-1 rounded-md bg-error text-on-error text-label-sm hover:opacity-90 disabled:opacity-50"
          >
            Confirmar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmDelete(false)}
            className="px-2 py-1 rounded-md border border-outline-variant text-label-sm"
          >
            No
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-error/60 text-error text-label-sm hover:bg-error/10 transition-colors disabled:opacity-50"
          title="Eliminar producto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Eliminar
        </button>
      )}
    </div>
  );
}
