import { getUser } from "@/lib/auth";
import { HeaderBar } from "@/components/header-bar";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/contacto", label: "Contacto" },
];

export async function SiteHeader() {
  const user = await getUser();
  return <HeaderBar links={LINKS} loggedIn={Boolean(user)} />;
}
