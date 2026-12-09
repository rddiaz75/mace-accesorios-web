"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, User, Trash2 } from "lucide-react";
import {
  deleteUserByAdminAction,
  updateUserRoleAction,
} from "@/actions/admin";

export function AdminUserActions({
  userId,
  role,
  isSelf,
}: {
  userId: string;
  role: "CLIENTE" | "ADMIN";
  isSelf: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const handleRoleChange = async (nextRole: "CLIENTE" | "ADMIN") => {
    setBusy(true);
    setError("");
    const res = await updateUserRoleAction({ userId, role: nextRole });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.refresh();
  };

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    const res = await deleteUserByAdminAction(userId);
    setBusy(false);
    setConfirmDelete(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2 justify-end">
        <button
          type="button"
          disabled={busy || isSelf}
          onClick={() =>
            handleRoleChange(role === "ADMIN" ? "CLIENTE" : "ADMIN")
          }
          title={
            isSelf
              ? "No puedes cambiar tu propio rol"
              : role === "ADMIN"
              ? "Cambiar a Cliente"
              : "Promover a Administrador"
          }
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-label-sm transition-colors disabled:opacity-45 ${
            role === "ADMIN"
              ? "border-primary bg-primary-container text-on-primary-container hover:bg-surface-container-high"
              : "border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container"
          }`}
        >
          {role === "ADMIN" ? (
            <>
              <Shield className="w-3.5 h-3.5" />
              Administrador
            </>
          ) : (
            <>
              <User className="w-3.5 h-3.5" />
              Cliente
            </>
          )}
        </button>

        {!isSelf &&
          (confirmDelete ? (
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
              title="Eliminar usuario"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          ))}
      </div>
      {error && <p className="text-body-sm text-error text-right">{error}</p>}
    </div>
  );
}
