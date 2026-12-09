import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminUserForm } from "@/components/AdminUserForm";
import { AdminUserActions } from "@/components/AdminUserActions";

export const dynamic = "force-dynamic";

export default async function AdminUsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; rol?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const q = (params.q || "").trim();
  const rol = params.rol || "ALL";

  const users = await prisma.user.findMany({
    where: {
      ...(rol === "ADMIN" || rol === "CLIENTE" ? { role: rol } : {}),
      ...(q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-headline text-headline-lg text-primary">
          Usuarios y permisos
        </h1>
        <span className="text-body-sm text-on-surface-variant">
          {users.length} {users.length === 1 ? "usuario" : "usuarios"}
        </span>
      </div>

      <AdminUserForm />

      <form
        method="GET"
        className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-3 items-center"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o correo..."
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        />
        <select
          name="rol"
          defaultValue={rol}
          className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        >
          <option value="ALL">Todos los roles</option>
          <option value="ADMIN">Administradores</option>
          <option value="CLIENTE">Clientes</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
          >
            Filtrar
          </button>
          {(q || rol !== "ALL") && (
            <Link
              href="/admin/usuarios"
              className="px-3 py-2 rounded-md border border-outline-variant text-label-md hover:bg-surface-container-low"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {users.map((u) => {
          const isSelf = session?.user?.id === u.id;
          return (
            <div
              key={u.id}
              className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-on-surface">
                    {[u.firstName, u.lastName].filter(Boolean).join(" ")}
                  </p>
                  {isSelf && (
                    <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                      Tú
                    </span>
                  )}
                </div>
                <p className="text-body-sm text-on-surface-variant truncate">
                  {u.email}
                  {u.phone ? ` · ${u.phone}` : ""}
                </p>
                <p className="text-body-sm text-outline">
                  Pedidos: {u._count.orders} · Registro:{" "}
                  {u.createdAt.toLocaleDateString("es-VE")}
                </p>
              </div>

              <AdminUserActions
                userId={u.id}
                role={u.role}
                isSelf={isSelf}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
