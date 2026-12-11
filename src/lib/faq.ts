import { SITE } from "@/lib/site";

export const FAQ = [
  {
    q: "¿De dónde salen los índices ICL e IPC?",
    a: "Cargamos en la plataforma los valores oficiales publicados por el BCRA (ICL) y el INDEC (IPC). Si falta algún dato, el sistema te avisa y siempre podés ingresar el porcentaje a mano.",
  },
  {
    q: "¿El cálculo del ajuste reemplaza lo que dice el contrato?",
    a: "No. Es una ayuda para ahorrar tiempo: te muestra el cálculo y vos lo confirmás o lo corregís. Siempre verificalo contra las cláusulas de tu contrato.",
  },
  {
    q: "¿Puedo cargar contratos que ya están en curso?",
    a: "Sí. Cargás la fecha del último ajuste y el alquiler actual. Los cobros se generan desde el mes en que cargás el contrato.",
  },
  {
    q: "¿El sistema cobra a mis inquilinos?",
    a: "Por ahora no: registrás los pagos que recibís (efectivo, transferencia, etc.) y se emite el recibo. El cobro online es algo que podemos sumar más adelante.",
  },
  {
    q: "¿Cómo pago mi plan?",
    a: `Por ahora coordinamos el pago por WhatsApp (${SITE.whatsappDisplay}). Una vez que recibimos el pago activamos tu plan lo antes posible.`,
  },
  {
    q: "¿Qué pasa cuando termina la prueba gratis?",
    a: "Pasás automáticamente al plan Gratis (1 contrato vigente). No perdés ningún dato: seguís viendo todo y, cuando actives un plan, volvés a cargar sin límite.",
  },
  {
    q: "¿Puedo cancelar cuando quiera?",
    a: "Sí. No hay permanencia mínima y podés eliminar tu cuenta y todos tus datos desde Ajustes en cualquier momento.",
  },
  {
    q: "¿Los precios incluyen IVA?",
    a: "[A completar según la situación fiscal de CO Soluciones.] Los precios se expresan en pesos argentinos por mes.",
  },
];
