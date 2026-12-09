"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle } from "lucide-react";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Correo o contraseña incorrectos.");
      return;
    }

    router.push("/mi-cuenta");
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="p-6 md:p-8 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-6">
        <div className="text-center space-y-1">
          <h1 className="font-headline text-headline-lg text-primary">
            ¡Hola, bella!
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Inicia sesión para ver tus pedidos y favoritos.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-label-md mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
            />
          </div>

          <div>
            <label className="block text-label-md mb-1">Contraseña</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Verificando..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-outline-variant" />
          <span className="px-3 text-body-sm text-on-surface-variant">o</span>
          <div className="flex-grow border-t border-outline-variant" />
        </div>

        <GoogleSignInButton label="Continuar con Google" />

        <p className="text-center text-body-sm text-on-surface-variant">
          ¿Aún no tienes cuenta?{" "}
          <Link href="/registro" className="text-primary font-semibold underline">
            Crear mi cuenta
          </Link>
        </p>
      </div>
    </div>
  );
}
