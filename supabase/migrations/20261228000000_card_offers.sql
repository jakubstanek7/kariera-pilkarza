-- Clear swaps: an offer names both cards, so the friend only says yes or no. Cards can be given away too.
delete from public.card_trades;
drop function public.friend_trade(uuid, bigint, bigint);

alter table public.card_trades add column want_id bigint not null references public.player_cards(id) on delete cascade;
create index card_trades_want on public.card_trades (want_id);
alter table public.player_cards add column gift boolean not null default false;

-- Hands cards over. Every other offer with these cards is void.
create function public.card_move(cards bigint[], from_user uuid, to_user uuid, as_gift boolean)
returns void language sql security definer set search_path = '' as $$
  update public.player_cards set owner = to_user, fresh = true, got = now(), gift = as_gift,
    login = (select split_part(u.email, '@', 1) from auth.users u where u.id = from_user)
    where id = any (cards) and owner = from_user;
$$;

-- Lays my card against a card of the friend. The offer I was looking at may be replaced by mine,
-- but never one that came in the meantime.
create function public.friend_offer(friend uuid, my_card bigint, their_card bigint, seen bigint default null)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); open_swap public.card_trades;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  perform 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted for update;
  if not found then return 'missing'; end if;
  perform 1 from public.player_cards where id in (my_card, their_card) order by id for update;
  if not exists (select 1 from public.player_cards where id = my_card and owner = me) then return 'gone'; end if;
  if not exists (select 1 from public.player_cards where id = their_card and owner = friend) then return 'taken'; end if;
  select * into open_swap from public.card_trades where low = least(me, friend) and high = greatest(me, friend);
  if found and open_swap.sender <> me and open_swap.card_id is distinct from seen then return 'changed'; end if;
  insert into public.card_trades (low, high, sender, card_id, want_id) values (least(me, friend), greatest(me, friend), me, my_card, their_card)
  on conflict (low, high) do update set sender = me, card_id = excluded.card_id, want_id = excluded.want_id, created = now();
  return 'sent';
end;
$$;

-- Says yes to exactly the offer I was shown. Both cards change owners at once.
create function public.friend_accept(friend uuid, my_card bigint, their_card bigint)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  perform 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted for update;
  if not found then return 'missing'; end if;
  -- The same card may lie on several tables. Whoever locks it first gets it.
  perform 1 from public.player_cards where id in (my_card, their_card) order by id for update;
  if not exists (select 1 from public.card_trades where low = least(me, friend) and high = greatest(me, friend)
      and sender = friend and card_id = their_card and want_id = my_card)
    or not exists (select 1 from public.player_cards where id = my_card and owner = me)
    or not exists (select 1 from public.player_cards where id = their_card and owner = friend) then return 'changed'; end if;
  perform public.card_move(array[their_card], friend, me, false);
  perform public.card_move(array[my_card], me, friend, false);
  delete from public.card_trades where card_id in (my_card, their_card) or want_id in (my_card, their_card);
  return 'done';
end;
$$;

-- A present: the card changes owners straight away and nothing comes back.
create function public.friend_gift(friend uuid, my_card bigint)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  perform 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted for update;
  if not found then return 'missing'; end if;
  -- The same lock as in friend_keep_card, so the box never grows over its limit.
  perform pg_advisory_xact_lock(hashtextextended(friend::text, 0));
  perform 1 from public.player_cards where id = my_card and owner = me for update;
  if not found then return 'gone'; end if;
  if (select count(*) from public.player_cards where owner = friend) >= 200 then return 'full'; end if;
  perform public.card_move(array[my_card], me, friend, true);
  delete from public.card_trades where my_card in (card_id, want_id);
  return 'done';
end;
$$;

-- The album of a friend, to choose from. Nobody else can look into it.
create function public.friend_cards(friend uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  if not exists (select 1 from public.friendships where low = least(me, friend) and high = greatest(me, friend) and accepted) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'card', c.card) order by c.got desc, c.id desc), '[]')
    from public.player_cards c where c.owner = friend);
end;
$$;

create or replace function public.friend_deck(seen boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); deck jsonb;
begin
  if me is null then raise exception 'login required' using errcode = '42501'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'login', c.login, 'card', c.card, 'fresh', c.fresh, 'gift', c.gift, 'own', coalesce(c.maker = me, false),
      'offered', exists (select 1 from public.card_trades t where t.card_id = c.id and t.sender = me)) order by c.got desc, c.id desc), '[]')
    into deck from public.player_cards c where c.owner = me;
  if seen then update public.player_cards set fresh = false where owner = me and fresh; end if;
  return deck;
end;
$$;

-- As before, but offers show both cards, and a new card says who it came from.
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
    'trades', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'login', split_part(u.email, '@', 1), 'mine', t.sender = me,
        'card_id', t.card_id, 'card', c.card, 'want_id', t.want_id, 'want', w.card) order by t.created), '[]')
      from public.card_trades t join public.player_cards c on c.id = t.card_id join public.player_cards w on w.id = t.want_id
      join auth.users u on u.id = case when t.low = me then t.high else t.low end
      where me in (t.low, t.high)),
    'deck', (select jsonb_build_object('all', count(*), 'fresh', count(*) filter (where c.fresh), 'last', max(c.id) filter (where c.fresh),
        'gift', (select n.login from public.player_cards n where n.owner = me and n.fresh and n.gift order by n.got desc, n.id desc limit 1))
      from public.player_cards c where c.owner = me)
  );
end;
$$;

revoke execute on function public.card_move(bigint[], uuid, uuid, boolean), public.friend_offer(uuid, bigint, bigint, bigint), public.friend_accept(uuid, bigint, bigint),
  public.friend_gift(uuid, bigint), public.friend_cards(uuid) from public, anon, authenticated;
grant execute on function public.friend_offer(uuid, bigint, bigint, bigint), public.friend_accept(uuid, bigint, bigint),
  public.friend_gift(uuid, bigint), public.friend_cards(uuid) to authenticated;
