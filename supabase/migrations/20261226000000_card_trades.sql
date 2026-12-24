-- Swapping season cards between friends. There is at most one open swap for a pair: a card
-- laid down by the other side closes it, and both players keep a copy in their deck.
create table public.card_trades (
  low uuid not null,
  high uuid not null,
  sender uuid not null,
  card jsonb not null,
  created timestamptz not null default now(),
  primary key (low, high),
  foreign key (low, high) references public.friendships (low, high) on delete cascade,
  check (sender in (low, high))
);
create table public.player_cards (
  id bigint generated always as identity primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  login text not null,
  card jsonb not null,
  hash text generated always as (md5(card::text)) stored,
  fresh boolean not null default true,
  got timestamptz not null default now(),
  unique (owner, login, hash)
);
alter table public.card_trades enable row level security;
alter table public.player_cards enable row level security;
revoke all on public.card_trades, public.player_cards from public, anon, authenticated;
revoke all on sequence public.player_cards_id_seq from public, anon, authenticated;

-- Lays down my card. 'done' means the friend's card was already waiting and both decks grew.
create function public.friend_trade(friend uuid, my_card jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); open_swap public.card_trades;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if my_card is null or jsonb_typeof(my_card) <> 'object' or octet_length(my_card::text) > 1536 then
    raise exception 'bad card' using errcode = '22023';
  end if;
  -- The lock makes two cards laid down at the same moment meet instead of replacing each other.
  perform 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted for update;
  if not found then return 'missing'; end if;
  select * into open_swap from public.card_trades where low = least(me, friend) and high = greatest(me, friend);
  if found and open_swap.sender <> me then
    insert into public.player_cards as c (owner, login, card)
      select me, split_part(u.email, '@', 1), open_swap.card from auth.users u where u.id = friend
      union all
      select friend, split_part(u.email, '@', 1), my_card from auth.users u where u.id = me
    on conflict (owner, login, hash) do update set fresh = true, got = now();
    delete from public.player_cards where id in (
      select id from (select id, row_number() over (partition by owner order by got desc, id desc) as place
        from public.player_cards where owner in (me, friend)) old where place > 200);
    delete from public.card_trades where low = open_swap.low and high = open_swap.high;
    return 'done';
  end if;
  insert into public.card_trades (low, high, sender, card) values (least(me, friend), greatest(me, friend), me, my_card)
  on conflict (low, high) do update set card = excluded.card, created = now();
  return 'sent';
end;
$$;

-- Refuses a card or takes back an own one.
create function public.friend_trade_cancel(friend uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  delete from public.card_trades where low = least(me, friend) and high = greatest(me, friend) and friend <> me;
  return found;
end;
$$;

-- The caller's whole deck. Cards seen once are no longer new.
create function public.friend_deck()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); deck jsonb;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('login', login, 'card', card, 'fresh', fresh) order by got desc, id desc), '[]')
    into deck from public.player_cards where owner = me;
  update public.player_cards set fresh = false where owner = me and fresh;
  return deck;
end;
$$;

-- As before, plus open swaps and the size of the deck.
create or replace function public.friends_sync(my_status jsonb default null)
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
      from public.room_invites i join auth.users u on u.id = i.sender where i.receiver = me),
    'trades', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1), 'mine', t.sender = me, 'card', t.card) order by t.created), '[]')
      from public.card_trades t join auth.users u on u.id = case when t.low = me then t.high else t.low end
      where me in (t.low, t.high)),
    'deck', (select jsonb_build_object('all', count(*), 'fresh', count(*) filter (where fresh)) from public.player_cards where owner = me)
  );
end;
$$;

revoke execute on function public.friend_trade(uuid, jsonb), public.friend_trade_cancel(uuid), public.friend_deck() from public, anon, authenticated;
grant execute on function public.friend_trade(uuid, jsonb), public.friend_trade_cancel(uuid), public.friend_deck() to authenticated;
