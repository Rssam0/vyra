# VYRA - private social network prototype

An invite-only social network prototype in Arabic. Profiles, posts, stories, conversations and a friends system,
built as plain HTML, CSS and JavaScript with Supabase for authentication, the database and realtime updates.
Signing up needs an invite code.

## Database architecture and security

## How it was built

My background is in cybersecurity, not database administration. I did not use AI as a code generator. I ran it like a review meeting. The AI took the role of database engineer and turned the product requirements into PostgreSQL tables, row level security policies and SQL helper functions. I took the role of security reviewer. I defined the threat model and the access rules, and checked every policy that came back against how someone would actually abuse it.

## Security design

- Row level security is on for all 28 tables, with 56 policies in total.
- Access is decided per row. A request made with the public key gets nothing back unless a policy allows it.
- Read visibility and write ownership are separate. Reads go through context functions such as post_vis_a, story_vis and can_see_profile. Writes check ownership with author_id = auth.uid().
- Blocks are enforced in the database. rel_blocked is checked when someone follows you and when moods are read, so a blocked user cannot follow you or see your content after the block.
- Expiry is enforced on the server. Messages and stories compare expires_at to now() inside the policy, so an expired row does not come back even if the client keeps asking.
- Conversations are gated on membership. Inserting a message or a reaction requires is_member, conv_open and dm_ok, so a user cannot write into a conversation they are not part of.
- Privileged actions are isolated. Special post types are limited at insert time with kind = 'normal' OR is_dev_me(), so a normal user cannot create them.
- Sensitive personal data is scoped to the user. This covers blocks, post_hides, saves, saved_msgs, sys_notes and deletion_requests.

## Known limitations

These are the parts still being hardened.

- Update checks. Every UPDATE policy pairs USING with WITH CHECK, so a row cannot be edited into a different owner. Only three tables allow UPDATE today, and every new one needs the same treatment.
- Helper functions. The visibility functions run with SECURITY DEFINER, so they bypass row level security from inside. Each one needs review, an explicit search_path, and a check on how it performs before it is trusted.
- RPC coverage. Server side functions that move state across several steps, such as friend_requests and friendships, still need auditing end to end.
- Other gaps I know about. Email confirmation is off, captcha is off, the minimum password length is 6, and a signed in user can change their password without re-entering the old one.
