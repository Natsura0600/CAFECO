"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneFrame, ScreenCobros, ScreenContrato, ScreenDatos, ScreenRecibo } from "@/components/app-screens";

const STEPS = [
  { title: "Cargás tus datos una vez", text: "Propietarios, inquilinos y propiedades. Con nombre y teléfono alcanza para empezar; el resto lo completás cuando quieras.", Screen: ScreenDatos },
  { title: "Armás el contrato", text: "Alquiler, día de vencimiento y cómo se ajusta: ICL, IPC o un porcentaje fijo cada 1, 2, 3, 4, 6 o 12 meses.", Screen: ScreenContrato },
  { title: "Cobrás y el sistema se ocupa", text: "Los cobros del mes aparecen solos. Registrás el pago, sale el recibo y te marca a quién avisarle.", Screen: ScreenCobros },
  { title: "Cada pago queda en un recibo", text: "Numerado, con el nombre de tu inmobiliaria, listo para imprimir o guardar en PDF.", Screen: ScreenRecibo },
];

export function StepsShowcase() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-20">
      <ol className="lg:pb-[4vh] lg:pt-[6vh]">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="flex flex-col justify-center py-8 lg:min-h-[64vh]"
          >
            <div className={`transition-opacity duration-500 ${active === i ? "opacity-100" : "lg:opacity-35"}`}>
              <span className="font-display text-sm font-semibold text-ink-2">0{i + 1}</span>
              <h3 className="mt-2 max-w-md text-3xl sm:text-4xl">{s.title}</h3>
              <p className="mt-4 max-w-md text-lg text-ink-2">{s.text}</p>
            </div>
            <div className="mt-8 h-[27rem] overflow-visible lg:hidden">
              <div className="origin-top scale-[0.78]">
                <PhoneFrame>
                  <s.Screen />
                </PhoneFrame>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="relative hidden lg:block">
        <div className="sticky top-28">
          <PhoneFrame>
            {STEPS.map((s, i) => (
              <div
                key={s.title}
                className={`screen absolute inset-0 ${active === i ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
              >
                <s.Screen />
              </div>
            ))}
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}
