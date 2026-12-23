import "server-only";
import { Pool, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  // Conexion directa si existe (el pooler de Neon no admite fijar el schema al conectar).
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable de entorno DATABASE_URL");
  // Todas las tablas de CO Café viven en el schema "cafe".
  return new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 20_000, options: "-c search_path=cafe" });
}

export function pool(): Pool {
  return (globalForPg.pgPool ??= createPool());
}

/** Siempre con parametros ($1, $2...). Nunca concatenar input del usuario en el SQL. */
export async function query<T extends QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  const res = await pool().query<T>(text, params);
  return res.rows;
}

export async function queryOne<T extends QueryResultRow>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
