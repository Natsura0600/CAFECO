import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

export interface LegalDoc {
  slug: string;
  title: string;
  description: string;
  updated: string;
  body: ReactNode;
}

const TODO = "[a completar]";
const contact = (
  <p>
    Podés escribirnos a <a href={`mailto:${SITE.email}`}>{SITE.email}</a> o por WhatsApp al {SITE.whatsappDisplay}.
  </p>
);

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "aviso-legal",
    title: "Aviso legal",
    description: "Datos del titular del sitio y condiciones generales de uso.",
    updated: "2026-12-11",
    body: (
      <>
        <h2>Titular del sitio</h2>
        <ul>
          <li>Nombre comercial: {SITE.brand}</li>
          <li>Razón social y CUIT: {TODO}</li>
          <li>Domicilio: {TODO}</li>
          <li>Email: {SITE.email}</li>
          <li>Teléfono / WhatsApp: {SITE.whatsappDisplay}</li>
        </ul>
        <h2>Objeto</h2>
        <p>
          Este sitio ofrece {SITE.product}, un servicio digital para que cafeterías y restaurantes publiquen su carta en internet con un
          link y un código QR.
        </p>
        <h2>Propiedad intelectual</h2>
        <p>
          El diseño, los textos, las marcas y el software del sitio pertenecen a {SITE.brand} o se usan con licencia. Cada local es
          responsable del contenido que carga en su carta (nombres, descripciones, precios e imágenes) y declara tener derecho a usarlo.
        </p>
        <h2>Responsabilidad</h2>
        <p>
          Hacemos lo posible por mantener el servicio disponible y la información correcta, pero no garantizamos que funcione sin
          interrupciones. Los precios y datos de cada carta son responsabilidad del local que la publica.
        </p>
        <h2>Ley aplicable</h2>
        <p>Estas condiciones se rigen por las leyes de la República Argentina. {TODO} (jurisdicción competente).</p>
      </>
    ),
  },
  {
    slug: "privacidad",
    title: "Política de privacidad",
    description: "Qué datos personales recolectamos, para qué los usamos y cómo ejercer tus derechos.",
    updated: "2026-12-11",
    body: (
      <>
        <h2>Responsable del tratamiento</h2>
        <p>
          {SITE.brand} ({TODO} razón social y CUIT). Contacto para temas de privacidad: {SITE.email}.
        </p>
        <h2>Qué datos recolectamos</h2>
        <ul>
          <li>
            <strong>Al crear una cuenta:</strong> nombre, email, contraseña (guardada de forma encriptada, nunca en texto plano) y nombre del
            local.
          </li>
          <li>
            <strong>Al usar el panel:</strong> los datos de tu carta (categorías, productos, precios), el WhatsApp y la descripción de tu cafetería. <strong>Pedidos:</strong> cuando un cliente pide desde la carta, guardamos el detalle del pedido, la mesa y el nombre o apodo que el cliente escriba (opcional). Esos datos pertenecen a la cafetería, se muestran solo en su panel y se borran automáticamente a los 30 días.
          </li>
          <li>
            <strong>Al escribirnos:</strong> nombre, email, teléfono (opcional) y el contenido de tu mensaje.
          </li>
          <li>
            <strong>Datos técnicos:</strong> para prevenir abusos guardamos una versión encriptada (hash) de tu dirección IP durante un
            tiempo breve. No guardamos la IP en texto claro.
          </li>
          <li>
            <strong>Analítica (solo si la aceptás):</strong> páginas visitadas y clics en botones, de forma agregada y sin identificarte.
          </li>
        </ul>
        <h2>Para qué los usamos</h2>
        <ul>
          <li>Brindarte el servicio y administrar tu cuenta y tu plan.</li>
          <li>Responder tus consultas.</li>
          <li>Proteger el sitio contra spam y accesos indebidos.</li>
          <li>Entender cómo se usa el sitio para mejorarlo (solo con tu consentimiento).</li>
        </ul>
        <h2>Con quién los compartimos</h2>
        <p>
          Usamos proveedores que procesan datos en nuestro nombre: hosting del sitio (Vercel), base de datos ({TODO} proveedor) y analítica
          (Vercel Web Analytics, solo si aceptás). No vendemos tus datos. Algunos proveedores pueden almacenar datos fuera de Argentina.
        </p>
        <h2>Cuánto tiempo los conservamos</h2>
        <p>
          Mientras tu cuenta esté activa. Si la eliminás desde tu panel, borramos tu cuenta, tu carta y tus sesiones. Los mensajes de
          contacto se conservan {TODO} meses.
        </p>
        <h2>Tus derechos</h2>
        <p>
          Podés acceder, rectificar y suprimir tus datos personales, según la Ley 25.326 de Protección de los Datos Personales. Podés
          eliminar tu cuenta desde <Link href="/panel/ajustes">Ajustes</Link> o escribiéndonos. La Agencia de Acceso a la Información
          Pública, en su carácter de Órgano de Control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos que se
          interpongan con relación al incumplimiento de las normas sobre protección de datos personales.
        </p>
        <h2>Contacto</h2>
        {contact}
      </>
    ),
  },
  {
    slug: "cookies",
    title: "Política de cookies",
    description: "Qué cookies y tecnologías similares usamos y cómo cambiar tu elección.",
    updated: "2026-12-11",
    body: (
      <>
        <h2>Qué usamos</h2>
        <ul>
          <li>
            <strong>Cookie de sesión (necesaria):</strong> te mantiene identificado cuando iniciás sesión en tu panel. Dura hasta 14 días o
            hasta que cierres sesión. No requiere consentimiento porque el servicio no funciona sin ella.
          </li>
          <li>
            <strong>Preferencia de cookies (necesaria):</strong> guardamos en tu navegador (almacenamiento local) si aceptaste o rechazaste
            la analítica, para no volver a preguntarte.
          </li>
          <li>
            <strong>Analítica (opcional):</strong> si aceptás, usamos Vercel Web Analytics para medir visitas y clics en botones clave.
            No se carga nada de analítica hasta que aceptes.
          </li>
        </ul>
        <h2>Cómo cambiar tu elección</h2>
        <p>
          Usá el botón «Configurar cookies» al pie de cualquier página para volver a elegir. También podés borrar los datos del sitio desde
          la configuración de tu navegador.
        </p>
        <h2>Contacto</h2>
        {contact}
      </>
    ),
  },
  {
    slug: "terminos",
    title: "Términos y condiciones",
    description: "Condiciones del servicio CO Café: planes, pagos, prueba gratis y cancelación.",
    updated: "2026-12-11",
    body: (
      <>
        <h2>El servicio</h2>
        <p>
          {SITE.product} permite a una cafetería crear y publicar su carta digital con link y código QR y, en los planes que lo incluyen,
          recibir pedidos desde la mesa en su panel. Es un servicio de {SITE.brand}. Al crear una cuenta aceptás estos términos.
        </p>
        <p>
          Los pedidos se arman en la carta y llegan al panel de la cafetería. {SITE.product} no procesa pagos: la atención, la preparación y el cobro son responsabilidad de la cafetería. Los pedidos se conservan 30 días.
        </p>
        <h2>Prueba gratis y planes</h2>
        <p>
          Todas las cuentas nuevas tienen {SITE.trialDays} días de prueba sin costo. Al terminar, si no hay un plan activo, la carta
          pública se pausa (no se borra). Los precios de los planes se publican en <Link href="/servicios">Servicios</Link>, en pesos
          argentinos y por mes. {TODO} (tratamiento del IVA).
        </p>
        <h2>Pagos y activación</h2>
        <p>
          El pago se coordina por WhatsApp. Una vez acreditado, activamos el plan elegido. {TODO} (medios de pago, facturación y fechas de
          renovación).
        </p>
        <h2>Cancelación y devoluciones</h2>
        <p>
          Podés cancelar cuando quieras; no hay permanencia mínima. {TODO} (política de devoluciones y de botón de arrepentimiento,
          conforme a la Ley 24.240 de Defensa del Consumidor, si corresponde).
        </p>
        <h2>Uso permitido</h2>
        <p>
          No podés usar el servicio para publicar contenido ilegal, engañoso o que infrinja derechos de terceros. Podemos suspender cuentas
          que incumplan estas reglas.
        </p>
        <h2>Contenido del local</h2>
        <p>
          Sos responsable de la información de tu carta, incluidos los precios. Nos otorgás permiso para mostrarla públicamente mientras
          dure tu cuenta.
        </p>
        <h2>Cambios</h2>
        <p>Podemos actualizar estos términos. Si los cambios son importantes te avisaremos por email.</p>
        <h2>Contacto</h2>
        {contact}
      </>
    ),
  },
];

export const getLegalDoc = (slug: string) => LEGAL_DOCS.find((d) => d.slug === slug);
