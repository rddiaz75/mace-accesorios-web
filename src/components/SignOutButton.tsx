"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low"
    >
      <LogOut className="w-4 h-4" />
      Cerrar sesión
    </button>
  );
}
