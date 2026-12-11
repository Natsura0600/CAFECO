import "server-only";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";

// Las fechas (DATE) llegan como texto "YYYY-MM-DD", sin conversion de zona horaria.
types.setTypeParser(1082, (v) => v);
// NUMERIC llega como numero.
types.setTypeParser(1700, (v) => parseFloat(v));

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable de entorno DATABASE_URL");
  return new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 20_000 });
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

/** Ejecuta varias consultas en una transaccion. Si algo falla, no se guarda nada. */
export async function transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}
