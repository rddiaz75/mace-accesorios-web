"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { CheckCircle2, Lock, AlertCircle } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { createOrderAction } from "@/actions/checkout";
import { DEFAULT_EXCHANGE_RATE_BS, formatBs, formatUsd } from "@/lib/currency";

export default function CheckoutPage() {
  const { items, subtotalUsd, clearCart } = useCart();
  const { data: session } = useSession();

  const [deliveryMethod, setDeliveryMethod] = useState<
    "RETIRO_TIENDA" | "DELIVERY_LOCAL" | "ENVIO_NACIONAL"
  >("RETIRO_TIENDA");
  const [paymentMethod, setPaymentMethod] = useState<
    "PAGO_MOVIL" | "TRANSFERENCIA" | "ZELLE" | "BINANCE_USDT" | "EFECTIVO"
  >("PAGO_MOVIL");
  const [agencyOffice, setAgencyOffice] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderDone, setOrderDone] = useState<{
    orderNumber: string;
    totalUsd: number;
    exchangeRate: number;
  } | null>(null);

  const shippingUsd = deliveryMethod === "DELIVERY_LOCAL" ? 3 : 0;
  const estimatedTotal = subtotalUsd + shippingUsd;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await createOrderAction({
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      deliveryMethod,
      paymentMethod,
      agencyOffice: agencyOffice || undefined,
      couponCode: couponCode || undefined,
      guestEmail: guestEmail || undefined,
      guestPhone: guestPhone || undefined,
      paymentReference: paymentReference || undefined,
      acceptTerms: acceptTerms as true,
    });

    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    clearCart();
    setOrderDone({
      orderNumber: res.orderNumber,
      totalUsd: res.totalUsd,
      exchangeRate: res.exchangeRate,
    });
  };

  if (orderDone) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
        <h1 className="font-headline text-headline-lg text-primary">
          ¡Pedido recibido!
        </h1>
        <p className="text-body-lg text-on-surface-variant">
          Tu número de orden es{" "}
          <strong className="text-primary">{orderDone.orderNumber}</strong>.
        </p>
        <div className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant tabular-nums">
          <p className="text-title-md text-primary">
            Total: {formatUsd(orderDone.totalUsd)}
          </p>
          <p className="text-body-sm text-on-surface-variant">
            {formatBs(orderDone.totalUsd, orderDone.exchangeRate)}
          </p>
        </div>
        <Link
          href="/catalogo"
          className="inline-block px-6 py-3 rounded-md bg-primary text-on-primary text-label-lg"
        >
          Seguir explorando
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-title-lg text-primary">Tu bolsa está vacía</p>
        <Link
          href="/catalogo"
          className="inline-block px-6 py-3 rounded-md bg-primary text-on-primary text-label-md"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary">
          Finalizar compra
        </h1>
        <span className="inline-flex items-center gap-1.5 text-body-sm text-success">
          <Lock className="w-4 h-4" />
          Conexión cifrada
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-error/10 border border-error text-error text-body-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        <div className="lg:col-span-2 space-y-6">
          {!session?.user && (
            <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
              <h2 className="font-title text-title-md text-primary">
                Datos de contacto (compra rápida)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-label-md mb-1">Correo electrónico</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
                  />
                </div>
                <div>
                  <label className="block text-label-md mb-1">WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+58 412 1234567"
                    className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
            <h2 className="font-title text-title-md text-primary">
              1. Método de entrega
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: "RETIRO_TIENDA", label: "Retiro en tienda (Gratis)" },
                { id: "DELIVERY_LOCAL", label: "Delivery local ($3,00)" },
                { id: "ENVIO_NACIONAL", label: "Envío nacional (COBRO A DESTINO)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setDeliveryMethod(
                      opt.id as "RETIRO_TIENDA" | "DELIVERY_LOCAL" | "ENVIO_NACIONAL"
                    )
                  }
                  className={`p-3 rounded-md border text-left text-label-md transition-colors ${
                    deliveryMethod === opt.id
                      ? "bg-primary text-on-primary border-primary"
                      : "bg-surface-container-low border-outline-variant text-on-surface"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {deliveryMethod === "ENVIO_NACIONAL" && (
              <div>
                <label className="block text-label-md mb-1">
                  Agencia y oficina (MRW / Zoom / Tealca)
                </label>
                <input
                  type="text"
                  required
                  value={agencyOffice}
                  onChange={(e) => setAgencyOffice(e.target.value)}
                  placeholder="Ej. MRW Chacao, Caracas"
                  className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
                />
              </div>
            )}
          </div>

          <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
            <h2 className="font-title text-title-md text-primary">
              2. Método de pago
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: "PAGO_MOVIL", label: "Pago Móvil" },
                { id: "ZELLE", label: "Zelle" },
                { id: "BINANCE_USDT", label: "Binance USDT" },
                { id: "TRANSFERENCIA", label: "Transferencia" },
                { id: "EFECTIVO", label: "Efectivo" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    setPaymentMethod(
                      m.id as
                        | "PAGO_MOVIL"
                        | "TRANSFERENCIA"
                        | "ZELLE"
                        | "BINANCE_USDT"
                        | "EFECTIVO"
                    )
                  }
                  className={`p-2.5 rounded-md border text-label-md transition-colors ${
                    paymentMethod === m.id
                      ? "bg-primary text-on-primary border-primary"
                      : "bg-surface-container-low border-outline-variant text-on-surface"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-md bg-surface-container text-body-sm text-on-surface-variant">
              {paymentMethod === "PAGO_MOVIL" &&
                "Pago Móvil: Banesco (0134) · 0412-555-0192 · V-25.432.100"}
              {paymentMethod === "ZELLE" &&
                "Zelle: pagos@maceaccesorios.com (MACE Accesorios C.A.)"}
              {paymentMethod === "BINANCE_USDT" &&
                "Binance Pay ID: 284910394 (USDT TRC20/BEP20)"}
              {paymentMethod === "TRANSFERENCIA" &&
                "Banesco Cuenta Corriente 0134-0000-00-0000000000"}
              {paymentMethod === "EFECTIVO" &&
                "Pago en efectivo exacto al retirar en CC Paseo Las Delicias."}
            </div>

            <div>
              <label className="block text-label-md mb-1">
                Número de referencia (opcional si pagas al retirar)
              </label>
              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Ej. 00481923"
                className="w-full px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-md"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-4">
          <h2 className="font-title text-title-lg text-primary">Tu pedido</h2>
          <div className="space-y-2 text-body-sm">
            {items.map((item) => (
              <div key={item.variantId} className="flex justify-between gap-2">
                <span className="truncate">
                  {item.quantity}x {item.productName}
                </span>
                <span className="tabular-nums font-medium">
                  {formatUsd(item.priceUsd * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-label-sm mb-1">Cupón de descuento</label>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Ej. MACE10"
              className="w-full px-3 py-1.5 rounded-md border border-outline-variant bg-surface-container-low text-body-sm uppercase"
            />
          </div>

          <div className="border-t border-outline-variant pt-3 space-y-1.5 tabular-nums">
            <div className="flex justify-between text-body-sm">
              <span>Envío</span>
              <span>{formatUsd(shippingUsd)}</span>
            </div>
            <div className="flex justify-between text-title-md font-bold text-primary">
              <span>Total estimado</span>
              <span>{formatUsd(estimatedTotal)}</span>
            </div>
            <p className="text-body-sm text-on-surface-variant text-right">
              {formatBs(estimatedTotal, DEFAULT_EXCHANGE_RATE_BS)}
            </p>
          </div>

          {/* Aviso de consentimiento obligatorio en Checkout */}
          <label className="flex items-start gap-2.5 text-body-sm text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              required
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 rounded border-outline text-primary focus:ring-primary"
            />
            <span>
              Acepto los{" "}
              <Link href="/terminos" className="text-primary underline">
                Términos y Condiciones
              </Link>{" "}
              y autorizo el tratamiento de mis datos según la{" "}
              <Link href="/privacidad" className="text-primary underline">
                Política de Privacidad
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md bg-primary text-on-primary text-label-lg hover:bg-secondary disabled:opacity-50 transition-colors"
          >
            {loading ? "Procesando pedido..." : "Confirmar pedido"}
          </button>

          <Link
            href="/carrito"
            className="w-full block text-center py-2.5 rounded-md border border-error text-error text-label-md hover:bg-error/10 transition-colors"
          >
            Cancelar compra
          </Link>
        </div>
      </form>
    </div>
  );
}
