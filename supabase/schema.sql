-- Tabla para respaldo por código de datos (sync_id).
-- Cualquiera con el sync_id puede leer/escribir: trátalo como contraseña.

create table if not exists oversikt_sync (
  sync_id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table oversikt_sync enable row level security;

create policy "anon_read_write_oversikt"
on oversikt_sync
for all
to anon
using (true)
with check (true);