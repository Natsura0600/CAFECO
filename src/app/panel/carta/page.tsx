import type { Metadata } from "next";
import { deleteCategoryAction, deleteItemAction, renameCategoryAction, toggleItemAction } from "@/app/actions/panel";
import { ConfirmButton } from "@/components/confirm-button";
import { requireUser } from "@/lib/auth";
import { formatArs } from "@/lib/site";
import { countItems, getMenu, getVenueByUser, limitsFor } from "@/lib/venues";
import { AddCategoryForm, AddItemForm, EditItemForm } from "./forms";

export const metadata: Metadata = { title: "Mi carta" };

const priceInput = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ","));

export default async function CartaEditorPage() {
  const user = await requireUser();
  const venue = await getVenueByUser(user.id);
  if (!venue) return null;
  const [menu, itemCount] = await Promise.all([getMenu(venue.id), countItems(venue.id)]);
  const { maxItems } = limitsFor(venue);

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl sm:text-4xl">Mi carta</h1>
        <p className="mt-2 text-ink-2">
          Platos cargados: <strong className="text-ink">{itemCount}</strong>
          {maxItems !== null && <> de {maxItems} que incluye tu plan</>}.
        </p>
      </div>

      <section aria-labelledby="h-cat" className="card">
        <h2 id="h-cat" className="sr-only">Agregar categoría</h2>
        <AddCategoryForm />
      </section>

      {menu.length > 0 && (
        <section aria-labelledby="h-item" className="card">
          <h2 id="h-item" className="mb-4 text-xl">Agregar un producto</h2>
          <AddItemForm categories={menu.map((c) => ({ id: c.id, name: c.name }))} />
        </section>
      )}

      {menu.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-2">
          Todavía no tenés categorías. Empezá creando la primera, por ejemplo «Cafés» o «Platos principales».
        </p>
      ) : (
        menu.map((cat) => (
          <section key={cat.id} aria-labelledby={`c-${cat.id}`} className="card">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <form action={renameCategoryAction} className="flex flex-1 flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={cat.id} />
                <div className="min-w-48 flex-1">
                  <label htmlFor={`c-${cat.id}`} className="label">Categoría</label>
                  <input id={`c-${cat.id}`} name="name" defaultValue={cat.name} required maxLength={60} className="field font-semibold" />
                </div>
                <button type="submit" className="btn btn-ghost btn-sm">Renombrar</button>
              </form>
              <form action={deleteCategoryAction}>
                <input type="hidden" name="id" value={cat.id} />
                <ConfirmButton
                  message={`¿Eliminar la categoría «${cat.name}» y todos sus productos? No se puede deshacer.`}
                  ariaLabel={`Eliminar la categoría ${cat.name}`}
                >
                  Eliminar categoría
                </ConfirmButton>
              </form>
            </div>

            {cat.items.length === 0 ? (
              <p className="mt-5 text-sm text-ink-2">Esta categoría no tiene productos todavía.</p>
            ) : (
              <ul className="mt-5 divide-y divide-line">
                {cat.items.map((it) => (
                  <li key={it.id} className="py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 break-words">
                        <div className={it.available ? "" : "opacity-60"}>
                          <p className="font-semibold">{it.name}</p>
                          {it.description && <p className="text-sm text-ink-2">{it.description}</p>}
                          <p className="mt-1 tabular-nums">{formatArs(it.price_cents)}</p>
                        </div>
                        {!it.available && <p className="mt-1 text-xs font-bold uppercase text-danger">Agotado</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <form action={toggleItemAction}>
                          <input type="hidden" name="id" value={it.id} />
                          <button type="submit" className="btn btn-ghost btn-sm" aria-label={`${it.available ? "Marcar como agotado" : "Marcar como disponible"}: ${it.name}`}>
                            {it.available ? "Marcar agotado" : "Marcar disponible"}
                          </button>
                        </form>
                        <form action={deleteItemAction}>
                          <input type="hidden" name="id" value={it.id} />
                          <ConfirmButton message={`¿Eliminar «${it.name}»?`} ariaLabel={`Eliminar ${it.name}`}>Eliminar</ConfirmButton>
                        </form>
                      </div>
                    </div>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm font-semibold underline underline-offset-2">Editar producto</summary>
                      <EditItemForm item={{ id: it.id, name: it.name, description: it.description, price: priceInput(it.price_cents) }} />
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))
      )}
    </div>
  );
}
