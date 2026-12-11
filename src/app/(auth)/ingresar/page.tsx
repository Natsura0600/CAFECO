import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { SITE, whatsappLink } from "@/lib/site";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false, follow: false } };

export default async function IngresarPage() {
  if (await getUser()) redirect("/panel");
  return (
    <>
      <h1 className="mb-6 text-3xl">Ingresá a tu panel</h1>
      <LoginForm />
      <p className="mt-6 text-center text-sm">
        ¿No tenés cuenta? <Link href="/registro" className="font-semibold underline underline-offset-2">Creá tu cuenta gratis</Link>
      </p>
      <p className="mt-3 text-center text-sm text-ink-2">
        ¿Olvidaste tu contraseña?{" "}
        <a
          href={whatsappLink(`Hola ${SITE.brand}! Olvidé mi contraseña de Gestión de Alquileres. Mi email es: `)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ink underline underline-offset-2"
        >
          Pedinos un acceso nuevo por WhatsApp
        </a>
        .
      </p>
    </>
  );
}
