-- Shared polar bear pet and per-person daily visit streaks.

create table public.shared_pets (
  conversation_id uuid primary key references public.conversations(id) on delete cascade,
  pet_name text not null default 'Nori' check (char_length(trim(pet_name)) between 1 and 24),
  hunger smallint not null default 76 check (hunger between 0 and 100),
  joy smallint not null default 72 check (joy between 0 and 100),
  energy smallint not null default 84 check (energy between 0 and 100),
  updated_at timestamptz not null default now()
);

create table public.pet_streaks (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  best_streak integer not null default 0 check (best_streak >= current_streak),
  last_visit_on date,
  primary key (conversation_id, user_id)
);

alter table public.shared_pets enable row level security;
alter table public.pet_streaks enable row level security;

create policy "shared_pet_read_members" on public.shared_pets for select to authenticated
  using (public.is_member(conversation_id));
create policy "pet_streaks_read_members" on public.pet_streaks for select to authenticated
  using (public.is_member(conversation_id));

create or replace function public.ensure_shared_pet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.shared_pets (conversation_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_conversation_create_shared_pet
after insert on public.conversations
for each row execute function public.ensure_shared_pet();

insert into public.shared_pets (conversation_id)
select id from public.conversations where type = 'direct'
on conflict do nothing;

create or replace function public.pet_check_in(p_conversation_id uuid)
returns table (current_streak integer, best_streak integer, last_visit_on date)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_current integer;
  v_best integer;
  v_last date;
begin
  if v_user is null or not public.is_member(p_conversation_id) then
    raise exception 'Not a member of this space';
  end if;

  insert into public.pet_streaks (conversation_id, user_id)
  values (p_conversation_id, v_user)
  on conflict do nothing;

  select s.current_streak, s.best_streak, s.last_visit_on
    into v_current, v_best, v_last
    from public.pet_streaks s
    where s.conversation_id = p_conversation_id and s.user_id = v_user
    for update;

  if v_last is distinct from current_date then
    v_current := case when v_last = current_date - 1 then v_current + 1 else 1 end;
    v_best := greatest(v_best, v_current);
    v_last := current_date;
    update public.pet_streaks s
      set current_streak = v_current, best_streak = v_best, last_visit_on = v_last
      where s.conversation_id = p_conversation_id and s.user_id = v_user;
  end if;

  return query select v_current, v_best, v_last;
end;
$$;

create or replace function public.pet_do_action(p_conversation_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_member(p_conversation_id) then
    raise exception 'Not a member of this space';
  end if;
  if p_action not in ('feed', 'play') then
    raise exception 'Unknown pet action';
  end if;

  insert into public.shared_pets (conversation_id) values (p_conversation_id) on conflict do nothing;

  if p_action = 'feed' then
    update public.shared_pets
      set hunger = least(100, hunger + 24), joy = least(100, joy + 4), updated_at = now()
      where conversation_id = p_conversation_id;
  else
    update public.shared_pets
      set joy = least(100, joy + 22), energy = greatest(0, energy - 16), hunger = greatest(0, hunger - 7), updated_at = now()
      where conversation_id = p_conversation_id;
  end if;
end;
$$;

create or replace function public.pet_rename(p_conversation_id uuid, p_pet_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_name text := trim(p_pet_name);
begin
  if auth.uid() is null or not public.is_member(p_conversation_id) then
    raise exception 'Not a member of this space';
  end if;
  if char_length(v_name) < 1 or char_length(v_name) > 24 then
    raise exception 'Name must be between 1 and 24 characters';
  end if;
  insert into public.shared_pets (conversation_id, pet_name)
    values (p_conversation_id, v_name)
    on conflict (conversation_id) do update set pet_name = excluded.pet_name, updated_at = now();
end;
$$;

revoke all on function public.pet_check_in(uuid) from public;
revoke all on function public.pet_do_action(uuid, text) from public;
revoke all on function public.pet_rename(uuid, text) from public;
grant execute on function public.pet_check_in(uuid) to authenticated;
grant execute on function public.pet_do_action(uuid, text) to authenticated;
grant execute on function public.pet_rename(uuid, text) to authenticated;

alter publication supabase_realtime add table public.shared_pets;
alter publication supabase_realtime add table public.pet_streaks;
