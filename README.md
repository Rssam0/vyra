# VYRA - private social network prototype

An invite-only social network prototype in Arabic. Profiles, posts, stories, conversations and a friends system,
built as plain HTML, CSS and JavaScript with Supabase for authentication, the database and realtime updates.
Signing up needs an invite code.

## how it was built

Built with substantial AI assistance - the design and much of the code came out of that collaboration. The method
was threat-driven prompting with a human-in-the-loop security review: I described the threat I wanted to defend
against before asking for code, then reviewed and tested every security decision myself instead of accepting the
output.

## threat model

- IDOR on private rows. Reads are filtered by the caller. Private tables compare the row's user column to
  auth.uid(), and shared content goes through a visibility check: post_vis_id and post_vis_a for posts, comments,
  likes, saves, shares, hides and reports, can_see_profile for profiles, is_member for conversations and their
  messages. Guessing an id does not return a row the caller is not allowed to see.
- blocked users. rel_blocked is checked when you follow someone and when moods are read, so a blocked user cannot
  follow or react to content. Profile reads go through can_see_profile, which is where the profile privacy and
  block rules are decided.
- expiry. Stories and lamhat are filtered server-side: their read policies pass expires_at into story_vis and
  lamha_vis, so an expired row stops coming back even if a client keeps asking. Messages carry their own
  expires_at > now() check in the policy.
- writes are owner-checked. Inserts carry WITH CHECK on the owner column, for example
  (author_id = auth.uid()) on comments and lamhat, and all three UPDATE policies use both USING and WITH CHECK, so a
  client cannot write or edit a row as someone else.

## known limitations

- email confirmation is off, so an account can exist with an address nobody verified.
- captcha is disabled on the auth endpoints.
- the minimum password length is 6 and the password rules are set to no required characters. Leaked-password
  protection is not available on the Free plan.
- a signed-in user can change their password without re-entering the old one: both "secure password change" and
  "require current password when updating" are off.
- the schema, the policies and the helper functions behind them (post_vis_id, can_see_profile, is_member and the
  rest) live only in the Supabase dashboard. Nothing in this repo rebuilds them, so the code here is not the whole
  app.
- invite_codes and search_log have row level security on and no policies at all, so only the service role can
  reach them.
- several tables have no INSERT policy, friend_requests, saved_msgs and profiles among them, so a client cannot
  write there directly and whatever does write is a database function or trigger that is not in this repo.
- the update surface is small. Only three policies in the project allow UPDATE, on posts, profiles and
  message_reactions, and all three pair USING with WITH CHECK so a row cannot be handed to another owner.
  Everything else is read, insert or delete only. As more of the app becomes editable, each new UPDATE policy
  needs the same treatment: USING to say which rows you may touch, WITH CHECK to say what the row may become.
