# VYRA

An invite-only social network prototype in Arabic. Profiles, posts, stories, lamhat, conversations, a friends system, and daily prompts, built as plain HTML, CSS, and JavaScript with Supabase for authentication, database, storage, and realtime updates. Signing up requires an invite code.

## Database Architecture & Security

### How It Was Built
My background is in cybersecurity, not database administration. Rather than using AI as a simple code generator, I ran the work like an engineering and security review meeting (Threat-Driven Prompting & Human-in-the-Loop Security Review). The AI took the role of database engineer and turned product requirements into PostgreSQL tables, Row-Level Security (RLS) policies, and SQL helper functions. I took the role of security reviewer, defining the threat model and access rules, and auditing policies and functions against real abuse scenarios.

### Security Design
- RLS Across the Schema: Row-Level Security is enabled on all 28 tables in public, with 56 policies granted to authenticated. Requests made with the publishable key get nothing back unless allowed by a policy or RPC.
- Caller-Scoped Reads: Shared content goes through visibility functions such as post_vis_a, story_vis, and can_see_profile, while private/user-scoped tables compare the owner column to auth.uid().
- Owner-Matched Writes: Inserts and mutations check the relevant owner column on each table (author_id on posts and comments, sender_id on messages, user_id on likes and saves, follower_id on follows, and corresponding owner/actor columns on other tables).
- Messaging & Reactions: Inserting a message requires is_member, conv_open, and dm_ok. Adding a reaction requires msg_conv_member.
- Server-Side Expiration: Messages compare expires_at to now() in the policy. Stories and lamhat pass expires_at into story_vis and lamha_vis.
- Blocks & Privilege Isolation: rel_blocked is enforced on follow inserts and moods reads, while posts and profiles handle visibility inside post_vis_a and can_see_profile. Special post types are restricted at insert time (kind = 'normal' OR is_dev_me()), and personal/lifecycle tables (blocks, post_hides, saves, saved_msgs, sys_notes, deletion_requests) are scoped to the user.

### Known Limitations & Hardening Backlog
- Client-Side Escaping: The chat bubble builds class names from m.sticker and m.gift without escaping them. The database CHECK constraints on both columns already restrict them to allowlists, so a crafted value cannot be stored, but the client should escape them as a second layer, and that change is still pending.
- Profile Visibility & Block Symmetry: can_see_profile needs bidirectional block enforcement and stricter visibility rules rather than broad interaction and pending-request paths. The replacement function is written and sits in supabase/hardening, not yet applied.
- Helper Functions & RPCs: All 15 helper functions run as SECURITY DEFINER with search_path explicitly set, and still require line-by-line logic and performance review alongside end-to-end auditing of the 27 RPC functions and write rate limits.
- Auth & Repo Posture: Email confirmation is off, CAPTCHA is off, the minimum password length is 6, and the SQL definitions live in Supabase rather than committed migration files in the repo. Changing a password now requires the current password and a recent sign-in.
