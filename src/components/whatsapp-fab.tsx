import { SITE, whatsappLink } from "@/lib/site";
import { TrackedAnchor } from "@/components/tracked-link";

export function WhatsappFab() {
  return (
    <TrackedAnchor
      href={whatsappLink(`Hola ${SITE.brand}! Quiero info sobre CO Café para mi cafetería.`)}
      target="_blank"
      rel="noopener noreferrer"
      event="click_whatsapp"
      eventProps={{ lugar: "flotante" }}
      aria-label="Escribinos por WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-cream px-5 font-semibold shadow-lg hover:bg-cream-2 sm:bottom-6 sm:right-6"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </TrackedAnchor>
  );
}
