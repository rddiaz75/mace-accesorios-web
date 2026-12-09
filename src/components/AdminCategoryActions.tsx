"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  ArrowDown,
  Pencil,
  Eye,
  EyeOff,
  Trash2,
  X,
  Camera,
  Upload,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  deleteCategoryAction,
  moveCategoryOrderAction,
  toggleCategoryPublishedAction,
  updateCategoryAction,
} from "@/actions/admin";

export interface EditableCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  isHighlight: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export function AdminCategoryActions({
  category,
  isFirst,
  isLast,
}: {
  category: EditableCategory;
  isFirst: boolean;
  isLast: boolean;
}) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [inlineError, setInlineError] = useState("");

  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description || "");
  const [coverImage, setCoverImage] = useState(category.coverImage || "");
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder));
  const [isHighlight, setIsHighlight] = useState(category.isHighlight);
  const [isPublished, setIsPublished] = useState(category.isPublished);

  const handleMove = async (dir: "up" | "down") => {
    setBusy(true);
    setInlineError("");
    await moveCategoryOrderAction(category.id, dir);
    setBusy(false);
    router.refresh();
  };

  const handleToggle = async () => {
    setBusy(true);
    setInlineError("");
    await toggleCategoryPublishedAction(category.id, category.isPublished);
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async () => {
    setBusy(true);
    setInlineError("");
    const res = await deleteCategoryAction(category.id);
    setBusy(false);
    setConfirmDelete(false);
    if (!res.ok) {
      setInlineError(res.error);
      return;
    }
    router.refresh();
  };

  const handleCoverUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    form.append("folder", "categorias");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo subir la imagen.");
      } else if (data.url) {
        setCoverImage(data.url);
      }
    } catch {
      setError("Error de red al subir la imagen.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await updateCategoryAction({
      categoryId: category.id,
      name,
      description,
      coverImage,
      isHighlight,
      isPublished,
      sortOrder: Number(sortOrder),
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
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5 justify-end">
        <button
          type="button"
          disabled={busy || isFirst}
          onClick={() => handleMove("up")}
          title="Subir posición"
          aria-label={`Subir ${category.name}`}
          className="p-1.5 rounded-md border border-outline-variant hover:bg-surface-container-low disabled:opacity-35"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={busy || isLast}
          onClick={() => handleMove("down")}
          title="Bajar posición"
          aria-label={`Bajar ${category.name}`}
          className="p-1.5 rounded-md border border-outline-variant hover:bg-surface-container-low disabled:opacity-35"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary/50 text-primary text-label-sm hover:bg-primary/10 disabled:opacity-50"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={handleToggle}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-label-sm disabled:opacity-50 ${
            category.isPublished
              ? "border-success/50 bg-success/10 text-success hover:bg-success/20"
              : "border-outline-variant bg-surface-container text-on-surface-variant"
          }`}
        >
          {category.isPublished ? (
            <>
              <Eye className="w-3.5 h-3.5" />
              Visible
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              Oculta
            </>
          )}
        </button>

        {confirmDelete ? (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="px-2.5 py-1 rounded-md bg-error text-on-error text-label-sm"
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
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-error/60 text-error text-label-sm hover:bg-error/10 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Eliminar
          </button>
        )}
      </div>

      {inlineError && (
        <p className="text-body-sm text-error text-right">{inlineError}</p>
      )}

      {editing && (
        <div
          role="dialog"
          aria-label={`Editar categoría ${category.name}`}
          className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-lg bg-surface-container-lowest border border-outline-variant shadow-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-primary">
                Editar categoría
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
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
                  <label className="block text-label-sm mb-1">Posición</label>
                  <input
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-sm mb-1">
                  Descripción de portada
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Texto breve que aparece al explorar esta categoría..."
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-label-sm">Imagen de portada</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handleCoverUpload(e.target.files)}
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    className="hidden"
                    onChange={(e) => handleCoverUpload(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => cameraRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary text-on-primary text-label-sm"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Cámara
                  </button>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-primary text-primary text-label-sm"
                  >
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Subir archivo
                  </button>
                </div>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-body-sm pt-1">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isHighlight}
                    onChange={(e) => setIsHighlight(e.target.checked)}
                  />
                  Destacar en inicio
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  Visible en tienda
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-md border border-outline-variant text-label-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy || uploading}
                  className="px-5 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
                >
                  {busy ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
