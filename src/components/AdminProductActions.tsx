"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Trash2,
  Pencil,
  X,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  deleteProductAction,
  toggleProductPublishedAction,
  updateProductAction,
} from "@/actions/admin";
import { SAVED_PHOTO_PROMPTS } from "@/lib/photo-prompts";

export interface EditableProduct {
  id: string;
  name: string;
  sku: string;
  description: string;
  material: string | null;
  priceUsd: number;
  saleUsd: number | null;
  categoryId: string;
  imageUrl: string;
  isNew: boolean;
  isFeatured: boolean;
  isPublished: boolean;
}

export function AdminProductActions({
  product,
  categories,
}: {
  product: EditableProduct;
  categories: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(product.name);
  const [sku, setSku] = useState(product.sku);
  const [categoryId, setCategoryId] = useState(product.categoryId);
  const [priceUsd, setPriceUsd] = useState(String(product.priceUsd));
  const [saleUsd, setSaleUsd] = useState(
    product.saleUsd !== null ? String(product.saleUsd) : ""
  );
  const [material, setMaterial] = useState(product.material || "");
  const [description, setDescription] = useState(product.description);
  const [sourceImageUrl, setSourceImageUrl] = useState(product.imageUrl);
  const [selectedPromptId, setSelectedPromptId] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiSuccess, setAiSuccess] = useState("");
  const [isNew, setIsNew] = useState(product.isNew);
  const [isFeatured, setIsFeatured] = useState(product.isFeatured);

  const handleSelectSavedPrompt = (promptId: string) => {
    setSelectedPromptId(promptId);
    const found = SAVED_PHOTO_PROMPTS.find((p) => p.id === promptId);
    if (found) {
      const productDesc = description.trim()
        ? `${name} (${description.trim()})`
        : name;
      setAiPrompt(found.template.replace("[PRODUCT]", productDesc));
    }
  };

  const handleGenerateAiPhoto = async () => {
    if (!aiPrompt.trim()) {
      setError("Selecciona o escribe un prompt para editar la foto con Gemini.");
      return;
    }
    setError("");
    setAiSuccess("");
    setAiBusy(true);
    try {
      const res = await fetch("/api/admin/products/ai-edit-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          sourceImageUrl,
          prompt: aiPrompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo editar la imagen con Gemini.");
      } else if (data.url) {
        setSourceImageUrl(data.url);
        setAiSuccess("Nueva foto generada y guardada como principal.");
        router.refresh();
      }
    } catch {
      setError("Error de red al conectar con Gemini.");
    } finally {
      setAiBusy(false);
    }
  };

  const handleToggle = async () => {
    setBusy(true);
    await toggleProductPublishedAction(product.id, product.isPublished);
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async () => {
    setBusy(true);
    await deleteProductAction(product.id);
    setBusy(false);
    setConfirmDelete(false);
    router.refresh();
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await updateProductAction({
      productId: product.id,
      name,
      sku,
      categoryId,
      priceUsd: Number(priceUsd),
      saleUsd: saleUsd.trim() ? Number(saleUsd) : null,
      material: material.trim() || null,
      description,
      isNew,
      isFeatured,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setEditing(false);
    router.refresh();
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary/50 text-primary text-label-sm hover:bg-primary/10 transition-colors disabled:opacity-50"
          title="Editar producto"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={handleToggle}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-label-sm transition-colors disabled:opacity-50 ${
            product.isPublished
              ? "border-success/50 bg-success/10 text-success hover:bg-success/20"
              : "border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
          }`}
          title={product.isPublished ? "Ocultar de la tienda" : "Mostrar en la tienda"}
        >
          {product.isPublished ? (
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

      {editing && (
        <div
          role="dialog"
          aria-label={`Editar ${product.name}`}
          className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-primary">
                Editar producto
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="p-1.5 rounded-md hover:bg-surface-container-low"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-label-sm mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                  />
                </div>
                <div>
                  <label className="block text-label-sm mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-label-sm mb-1">Categoría</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-label-sm mb-1">Material</label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="Ej. Acero inoxidable 316L"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                  />
                </div>
                <div>
                  <label className="block text-label-sm mb-1">Precio USD</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.5"
                    required
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-label-sm mb-1">
                    Precio oferta USD (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.5"
                    value={saleUsd}
                    onChange={(e) => setSaleUsd(e.target.value)}
                    placeholder="Sin oferta"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-sm mb-1">Descripción</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                />
              </div>

              {/* Enlace de origen de la imagen + Editor Gemini (NanoBanana) */}
              <div className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-label-sm text-on-surface">
                      Enlace de origen de la foto
                    </label>
                    <a
                      href={sourceImageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      Abrir imagen <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="url"
                    value={sourceImageUrl}
                    onChange={(e) => setSourceImageUrl(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-body-sm"
                  />
                </div>

                <div className="pt-2 border-t border-outline-variant space-y-2">
                  <p className="text-label-sm text-primary flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-accent" />
                    Editar foto con Gemini (NanoBanana)
                  </p>
                  <select
                    value={selectedPromptId}
                    onChange={(e) => handleSelectSavedPrompt(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-body-sm"
                  >
                    <option value="">Elegir un prompt guardado...</option>
                    {SAVED_PHOTO_PROMPTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Selecciona un prompt guardado o escribe uno personalizado..."
                    className="w-full px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-body-sm"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={aiBusy || busy}
                      onClick={handleGenerateAiPhoto}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-secondary text-on-secondary text-label-sm hover:bg-primary disabled:opacity-50"
                    >
                      {aiBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {aiBusy ? "Generando foto..." : "Generar foto con Gemini"}
                    </button>
                    {aiSuccess && (
                      <span className="text-[11px] text-success flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        {aiSuccess}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-body-sm pt-1">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isNew}
                    onChange={(e) => setIsNew(e.target.checked)}
                  />
                  Etiqueta Nuevo
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Destacar en inicio
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-md border border-outline-variant text-label-md hover:bg-surface-container-low"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
                >
                  {busy ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
