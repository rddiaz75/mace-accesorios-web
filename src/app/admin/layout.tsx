import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  TicketPercent,
  Settings,
  Users,
  ArrowLeft,
} from "lucide-react";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 md:grid-cols-5 gap-6">
      <aside className="md:col-span-1 space-y-2">
        <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-2">
          <p className="text-label-sm text-terracota uppercase tracking-wider">
            Panel Admin
          </p>
          <nav className="space-y-1 text-label-md">
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <LayoutDashboard className="w-4 h-4 text-primary" />
              Dashboard
            </Link>
            <Link
              href="/admin/pedidos"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <ShoppingCart className="w-4 h-4 text-primary" />
              Pedidos
            </Link>
            <Link
              href="/admin/productos"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <Package className="w-4 h-4 text-primary" />
              Productos
            </Link>
            <Link
              href="/admin/categorias"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <Tags className="w-4 h-4 text-primary" />
              Categorías
            </Link>
            <Link
              href="/admin/cupones"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <TicketPercent className="w-4 h-4 text-primary" />
              Cupones
            </Link>
            <Link
              href="/admin/usuarios"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <Users className="w-4 h-4 text-primary" />
              Usuarios
            </Link>
            <Link
              href="/admin/configuracion"
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-surface-container-low text-on-surface"
            >
              <Settings className="w-4 h-4 text-primary" />
              Configuración
            </Link>
          </nav>
          <div className="pt-2 border-t border-outline-variant">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-body-sm text-on-surface-variant hover:text-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver a la tienda
            </Link>
          </div>
        </div>
      </aside>

      <div className="md:col-span-4 space-y-6">{children}</div>
    </div>
  );
}
