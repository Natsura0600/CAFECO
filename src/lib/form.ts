export interface FormState {
  error?: string;
  ok?: boolean;
  message?: string;
}

export const text = (fd: FormData, key: string): string => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NIL = "00000000-0000-0000-0000-000000000000";

/** Lee un id del formulario; si no es un UUID valido devuelve un UUID nulo (no coincide con nada). */
export const uuid = (fd: FormData, key: string): string => {
  const v = text(fd, key);
  return UUID.test(v) ? v : NIL;
};
