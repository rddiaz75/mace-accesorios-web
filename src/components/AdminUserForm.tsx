"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, CheckCircle2, AlertCircle } from "lucide-react";
import { createUserByAdminAction } from "@/actions/admin";

export function AdminUserForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CLIENTE" | "ADMIN">("CLIENTE");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const res = await createUserByAdminAction({
      firstName,
      lastName,
      email,
      phone,
      password,
      role,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    setSuccess(`Usuario ${email} creado con rol ${role}.`);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setRole("CLIENTE");
    router.refresh();
  };

  return (
    <details className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant">
      <summary className="cursor-pointer font-title text-title-md text-primary flex items-center gap-2">
        <UserPlus className="w-4 h-4 inline" />
        + Crear nuevo usuario
      </summary>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3 rounded-md bg-success/10 border border-success/40 text-success text-body-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Nombre"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Apellido (opcional)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="WhatsApp (opcional, ej. +58 412 5550101)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña (mín. 8 car., 1 mayús., 1 núm.)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "CLIENTE" | "ADMIN")}
            aria-label="Rol del usuario"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm font-medium"
          >
            <option value="CLIENTE">Rol: Cliente</option>
            <option value="ADMIN">Rol: Administrador</option>
          </select>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary disabled:opacity-50"
          >
            {saving ? "Creando usuario..." : "Crear usuario"}
          </button>
        </div>
      </form>
    </details>
  );
}
