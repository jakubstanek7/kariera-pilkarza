-- Friends of logged-in players. Nobody reads these tables directly: the functions below
-- return only the caller's own friends, and activity only after both sides agreed.
create table public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  seen timestamptz not null default now(),
  status jsonb not null default '{}'
);
create table public.friendships (
  low uuid not null references auth.users(id) on delete cascade,
  high uuid not null references auth.users(id) on delete cascade,
  asked uuid not null,
  accepted boolean not null default false,
  created timestamptz not null default now(),
  primary key (low, high),
  check (low < high),
  check (asked in (low, high))
);
create index friendships_high on public.friendships (high);
create table public.room_invites (
  sender uuid not null references auth.users(id) on delete cascade,
  receiver uuid not null references auth.users(id) on delete cascade,
  code text not null,
  created timestamptz not null default now(),
  primary key (sender, receiver)
);
create index room_invites_receiver on public.room_invites (receiver);
create table public.friend_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  attempts integer not null,
  expires timestamptz not null
);
alter table public.player_profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.room_invites enable row level security;
alter table public.friend_limits enable row level security;
revoke all on public.player_profiles, public.friendships, public.room_invites, public.friend_limits from public, anon, authenticated;

-- Reports the caller as online and returns everything the friends screen shows.
create function public.friends_sync(my_status jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if my_status is not null and (jsonb_typeof(my_status) <> 'object' or octet_length(my_status::text) > 2048) then
    raise exception 'bad status' using errcode = '22023';
  end if;
  insert into public.player_profiles as p (user_id, status) values (me, coalesce(my_status, '{}'))
  on conflict (user_id) do update set seen = now(), status = coalesce(my_status, p.status);
  delete from public.room_invites where receiver = me and created < now() - interval '30 minutes';
  return jsonb_build_object(
    'friends', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1),
        'ago', floor(extract(epoch from now() - p.seen)), 'status', p.status) order by p.seen desc nulls last, u.email), '[]')
      from public.friendships f
      join auth.users u on u.id = case when f.low = me then f.high else f.low end
      left join public.player_profiles p on p.user_id = u.id
      where me in (f.low, f.high) and f.accepted),
    'asks', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1)) order by f.created), '[]')
      from public.friendships f join auth.users u on u.id = f.asked
      where me in (f.low, f.high) and not f.accepted and f.asked <> me),
    'sent', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1)) order by f.created), '[]')
      from public.friendships f join auth.users u on u.id = case when f.low = me then f.high else f.low end
      where f.asked = me and not f.accepted),
    'invites', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1), 'code', i.code) order by i.created desc), '[]')
      from public.room_invites i join auth.users u on u.id = i.sender where i.receiver = me)
  );
end;
$$;

create function public.friend_add(friend_login text)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); other uuid; used integer; pair public.friendships;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  insert into public.friend_limits as l (user_id, attempts, expires) values (me, 1, now() + interval '1 hour')
  on conflict (user_id) do update set
    attempts = case when l.expires <= now() then 1 else l.attempts + 1 end,
    expires = case when l.expires <= now() then now() + interval '1 hour' else l.expires end
  returning attempts into used;
  if used > 40 then return 'limit'; end if;
  friend_login := lower(trim(friend_login));
  if friend_login is null or friend_login !~ '^[a-z0-9][a-z0-9_-]{2,23}$' then return 'missing'; end if;
  select id into other from auth.users where email = friend_login || '@players.karierapilkarza.invalid';
  if other is null then return 'missing'; end if;
  if other = me then return 'self'; end if;
  select * into pair from public.friendships where low = least(me, other) and high = greatest(me, other) for update;
  if found then
    if pair.accepted then return 'already'; end if;
    if pair.asked = me then return 'sent'; end if;
    update public.friendships set accepted = true where low = pair.low and high = pair.high;
    return 'accepted';
  end if;
  if (select count(*) from public.friendships where me in (low, high)) >= 100
    or (select count(*) from public.friendships where other in (low, high)) >= 200 then return 'full'; end if;
  insert into public.friendships (low, high, asked) values (least(me, other), greatest(me, other), me) on conflict do nothing;
  return 'sent';
end;
$$;

-- Yes accepts a request from that player. No refuses it, takes back an own request or ends the friendship.
create function public.friend_answer(friend uuid, yes boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if yes then
    update public.friendships set accepted = true
      where low = least(me, friend) and high = greatest(me, friend) and asked = friend and friend <> me;
    return found;
  end if;
  delete from public.room_invites where (sender = me and receiver = friend) or (sender = friend and receiver = me);
  delete from public.friendships where low = least(me, friend) and high = greatest(me, friend);
  return found;
end;
$$;

create function public.friend_invite(friend uuid, room_code text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if room_code is null or room_code !~ '^[a-z0-9ąćęłńóśźż_-]{1,24}$' then return false; end if;
  if not exists (select 1 from public.friendships
    where low = least(me, friend) and high = greatest(me, friend) and accepted) then return false; end if;
  insert into public.room_invites as i (sender, receiver, code) values (me, friend, room_code)
  on conflict (sender, receiver) do update set code = excluded.code, created = now();
  return true;
end;
$$;

create function public.friend_invite_done(friend uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.room_invites where receiver = auth.uid() and sender = friend;
$$;

revoke execute on function public.friends_sync(jsonb), public.friend_add(text), public.friend_answer(uuid, boolean),
  public.friend_invite(uuid, text), public.friend_invite_done(uuid) from public, anon, authenticated;
grant execute on function public.friends_sync(jsonb), public.friend_add(text), public.friend_answer(uuid, boolean),
  public.friend_invite(uuid, text), public.friend_invite_done(uuid) to authenticated;
