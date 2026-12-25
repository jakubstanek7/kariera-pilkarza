-- A box of cards for every account. After a career its player keeps one card, and only cards
-- from the box can be swapped: both really change owners.
delete from public.card_trades;
drop function public.friend_trade(uuid, jsonb);
drop function public.friend_deck();

alter table public.player_cards drop constraint player_cards_owner_login_hash_key;
alter table public.player_cards drop column hash;
-- Who played that career, which career it was and which of its cards this is.
alter table public.player_cards
  add column maker uuid references auth.users(id) on delete set null,
  add column career text,
  add column card_key text;
create unique index player_cards_kept on public.player_cards (maker, career, card_key);
create index player_cards_owner on public.player_cards (owner);
alter table public.card_trades drop column card;
alter table public.card_trades add column card_id bigint not null references public.player_cards(id) on delete cascade;
create index card_trades_card on public.card_trades (card_id);

-- Puts a card of a finished career into the box. The limit counts cards that were swapped away too.
create function public.friend_keep_card(career_id text, key text, new_card jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if new_card is null or jsonb_typeof(new_card) <> 'object' or octet_length(new_card::text) > 1536
    or coalesce(length(career_id), 0) not between 1 and 64 or coalesce(length(key), 0) not between 1 and 24 then
    raise exception 'bad card' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  -- Repeating a request after a lost connection changes nothing.
  if exists (select 1 from public.player_cards where maker = me and career = career_id and card_key = key) then return 'kept'; end if;
  if (select count(*) from public.player_cards where maker = me and career = career_id) >= 1 then return 'limit'; end if;
  if (select count(*) from public.player_cards where owner = me) >= 200 then return 'full'; end if;
  insert into public.player_cards (owner, login, card, fresh, maker, career, card_key)
    select me, split_part(u.email, '@', 1), new_card, false, me, career_id, key from auth.users u where u.id = me;
  return 'kept';
end;
$$;

-- Offers my card, or closes the swap when it answers exactly the card I was shown.
create function public.friend_trade(friend uuid, my_card bigint, their_card bigint default null)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); open_swap public.card_trades;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  perform 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted for update;
  if not found then return 'missing'; end if;
  -- The same card may lie on several tables. Whoever locks it first gets it.
  perform 1 from public.player_cards where id in (my_card, their_card) order by id for update;
  if not exists (select 1 from public.player_cards where id = my_card and owner = me) then return 'gone'; end if;
  select * into open_swap from public.card_trades where low = least(me, friend) and high = greatest(me, friend);
  if their_card is null then
    if found and open_swap.sender <> me then return 'changed'; end if;
    insert into public.card_trades (low, high, sender, card_id) values (least(me, friend), greatest(me, friend), me, my_card)
    on conflict (low, high) do update set card_id = excluded.card_id, created = now();
    return 'sent';
  end if;
  if not found or open_swap.sender = me or open_swap.card_id <> their_card
    or not exists (select 1 from public.player_cards where id = their_card and owner = friend) then return 'changed'; end if;
  update public.player_cards c set owner = case when c.id = my_card then friend else me end, fresh = true, got = now(),
    login = (select split_part(u.email, '@', 1) from auth.users u where u.id = case when c.id = my_card then me else friend end)
    where c.id in (my_card, their_card);
  delete from public.card_trades where card_id in (my_card, their_card);
  return 'done';
end;
$$;

-- The caller's whole box. Cards shown once are no longer new.
create function public.friend_deck(seen boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); deck jsonb;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'login', c.login, 'card', c.card, 'fresh', c.fresh, 'own', coalesce(c.maker = me, false),
      'offered', exists (select 1 from public.card_trades t where t.card_id = c.id and t.sender = me)) order by c.got desc, c.id desc), '[]')
    into deck from public.player_cards c where c.owner = me;
  if seen then update public.player_cards set fresh = false where owner = me and fresh; end if;
  return deck;
end;
$$;

-- As before, but open swaps point at cards from the boxes.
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
    'trades', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1), 'mine', t.sender = me, 'card_id', t.card_id, 'card', c.card) order by t.created), '[]')
      from public.card_trades t join public.player_cards c on c.id = t.card_id
      join auth.users u on u.id = case when t.low = me then t.high else t.low end
      where me in (t.low, t.high)),
    'deck', (select jsonb_build_object('all', count(*), 'fresh', count(*) filter (where fresh)) from public.player_cards where owner = me)
  );
end;
$$;

revoke execute on function public.friend_keep_card(text, text, jsonb), public.friend_trade(uuid, bigint, bigint), public.friend_deck(boolean) from public, anon, authenticated;
grant execute on function public.friend_keep_card(text, text, jsonb), public.friend_trade(uuid, bigint, bigint), public.friend_deck(boolean) to authenticated;
