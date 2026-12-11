import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL_DOCS, getLegalDoc } from "@/lib/legal";

type Props = { params: Promise<{ doc: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ doc: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getLegalDoc((await params).doc);
  if (!doc) return {};
  return { title: doc.title, description: doc.description, alternates: { canonical: `/legal/${doc.slug}` } };
}

export default async function LegalPage({ params }: Props) {
  const doc = getLegalDoc((await params).doc);
  if (!doc) notFound();
  return (
    <article className="container-x max-w-3xl py-12 md:py-16">
      <p className="draft-banner">
        <strong>Borrador a revisar:</strong> este texto es un modelo inicial y debe ser revisado por un profesional legal antes de
        publicarse. Los campos entre corchetes están pendientes de completar.
      </p>
      <h1 className="mt-8 text-4xl">{doc.title}</h1>
      <p className="mt-2 text-sm text-ink-2">Última actualización: {doc.updated}</p>
      <div className="prose-legal mt-6">{doc.body}</div>
    </article>
  );
}
