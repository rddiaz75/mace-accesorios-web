"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, Loader2 } from "lucide-react";
import { addProductImagesAction } from "@/actions/admin";

export function AdminAddPhotosButton({
  productId,
  photoCount,
}: {
  productId: string;
  photoCount: number;
}) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError("");
    const urls: string[] = [];

    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "productos");
      try {
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Error al subir");
          break;
        }
        if (data.url) urls.push(data.url);
      } catch {
        setError("Error de red");
        break;
      }
    }

    if (urls.length > 0) {
      const save = await addProductImagesAction({ productId, imageUrls: urls });
      if (!save.ok) setError(save.error);
      else router.refresh();
    }

    setBusy(false);
    if (cameraRef.current) cameraRef.current.value = "";
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleUpload(e.target.files)}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple
        className="hidden"
        onChange={(e) => handleUpload(e.target.files)}
      />
      <span className="text-body-sm text-on-surface-variant">
        {photoCount} {photoCount === 1 ? "foto" : "fotos"}
      </span>
      <button
        type="button"
        disabled={busy}
        onClick={() => cameraRef.current?.click()}
        title="Tomar foto con cámara"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-outline-variant text-label-sm hover:bg-surface-container-low disabled:opacity-50"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
        Cámara
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
        title="Subir más fotos desde archivo"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-outline-variant text-label-sm hover:bg-surface-container-low disabled:opacity-50"
      >
        <Upload className="w-3.5 h-3.5" />
        + Fotos
      </button>
      {error && <span className="text-body-sm text-error">{error}</span>}
    </div>
  );
}
