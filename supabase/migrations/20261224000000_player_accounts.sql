-- Save games are private. Public multiplayer documents keep their existing policies.
create table public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  progress jsonb not null check (
    jsonb_typeof(progress) = 'object' and octet_length(progress::text) <= 4194304
  )
);
alter table public.player_saves enable row level security;
revoke all on public.player_saves from public, anon, authenticated;
grant select, insert, update on public.player_saves to authenticated;
create policy own_saves on public.player_saves for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Only the signup function can consume registration attempts. No passwords or raw addresses.
create table public.signup_limits (
  bucket text primary key,
  attempts integer not null,
  expires timestamptz not null
);
alter table public.signup_limits enable row level security;
revoke all on public.signup_limits from public, anon, authenticated;
grant select, insert, update, delete on public.signup_limits to service_role;
create function public.take_signup_attempt(bucket_id text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare used integer;
begin
  delete from public.signup_limits where expires <= now();
  insert into public.signup_limits as lim (bucket, attempts, expires)
  values (bucket_id, 1, now() + interval '1 hour')
  on conflict (bucket) do update set attempts = lim.attempts + 1
  returning attempts into used;
  return used <= 5;
end;
$$;
revoke execute on function public.take_signup_attempt(text) from public, anon, authenticated;
grant execute on function public.take_signup_attempt(text) to service_role;
