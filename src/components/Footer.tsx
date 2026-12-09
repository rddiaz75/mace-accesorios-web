import Link from "next/link";
import Image from "next/image";
import { MapPin, Instagram, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 bg-surface-container border-t border-outline-variant text-on-surface">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-accent/70 shrink-0 bg-primary">
              <Image
                src="/logo-mace.jpg"
                alt="Logo MACE Accesorios"
                width={44}
                height={44}
                className="w-full h-full object-cover scale-[1.16]"
              />
            </div>
            <h3 className="font-headline text-headline-md text-primary">
              MACE Accesorios
            </h3>
          </div>
          <p className="text-body-md text-on-surface-variant">
            Boutique venezolana de bisutería, joyería en acero inoxidable,
            relojes, carteras y amuletos de protección.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            <a
              href="https://instagram.com/mace_accesories"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Instagram className="w-4 h-4" />
              @mace_accesories
            </a>
            <a
              href="https://wa.me/584125550192"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-label-md text-[#1E522C] hover:underline rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-title text-title-md text-primary">Tienda Física</h4>
          <p className="text-body-md text-on-surface-variant flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-1 shrink-0 text-secondary" />
            <span>
              CC Paseo Las Delicias, Local 14.
              <br />
              Lun a Sáb · 10:00 AM - 6:00 PM
            </span>
          </p>
          <p className="text-body-sm text-on-surface-variant">
            Envíos nacionales por MRW, Zoom y Tealca. Delivery local y retiro en tienda.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-title text-title-md text-primary">
            Información y Legal
          </h4>
          <ul className="space-y-1.5 text-body-md text-on-surface-variant">
            <li>
              <Link
                href="/catalogo"
                className="hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Catálogo de piezas
              </Link>
            </li>
            <li>
              <Link
                href="/mi-cuenta"
                className="hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Mis pedidos y cuenta
              </Link>
            </li>
            <li>
              <Link
                href="/privacidad"
                className="hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Política de Privacidad
              </Link>
            </li>
            <li>
              <Link
                href="/terminos"
                className="hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Términos y Condiciones
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-outline-variant py-4 px-4 text-center text-body-sm text-on-surface-variant">
        © {new Date().getFullYear()} MACE Accesorios · Todos los derechos reservados.
      </div>
    </footer>
  );
}
