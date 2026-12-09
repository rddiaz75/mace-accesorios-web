"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AlertCircle } from "lucide-react";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

export default function RegistroPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        phone,
        password,
        acceptTerms,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setLoading(false);
      setError(data.error || "No se pudo crear la cuenta.");
      return;
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    router.push("/mi-cuenta");
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="p-6 md:p-8 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-5">
        <div className="text-center space-y-1">
          <h1 className="font-headline text-headline-lg text-primary">
            Crear mi cuenta
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Guarda tus direcciones y sigue tus envíos fácilmente.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-label-md mb-1">Nombre</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
              />
            </div>
            <div>
              <label className="block text-label-md mb-1">Apellido</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-label-md mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
            />
          </div>

          <div>
            <label className="block text-label-md mb-1">WhatsApp (opcional)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+58 412 1234567"
              className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
            />
          </div>

          <div>
            <label className="block text-label-md mb-1">Contraseña</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
            />
            <p className="text-body-sm text-on-surface-variant mt-1">
              Mínimo 8 caracteres, una mayúscula y un número.
            </p>
          </div>

          {/* Consentimiento expreso */}
          <label className="flex items-start gap-2.5 text-body-sm text-on-surface-variant cursor-pointer pt-1">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 rounded border-outline text-primary focus:ring-primary"
            />
            <span>
              He leído y acepto la{" "}
              <Link href="/privacidad" className="text-primary underline">
                Política de Privacidad
              </Link>{" "}
              y los{" "}
              <Link href="/terminos" className="text-primary underline">
                Términos y Condiciones
              </Link>{" "}
              de MACE Accesorios.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-50 transition-colors"
          >
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-outline-variant" />
          <span className="px-3 text-body-sm text-on-surface-variant">o</span>
          <div className="flex-grow border-t border-outline-variant" />
        </div>

        <div className="space-y-2">
          <GoogleSignInButton label="Registrarme con Google" />
          <p className="text-center text-[11px] text-on-surface-variant">
            Al continuar con Google aceptas nuestra{" "}
            <Link href="/privacidad" className="text-primary underline">
              Política de Privacidad
            </Link>{" "}
            y{" "}
            <Link href="/terminos" className="text-primary underline">
              Términos
            </Link>
            .
          </p>
        </div>

        <p className="text-center text-body-sm text-on-surface-variant">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-primary font-semibold underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
