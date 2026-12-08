import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description: "Términos y Condiciones de compra en MACE Accesorios.",
};

export default function TerminosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Términos y Condiciones — MACE Accesorios
      </h1>
      <p className="text-body-sm text-on-surface-variant">
        Última actualización: diciembre de 2026 · República Bolivariana de Venezuela.
      </p>

      <section className="space-y-3 text-body-md text-on-surface-variant">
        <h2 className="font-title text-title-md text-primary">
          1. Precios y tasa referencial
        </h2>
        <p>
          Los precios se expresan en dólares estadounidenses (USD) y muestran su
          equivalente referencial en bolívares (Bs.) según la tasa vigente
          configurada en la tienda al momento de confirmar el pedido.
        </p>

        <h2 className="font-title text-title-md text-primary">
          2. Pagos y verificación
        </h2>
        <p>
          Aceptamos Pago Móvil, Transferencia bancaria, Zelle, Binance USDT y
          efectivo en tienda física. Todo pedido queda sujeto a la verificación
          efectiva del pago y disponibilidad de inventario.
        </p>

        <h2 className="font-title text-title-md text-primary">
          3. Envíos y retiros
        </h2>
        <p>
          Los retiros en tienda (CC Paseo Las Delicias, Local 14) no tienen costo
          adicional. Los envíos nacionales por MRW, Zoom o Tealca se despachan bajo
          modalidad cobro a destino y viajan bajo responsabilidad de la empresa de
          encomiendas seleccionada.
        </p>

        <h2 className="font-title text-title-md text-primary">
          4. Cambios y garantía
        </h2>
        <p>
          Por razones de higiene, los zarcillos y EarCuffs no tienen cambio una vez
          retirados o abiertos, salvo defecto de fábrica reportado dentro de las 48
          horas siguientes a la recepción, conforme a la normativa de protección al
          consumidor vigente en Venezuela.
        </p>
      </section>
    </div>
  );
}
