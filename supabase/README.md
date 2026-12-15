# supabase

The database side of VYRA does not live in this repository. The tables, the row level security policies and the helper functions behind them are in the Supabase project itself. This folder carries the database changes that are written but not yet applied.

## how to apply a change

Open the project in the Supabase dashboard, go to SQL Editor, paste the whole file and run it. Each file is written to be run once, top to bottom.

## what is applied and what is not

Applied to the live project:

- `conversations` and `message_reactions` have REPLICA IDENTITY FULL, so realtime DELETE events carry the whole old row instead of only the primary key. Set on 2026-12-15.
- Authentication settings: "Require current password when updating" and "Secure password change" are both on. Changed in the dashboard on 2026-12-15, not in SQL.

Pending, written in `hardening/2026-12-15-block-and-rate-limit.sql`:

- a replacement for `can_see_profile` that hides a profile from someone the owner blocked, and limits pending friend-request visibility to the person who received the request
- rate limiting: a config table, one generic trigger function and eight BEFORE INSERT triggers

Pending, not written yet:

- REPLICA IDENTITY FULL on the `messages` partitions. `messages` is partitioned, and the SQL editor role is not the owner of the partitions, so this has to be done by the project owner. Until then a DELETE on `messages` still delivers only the primary key.
