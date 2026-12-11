import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { queryOne } from "@/lib/db";

/** Devuelve true si la accion esta permitida. La clave se guarda hasheada (no guardamos IPs en claro). */
export async function allow(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const hashed = createHash("sha256").update(key).digest("hex");
  const row = await queryOne<{ count: number }>(
    `insert into rate_limits (key, count, window_start) values ($1, 1, now())
     on conflict (key) do update set
       count = case when rate_limits.window_start < now() - make_interval(secs => $2) then 1 else rate_limits.count + 1 end,
       window_start = case when rate_limits.window_start < now() - make_interval(secs => $2) then now() else rate_limits.window_start end
     returning count`,
    [hashed, windowSeconds],
  );
  return (row?.count ?? 1) <= limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
