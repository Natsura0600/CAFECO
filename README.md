# CO Café, una rama de CO Soluciones

Micro SaaS para cafeterías: carta digital con link y QR, QR por mesa y pedidos desde la mesa que llegan por WhatsApp.
Sitio de marketing (Inicio, Servicios, Contacto, carta de ejemplo, legales) + web app con cuentas, panel del cliente (`/panel`) y panel de administración (`/admin`).

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Postgres (`pg`) · bcrypt · Zod · Vercel.

> Marca, planes y precios son provisorios: se cambian en `src/lib/site.ts`. Los textos legales (`src/lib/legal.tsx`) son borradores a revisar.

## Correr en local

Requisitos: Node 22+ y un Postgres.

```bash
npm install
cp .env.example .env.local      # completá DATABASE_URL
npm run db:migrate              # crea las tablas (idempotente)
npm run dev                     # http://localhost:3000
```

## Primer admin

Registrate desde `/registro` y después:

```bash
npm run admin:make -- tu@email.com
```

## Cómo funcionan los pedidos

- Cada cafetería tiene su carta en `/c/<slug>`. Cada mesa usa `/c/<slug>?mesa=N` (los QR se generan en `/panel/mesas`).
- El cliente arma el pedido y toca "Enviar pedido": se guarda en la base y aparece en `/panel/pedidos` (se actualiza solo cada 5 segundos, con aviso sonoro opcional).
- Estados: nuevo → en preparación → listo → entregado (o cancelado). Los pedidos se borran solos a los 30 días.
- Los precios se toman siempre de la base en el servidor, nunca del navegador. Hay límite de pedidos por IP y honeypot.
- No se procesan pagos. Disponible en los planes Pro y Equipo (y durante la prueba); la cafetería puede apagarlo en Ajustes.

## Dominio

Pensado para `https://cafe.cosoluciones.app`. En Vercel: Settings → Domains → agregar `cafe.cosoluciones.app` y crear en el DNS de `cosoluciones.app` el registro CNAME `cafe` que indica Vercel. Poné `NEXT_PUBLIC_SITE_URL=https://cafe.cosoluciones.app` (es también el valor por defecto).

## Cobro de planes

Registro + WhatsApp: la cafetería se registra (14 días de prueba con todo incluido), pide el plan por WhatsApp y vos lo activás en `/admin`.

## Seguridad

Sesiones en base (token hasheado), cookie `__Host-session` HttpOnly/Secure/SameSite, bcrypt costo 12, validación con Zod en servidor, SQL parametrizado, RLS activado, rate limiting, honeypot, CSP con nonce y headers de seguridad, permisos verificados en servidor por cafetería.
