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

-- Una cuenta = una inmobiliaria / administrador.
create table if not exists agencies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  name text not null,
  receipt_note text not null default '',
  plan text not null default 'prueba' check (plan in ('prueba', 'gratis', 'basico', 'pro', 'estudio')),
  plan_status text not null default 'prueba' check (plan_status in ('prueba', 'activo', 'vencido')),
  trial_ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Propietarios e inquilinos.
create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  kind text not null check (kind in ('propietario', 'inquilino')),
  name text not null,
  email text not null default '',
  phone text not null default '',
  share_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  created_at timestamptz not null default now()
);
create index if not exists contacts_agency_idx on contacts(agency_id, kind);

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  address text not null,
  owner_id uuid references contacts(id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists properties_agency_idx on properties(agency_id);

create table if not exists contracts (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  property_id uuid not null references properties(id) on delete restrict,
  tenant_id uuid not null references contacts(id) on delete restrict,
  start_date date not null,
  end_date date not null,
  due_day int not null check (due_day between 1 and 28),
  current_rent_cents integer not null check (current_rent_cents > 0),
  adjustment_type text not null default 'ninguno' check (adjustment_type in ('icl', 'ipc', 'fijo', 'ninguno')),
  adjustment_every_months int not null default 12 check (adjustment_every_months in (1, 2, 3, 4, 6, 12)),
  fixed_percent numeric(6, 2),
  last_adjusted_on date not null,
  first_charge_period date not null,
  status text not null default 'vigente' check (status in ('vigente', 'finalizado')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);
create index if not exists contracts_agency_idx on contracts(agency_id, status);

create table if not exists rent_adjustments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references contracts(id) on delete cascade,
  effective_from date not null,
  previous_cents integer not null,
  new_cents integer not null,
  pct numeric(10, 4) not null,
  basis text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists adjustments_contract_idx on rent_adjustments(contract_id, effective_from);

-- Un cobro mensual por contrato.
create table if not exists charges (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  contract_id uuid not null references contracts(id) on delete cascade,
  period date not null,
  due_date date not null,
  amount_cents integer not null check (amount_cents > 0),
  unique (contract_id, period)
);
create index if not exists charges_agency_period_idx on charges(agency_id, period);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references agencies(id) on delete cascade,
  charge_id uuid not null references charges(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  paid_on date not null,
  method text not null default 'Efectivo',
  note text not null default '',
  receipt_number int not null,
  created_at timestamptz not null default now(),
  unique (agency_id, receipt_number)
);
create index if not exists payments_charge_idx on payments(charge_id);

-- Indices de ajuste, compartidos por todas las cuentas y cargados por el admin.
-- icl: valor del indice en esa fecha. ipc: variacion mensual en % (on_date = primer dia del mes).
create table if not exists index_values (
  kind text not null check (kind in ('icl', 'ipc')),
  on_date date not null,
  value numeric(20, 8) not null,
  primary key (kind, on_date)
);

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

-- Defensa en profundidad: RLS activado, sin politicas para roles publicos/anonimos.
-- La app accede solo desde el servidor con el rol dueno de la base.
alter table users enable row level security;
alter table sessions enable row level security;
alter table agencies enable row level security;
alter table contacts enable row level security;
alter table properties enable row level security;
alter table contracts enable row level security;
alter table rent_adjustments enable row level security;
alter table charges enable row level security;
alter table payments enable row level security;
alter table index_values enable row level security;
alter table contact_messages enable row level security;
alter table rate_limits enable row level security;
