-- Esquema de la base de datos. Es idempotente: se puede correr varias veces.
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'owner' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists venues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text not null default '',
  whatsapp text not null default '',
  accent text not null default '#141210',
  orders_enabled boolean not null default true,
  plan text not null default 'prueba' check (plan in ('prueba', 'esencial', 'pro', 'equipo')),
  plan_status text not null default 'prueba' check (plan_status in ('prueba', 'activo', 'vencido')),
  trial_ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table venues add column if not exists orders_enabled boolean not null default true;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  name text not null,
  position int not null default 0
);
create index if not exists categories_venue_idx on categories(venue_id, position);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  available boolean not null default true,
  position int not null default 0
);
create index if not exists items_venue_idx on items(venue_id);
create index if not exists items_category_idx on items(category_id, position);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references venues(id) on delete cascade,
  number int not null,
  table_label text not null default '',
  customer_name text not null default '',
  notes text not null default '',
  total_cents integer not null check (total_cents >= 0),
  status text not null default 'nuevo' check (status in ('nuevo', 'preparando', 'listo', 'entregado', 'cancelado')),
  created_at timestamptz not null default now(),
  unique (venue_id, number)
);
create index if not exists orders_venue_idx on orders(venue_id, created_at desc);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  name text not null,
  price_cents integer not null,
  qty integer not null check (qty between 1 and 20)
);
create index if not exists order_items_order_idx on order_items(order_id);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key text primary key,
  count int not null,
  window_start timestamptz not null
);

-- Defensa en profundidad: RLS activado en todas las tablas, sin politicas para roles
-- publicos/anonimos. La app accede solo desde el servidor con el rol dueno de la base.
alter table users enable row level security;
alter table sessions enable row level security;
alter table venues enable row level security;
alter table categories enable row level security;
alter table items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table contact_messages enable row level security;
alter table rate_limits enable row level security;
