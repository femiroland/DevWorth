-- Run in Supabase: SQL Editor. Only three data fields are stored.
create table if not exists subscribers(
  email text primary key,
  consent_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','active','unsubscribed')));
alter table subscribers enable row level security; -- no policies: only the server's service key can read or write
