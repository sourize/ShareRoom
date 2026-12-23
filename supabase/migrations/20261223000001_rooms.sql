-- ShareRoom stores ciphertext only. The key lives in the link, after the #, and never reaches this database.
-- Tables sit in a schema the API does not expose. The five functions at the bottom are the only way in,
-- and each one needs the room id, which is 128 bits derived from the room code.

create schema if not exists private;
revoke all on schema private from public;

create table private.rooms (
  id         text primary key check (id ~ '^[0-9a-f]{32}$'),
  owner      uuid not null,
  opener     text not null, -- salted hash of the address that opened it
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  bytes      bigint not null default 0
);
create index rooms_expires_at on private.rooms (expires_at);
create index rooms_opener on private.rooms (opener);

create table private.notes (
  seq     bigint generated always as identity primary key,
  id      uuid not null unique,
  room_id text not null references private.rooms on delete cascade,
  body    text not null,
  file    bytea
);
-- Encrypted bytes do not compress, and trying to made a 5 MB upload hit the time limit.
alter table private.notes alter column file set storage external;
create index notes_room on private.notes (room_id, seq);

-- One row per room opened, kept for an hour, to stop one visitor opening rooms in a loop.
create table private.opens (who text not null, at timestamptz not null default now());
create index opens_who on private.opens (who, at);

create table private.salt (value text not null);
insert into private.salt values (gen_random_uuid()::text);

-- No policies on purpose: nothing but the functions below may read or write.
alter table private.rooms enable row level security;
alter table private.notes enable row level security;
alter table private.opens enable row level security;
alter table private.salt  enable row level security;

-- Notes and files go with their room (on delete cascade).
create function private.purge() returns void
language sql security definer set search_path = '' as $$
  delete from private.rooms where expires_at <= now();
  delete from private.opens where at < now() - interval '1 hour';
$$;

create function public.open_room(p_room text, p_owner uuid, p_minutes int) returns json
language plpgsql security definer set search_path = '' as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
  visitor text;
  room private.rooms;
begin
  if p_minutes is null or p_minutes not in (5, 15, 60) then
    raise exception 'bad_minutes';
  end if;
  perform private.purge();

  -- cf-connecting-ip is set by Supabase's edge, so a visitor cannot fake it. Only a salted hash is kept.
  visitor := coalesce(headers->>'cf-connecting-ip', split_part(headers->>'x-forwarded-for', ',', 1), 'unknown');
  -- One IPv6 customer usually holds a whole /64, so that counts as one visitor.
  if visitor like '%:%' then
    visitor := network(set_masklen(visitor::inet, 64))::text;
  end if;
  select encode(sha256(convert_to(value || visitor, 'UTF8')), 'hex') into visitor from private.salt;
  perform pg_advisory_xact_lock(hashtext(visitor));
  if (select count(*) from private.opens where who = visitor) >= 30 then
    raise exception 'too_many_rooms';
  end if;
  insert into private.opens (who) values (visitor);

  insert into private.rooms (id, owner, opener, expires_at)
  values (p_room, p_owner, visitor, now() + make_interval(mins => p_minutes))
  returning * into room;
  return json_build_object('now', now(), 'opened', room.created_at, 'ends', room.expires_at);
end $$;

-- Null means the room is gone, or never existed. The caller cannot tell which.
create function public.read_room(p_room text, p_after bigint default 0) returns json
language plpgsql security definer set search_path = '' as $$
begin
  perform private.purge();
  return (
    select json_build_object(
      'now', now(), 'opened', r.created_at, 'ends', r.expires_at,
      'notes', coalesce((
        select json_agg(json_build_object('seq', n.seq, 'id', n.id, 'body', n.body) order by n.seq)
        from private.notes n where n.room_id = r.id and n.seq > coalesce(p_after, 0)
      ), '[]'::json)
    )
    from private.rooms r where r.id = p_room and r.expires_at > now()
  );
end $$;

create function public.add_note(p_room text, p_id uuid, p_body text, p_file text default null) returns void
-- The API's usual limit is 3 seconds, which is tight for 5 MB on a small server.
language plpgsql security definer set search_path = '' set statement_timeout = '15s' as $$
declare
  room private.rooms;
  file bytea;
  size bigint;
begin
  -- Base64 only, so one character is one byte.
  if p_body is null or length(p_body) not between 1 and 120000 or p_body !~ '^[A-Za-z0-9+/]+={0,2}$' then
    raise exception 'note_too_big';
  end if;
  -- Check the encoded length first, so an oversized file is refused before it is decoded.
  if length(p_file) > 7000000 then
    raise exception 'file_too_big';
  end if;
  file := decode(p_file, 'base64');
  if octet_length(file) > 5 * 1024 * 1024 + 28 then -- 28 = AES-GCM nonce and tag
    raise exception 'file_too_big';
  end if;
  size := length(p_body) + coalesce(octet_length(file), 0);

  -- The row lock makes the limits hold when several people send at once.
  select * into room from private.rooms where id = p_room and expires_at > now() for update;
  if not found then
    raise exception 'room_gone';
  end if;
  if room.bytes + size > 25 * 1024 * 1024
     or (select count(*) from private.notes where room_id = p_room) >= 300 then
    raise exception 'room_full';
  end if;
  -- One visitor's rooms together hold 75 MB, so nobody can use up the whole service alone.
  -- The lock makes that hold when they send to several rooms at once.
  perform pg_advisory_xact_lock(hashtext(room.opener));
  if (select sum(bytes) from private.rooms where opener = room.opener) + size > 75 * 1024 * 1024 then
    raise exception 'visitor_full';
  end if;
  -- Keeps a flood of uploads from filling the whole database. Uploads at the same moment can overshoot by a few
  -- files, which the space between this and the free plan's 500 MB allows for.
  if (select sum(bytes) from private.rooms) + size > 300 * 1024 * 1024 then
    raise exception 'service_full';
  end if;

  insert into private.notes (id, room_id, body, file) values (p_id, p_room, p_body, file);
  update private.rooms set bytes = bytes + size where id = p_room;
end $$;

create function public.read_file(p_room text, p_id uuid) returns text
language sql stable security definer set search_path = '' set statement_timeout = '15s' as $$
  select encode(n.file, 'base64')
  from private.notes n join private.rooms r on r.id = n.room_id
  where n.id = p_id and r.id = p_room and r.expires_at > now();
$$;

-- Only the browser that opened the room holds the owner token.
create function public.end_room(p_room text, p_owner uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from private.rooms where id = p_room and owner = p_owner;
  return found;
end $$;

revoke execute on all functions in schema private from public;
revoke execute on function
  public.open_room(text, uuid, int), public.read_room(text, bigint), public.add_note(text, uuid, text, text),
  public.read_file(text, uuid), public.end_room(text, uuid)
from public;
grant execute on function
  public.open_room(text, uuid, int), public.read_room(text, bigint), public.add_note(text, uuid, text, text),
  public.read_file(text, uuid), public.end_room(text, uuid)
to anon;

-- Rooms nobody is looking at are deleted within a minute of ending.
do $$
begin
  if exists (select from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('shareroom-purge', '* * * * *', 'select private.purge()');
    perform cron.schedule('shareroom-cron-log', '0 3 * * *',
      $job$delete from cron.job_run_details where end_time < now() - interval '1 day'$job$);
  end if;
end $$;
