import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: "Política de Privacidad y protección de datos de MACE Accesorios.",
};

export default function PrivacidadPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Política de Privacidad — MACE Accesorios
      </h1>
      <p className="text-body-sm text-on-surface-variant">
        Última actualización: diciembre de 2026 · República Bolivariana de Venezuela.
      </p>

      <section className="space-y-3 text-body-md text-on-surface-variant">
        <h2 className="font-title text-title-md text-primary">
          1. Responsable del tratamiento
        </h2>
        <p>
          <strong>MACE Accesorios</strong> (CC Paseo Las Delicias, Local 14,
          Venezuela) es responsable del tratamiento de los datos personales
          recopilados a través de este sitio web.
        </p>

        <h2 className="font-title text-title-md text-primary">
          2. Datos personales que recopilamos
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Datos de identificación y contacto: nombre, apellido, correo electrónico y número de WhatsApp.</li>
          <li>Datos de entrega: dirección física, estado, ciudad y oficina de encomienda (MRW, Zoom, Tealca).</li>
          <li>Datos de pedidos y verificación de pago: método de pago, número de referencia y comprobante adjunto.</li>
          <li>Datos técnicos esenciales: cookies de sesión autenticada (httpOnly) y registros de seguridad para prevención de fraude.</li>
        </ul>

        <h2 className="font-title text-title-md text-primary">
          3. Finalidad y base legal
        </h2>
        <p>
          Tratamos tus datos con tu consentimiento expreso y para ejecutar la
          compraventa de productos, coordinar envíos, validar pagos y brindarte
          soporte por WhatsApp o correo electrónico, en consonancia con los
          principios constitucionales de privacidad y autodeterminación informativa
          en Venezuela (Art. 60 CRBV) y la Ley Especial contra los Delitos Informáticos.
        </p>

        <h2 className="font-title text-title-md text-primary">
          4. Seguridad y conservación
        </h2>
        <p>
          Las contraseñas se almacenan cifradas mediante algoritmos de hash seguros
          (bcrypt) y nunca en texto plano. Todas las comunicaciones viajan bajo
          cifrado TLS/HTTPS. Conservamos los datos de pedidos durante el tiempo
          necesario para garantías y obligaciones fiscales/contables.
        </p>

        <h2 className="font-title text-title-md text-primary">
          5. Tus derechos
        </h2>
        <p>
          Puedes solicitar el acceso, actualización, rectificación o eliminación de
          tus datos escribiendo a{" "}
          <span className="text-primary font-medium">
            privacidad@maceaccesorios.com
          </span>
          .
        </p>
      </section>
    </div>
  );
}
