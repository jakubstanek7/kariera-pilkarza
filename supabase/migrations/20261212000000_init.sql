-- Kariera Piłkarza: schemat Supabase (wklej w SQL Editor i uruchom)
create table if not exists public.docs (
  coll  text not null,               -- 'players' | 'worlds' | 'wplayers'
  id    text not null,
  world text,                        -- kod świata (dla wplayers)
  data  jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);
create index if not exists docs_world_idx on public.docs (coll, world);

alter table public.docs enable row level security;
-- Gra bez logowania: każdy z kluczem anon może czytać i zapisywać.
drop policy if exists docs_read on public.docs;
drop policy if exists docs_ins on public.docs;
drop policy if exists docs_upd on public.docs;
create policy docs_read on public.docs for select to anon, authenticated using (true);
create policy docs_ins  on public.docs for insert to anon, authenticated with check (true);
create policy docs_upd  on public.docs for update to anon, authenticated using (true) with check (true);

-- Realtime dla zmian w tabeli
alter table public.docs replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
