import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { SITE } from "@/lib/site";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: `Creá tu cuenta y probá ${SITE.product} ${SITE.trialDays} días gratis.`,
  robots: { index: false, follow: false },
};

export default async function RegistroPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  if (await getUser()) redirect("/panel");
  const { plan = "" } = await searchParams;
  return (
    <>
      <h1 className="text-3xl">Creá tu cuenta gratis</h1>
      <p className="mb-6 mt-2 text-ink-2">{SITE.trialDays} días con todas las funciones, sin tarjeta.</p>
      <SignupForm plan={plan} />
      <p className="mt-6 text-center text-sm">
        ¿Ya tenés cuenta? <Link href="/ingresar" className="font-semibold underline underline-offset-2">Ingresar</Link>
      </p>
    </>
  );
}
