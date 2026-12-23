"use client";

import { useActionState, useEffect, useRef } from "react";
import { addCategoryAction, addItemAction, updateItemAction } from "@/app/actions/panel";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { FormState } from "@/lib/form";

export function AddCategoryForm() {
  const [state, action] = useActionState<FormState, FormData>(addCategoryAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="new-cat" className="label">Nueva categoría</label>
          <input id="new-cat" name="name" required maxLength={60} placeholder="Ej: Cafés, Postres, Bebidas" className="field" />
        </div>
        <SubmitButton pendingText="Agregando…" className="btn btn-primary">Agregar categoría</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function AddItemForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(addItemAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="item-name" className="label">Nombre del producto</label>
          <input id="item-name" name="name" required maxLength={80} className="field" />
        </div>
        <div>
          <label htmlFor="item-cat" className="label">Categoría</label>
          <select id="item-cat" name="categoryId" required className="field" defaultValue="">
            <option value="" disabled>Elegí una categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="item-desc" className="label">Descripción <span className="font-normal text-ink-2">(opcional)</span></label>
          <input id="item-desc" name="description" maxLength={300} className="field" />
        </div>
        <div>
          <label htmlFor="item-price" className="label">Precio (en pesos)</label>
          <input id="item-price" name="price" required inputMode="decimal" placeholder="Ej: 4500" className="field" aria-describedby="item-price-hint" />
          <p id="item-price-hint" className="hint">Podés usar coma para los centavos.</p>
        </div>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Agregando…">Agregar producto</SubmitButton>
      </div>
    </form>
  );
}

export function EditItemForm({
  item,
}: {
  item: { id: string; name: string; description: string; price: string };
}) {
  const [state, action] = useActionState<FormState, FormData>(updateItemAction, {});
  return (
    <form action={action} className="mt-3 grid gap-3 rounded-xl bg-cream-2 p-4">
      <input type="hidden" name="id" value={item.id} />
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <div>
          <label htmlFor={`n-${item.id}`} className="label">Nombre</label>
          <input id={`n-${item.id}`} name="name" required maxLength={80} defaultValue={item.name} className="field" />
        </div>
        <div>
          <label htmlFor={`p-${item.id}`} className="label">Precio</label>
          <input id={`p-${item.id}`} name="price" required inputMode="decimal" defaultValue={item.price} className="field" />
        </div>
      </div>
      <div>
        <label htmlFor={`d-${item.id}`} className="label">Descripción</label>
        <input id={`d-${item.id}`} name="description" maxLength={300} defaultValue={item.description} className="field" />
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pendingText="Guardando…" className="btn btn-primary btn-sm">Guardar cambios</SubmitButton>
      </div>
    </form>
  );
}
