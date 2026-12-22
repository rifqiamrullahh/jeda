create table if not exists jeda_users(id uuid primary key default gen_random_uuid(), email text unique not null, password_hash text not null, state jsonb, version int not null default 0);
create table if not exists jeda_sessions(token_hash text primary key, uid uuid not null references jeda_users on delete cascade, expires timestamptz not null default now()+interval '30 days');
create table if not exists jeda_limits(key text primary key, attempts int not null, until_at timestamptz not null);
alter table jeda_users enable row level security;
alter table jeda_sessions enable row level security;
alter table jeda_limits enable row level security;
