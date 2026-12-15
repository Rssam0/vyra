-- VYRA hardening, 2026-12-15
--
-- Two independent changes. Each block is meant to be run once, in the Supabase SQL
-- editor, top to bottom. The file is written to be safe to re-run.
-- NEITHER BLOCK HAS BEEN APPLIED to the live project yet.
--
-- Known trade-off, by design: the limiter counts existing rows in a window, so
-- deleting rows resets the count. Acceptable for this project, worth knowing.

-- ---------------------------------------------------------------------------
-- Block 1: can_see_profile
--
-- Fixes two things in the profile visibility rule:
--   1. a profile is no longer visible to a person the profile owner has blocked
--   2. a pending friend request only grants visibility to the receiver, not to
--      the sender, so profiles cannot be enumerated by firing requests
--
-- Everything else in the function is unchanged from the live version.
--
-- Note on friend_requests: the table has no status column. It is
-- (id, sender_id, receiver_id, created_at) only, so a request row exists until it
-- is acted on or cancelled and there is no status to filter on here. Whether
-- accepting deletes the row is decided by the respond_friend_request RPC, which I
-- did not read; if that RPC keeps the row after a decline, this clause needs a
-- status column added later.
-- ---------------------------------------------------------------------------

create or replace function public.can_see_profile(t uuid) returns boolean language sql stable security definer set search_path to public as $$
select auth.uid() is not null
  and not exists(select 1 from blocks where blocker = t and blocked = auth.uid())
  and (t = auth.uid()
    or exists(select 1 from profiles where id = t and is_dev)
    or rel_friend(auth.uid(), t)
    or exists(select 1 from follows where (follower_id = auth.uid() and followed_id = t) or (follower_id = t and followed_id = auth.uid()))
    or exists(select 1 from conversation_members a join conversation_members b on a.conversation_id = b.conversation_id where a.user_id = auth.uid() and b.user_id = t)
    or exists(select 1 from friend_requests where sender_id = t and receiver_id = auth.uid())
    or exists(select 1 from blocks where blocker = auth.uid() and blocked = t)
    or exists(select 1 from posts p where p.author_id = t and post_vis_a(p.author_id, p.kind, p.aud))
    or exists(select 1 from comments c join posts p on p.id = c.post_id where c.author_id = t and post_vis_a(p.author_id, p.kind, p.aud))
    or exists(select 1 from likes l join posts p on p.id = l.post_id where l.user_id = t and p.author_id = auth.uid())
    or exists(select 1 from stories s where s.author_id = t and story_vis(s.author_id, s.expires_at)))
$$;

-- ---------------------------------------------------------------------------
-- Block 2: rate limiting
--
-- Fixes: a single account can currently insert into messages, posts, comments,
-- likes, follows, friend_requests, story_views and post_reports as fast as it
-- can send requests. Supabase's own rate limits cover the auth endpoints, not
-- table writes.
--
-- One config table, one generic trigger function, one trigger per table, plus a
-- composite index per table so the count does not scan the whole table.
-- The function is security definer so its count is not filtered by RLS; without
-- that a user's own recent rows could be invisible to the count.
--
-- NOT APPLIED YET.
-- ---------------------------------------------------------------------------

create table if not exists public.rate_limits (table_name text primary key, owner_column text not null, ts_column text not null, max_rows int not null, window_seconds int not null);

insert into public.rate_limits (table_name, owner_column, ts_column, max_rows, window_seconds) values ('messages','sender_id','created_at',30,60),('posts','author_id','created_at',10,3600),('comments','author_id','created_at',60,3600),('likes','user_id','created_at',300,3600),('follows','follower_id','created_at',100,3600),('friend_requests','sender_id','created_at',30,3600),('story_views','viewer_id','viewed_at',300,3600),('post_reports','reporter','created_at',20,3600) on conflict (table_name) do update set owner_column = excluded.owner_column, ts_column = excluded.ts_column, max_rows = excluded.max_rows, window_seconds = excluded.window_seconds;

-- The config table must not be reachable through the API: without this a signed-in
-- user could delete rows or raise max_rows and switch the limiter off.
alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

create or replace function public.enforce_rate_limit() returns trigger language plpgsql security definer set search_path = public as $$
declare c public.rate_limits; n int;
begin
  select * into c from public.rate_limits where table_name = tg_table_name;
  if not found then return new; end if;
  execute format('select count(*) from public.%I where %I = $1 and %I > now() - make_interval(secs => $2)', tg_table_name, c.owner_column, c.ts_column) into n using (to_jsonb(new) ->> c.owner_column)::uuid, c.window_seconds;
  if n >= c.max_rows then raise exception 'rate_limited: % allows % rows per % seconds', tg_table_name, c.max_rows, c.window_seconds; end if;
  return new;
end $$;

-- Indexes for the count above. None of these exist today, so nothing duplicates.
-- On the partitioned messages table this creates the index on every partition.
create index if not exists idx_messages_sender_id_created_at on public.messages (sender_id, created_at desc);
create index if not exists idx_posts_author_id_created_at on public.posts (author_id, created_at desc);
create index if not exists idx_comments_author_id_created_at on public.comments (author_id, created_at desc);
create index if not exists idx_likes_user_id_created_at on public.likes (user_id, created_at desc);
create index if not exists idx_follows_follower_id_created_at on public.follows (follower_id, created_at desc);
create index if not exists idx_friend_requests_sender_id_created_at on public.friend_requests (sender_id, created_at desc);
create index if not exists idx_story_views_viewer_id_viewed_at on public.story_views (viewer_id, viewed_at desc);
create index if not exists idx_post_reports_reporter_created_at on public.post_reports (reporter, created_at desc);

create or replace trigger trg_rate_messages before insert on public.messages for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_posts before insert on public.posts for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_comments before insert on public.comments for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_likes before insert on public.likes for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_follows before insert on public.follows for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_friend_requests before insert on public.friend_requests for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_story_views before insert on public.story_views for each row execute function public.enforce_rate_limit();
create or replace trigger trg_rate_post_reports before insert on public.post_reports for each row execute function public.enforce_rate_limit();
