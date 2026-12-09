"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, Trash2, Star, Plus, Loader2, AlertCircle } from "lucide-react";
import { createProductAction } from "@/actions/admin";

export function AdminProductForm({
  categories,
}: {
  categories: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [priceUsd, setPriceUsd] = useState("");
  const [variantName, setVariantName] = useState("Dorado · Única");
  const [stock, setStock] = useState("10");
  const [description, setDescription] = useState("");
  const [isNew, setIsNew] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [manualUrl, setManualUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);

    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "productos");

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: form,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "No se pudo subir la foto.");
          break;
        }
        if (data.url) uploaded.push(data.url);
      } catch {
        setError("Error de red al subir la foto.");
        break;
      }
    }

    if (uploaded.length > 0) {
      setImageUrls((prev) => [...prev, ...uploaded].slice(0, 10));
    }
    setUploading(false);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
      setImageUrls((prev) => [...prev, trimmed].slice(0, 10));
      setManualUrl("");
      setError("");
    } catch {
      setError("La URL ingresada no es válida.");
    }
  };

  const setPrimary = (idx: number) => {
    setImageUrls((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      return [target, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const removeImage = (idx: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (imageUrls.length === 0) {
      setError("Toma o sube al menos una foto del producto.");
      return;
    }

    setSaving(true);
    const res = await createProductAction({
      name,
      sku,
      categoryId,
      priceUsd: Number(priceUsd),
      variantName,
      stock: Number(stock),
      description,
      imageUrls,
      isNew,
      isFeatured,
    });
    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setName("");
    setSku("");
    setPriceUsd("");
    setDescription("");
    setImageUrls([]);
    router.refresh();
  };

  return (
    <details className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
      <summary className="cursor-pointer font-title text-title-md text-primary">
        + Agregar nuevo producto
      </summary>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del producto (ej. Pulsera Oro)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="SKU único (ej. MACE-PUL-015)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm uppercase"
          />
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            min="0.5"
            required
            value={priceUsd}
            onChange={(e) => setPriceUsd(e.target.value)}
            placeholder="Precio USD (ej. 16.00)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            required
            value={variantName}
            onChange={(e) => setVariantName(e.target.value)}
            placeholder="Variante (ej. Dorado · 40cm)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="number"
            min="0"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Stock inicial"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción del producto..."
            className="sm:col-span-2 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
        </div>

        {/* Fotos del producto: Cámara, Archivo o URL */}
        <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-label-md text-on-surface">
              Fotos del producto ({imageUrls.length}/10)
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                multiple
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-on-primary text-label-sm hover:bg-secondary disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                Tomar foto con cámara
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-primary text-primary text-label-sm hover:bg-primary/10 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                Subir desde archivo
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              placeholder="O pega una URL de Imgix / imagen..."
              className="flex-1 px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-body-sm"
            />
            <button
              type="button"
              onClick={handleAddManualUrl}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-lowest text-label-sm hover:bg-surface-container"
            >
              <Plus className="w-4 h-4" />
              Agregar URL
            </button>
          </div>

          {imageUrls.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
              {imageUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative aspect-[4/5] rounded-md overflow-hidden border border-outline-variant bg-surface-container-lowest group"
                >
                  <img
                    src={url}
                    alt={`Foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-primary text-on-primary text-[10px] font-semibold">
                      Principal
                    </span>
                  )}
                  <div className="absolute bottom-1 right-1 flex gap-1">
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setPrimary(idx)}
                        title="Hacer principal"
                        className="p-1 rounded bg-surface-container-lowest/90 text-primary hover:bg-surface-container-lowest"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      title="Quitar foto"
                      className="p-1 rounded bg-error text-on-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-body-sm">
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
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-5 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar producto"}
          </button>
        </div>
      </form>
    </details>
  );
}
