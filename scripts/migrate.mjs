import { readFileSync } from "node:fs";
import pg from "pg";

// Usa la conexion directa (sin pooler) si existe: el pooler no admite fijar el schema al conectar.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("Falta DATABASE_URL");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url });
await client.connect();
// Todo CO Café vive en su propio schema "cafe": no toca otras tablas de la misma base.
await client.query("create schema if not exists cafe");
await client.query("set search_path to cafe");
await client.query(readFileSync(new URL("../src/db/schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("Base de datos migrada (schema cafe).");
