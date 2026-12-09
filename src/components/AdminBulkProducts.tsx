"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

export function AdminBulkProducts() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    created: number;
    updated: number;
    errors: Array<{ row: number; sku: string; message: string }>;
  } | null>(null);

  const handleImport = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al importar la hoja.");
      } else {
        setResult(data);
        router.refresh();
      }
    } catch {
      setError("Error de conexión al importar el archivo.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <details className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
      <summary className="cursor-pointer font-title text-title-md text-primary flex items-center gap-2">
        <FileSpreadsheet className="w-4 h-4 inline" />
        Importar / Exportar productos por Excel o CSV
      </summary>

      <div className="mt-4 space-y-4">
        <p className="text-body-sm text-on-surface-variant">
          Descarga la hoja con todas las columnas y ejemplos de formato (`sku`,
          `name`, `category`, `description`, `material`, `careNotes`,
          `weightGrams`, `priceUsd`, `saleUsd`, `tags`, `variantName`, `color`,
          `size`, `stock`, `imageUrls`, `isNew`, `isFeatured`, `isPublished`),
          llénala y súbela para crear o actualizar todos los productos de una vez.
        </p>

        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/export?format=xlsx&mode=template"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-outline-variant bg-surface-container-low text-label-sm hover:bg-surface-container"
          >
            <Download className="w-4 h-4 text-primary" />
            Plantilla Excel (.xlsx)
          </a>
          <a
            href="/api/admin/products/export?format=csv&mode=template"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-outline-variant bg-surface-container-low text-label-sm hover:bg-surface-container"
          >
            <Download className="w-4 h-4 text-primary" />
            Plantilla CSV (.csv)
          </a>
          <a
            href="/api/admin/products/export?format=xlsx&mode=all"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-primary/50 text-primary text-label-sm hover:bg-primary/10"
          >
            <Download className="w-4 h-4" />
            Exportar catálogo actual (.xlsx)
          </a>
        </div>

        <div className="pt-2 border-t border-outline-variant flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => handleImport(e.target.files)}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {busy ? "Importando productos..." : "Subir hoja Excel / CSV e importar"}
          </button>
          <span className="text-body-sm text-on-surface-variant">
            Si el SKU ya existe, actualiza el producto; si es nuevo, lo crea.
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="p-3.5 rounded-md bg-success/10 border border-success/40 text-body-sm space-y-1.5">
            <p className="font-semibold text-success flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Importación completada: {result.created} creados · {result.updated}{" "}
              actualizados.
            </p>
            {result.errors.length > 0 && (
              <ul className="list-disc pl-5 text-error space-y-0.5">
                {result.errors.map((err, i) => (
                  <li key={i}>
                    Fila {err.row} ({err.sku}): {err.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
