// Uso: npm run admin:make -- tu@email.com
import pg from "pg";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.env.DATABASE_URL) {
  console.error("Uso: npm run admin:make -- email@ejemplo.com (y DATABASE_URL definida)");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const res = await client.query("update users set role = 'admin' where email = $1 returning email", [email]);
await client.end();
console.log(res.rowCount ? `${email} ahora es admin.` : "No existe un usuario con ese email. Registralo primero en /registro.");
