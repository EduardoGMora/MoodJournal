---
name: mood-journal-project
description: Project context and implementation guidance for the Day by Day mood journal. Load when building, debugging, reviewing, or extending this app.
---

# Day by Day project

## Product and behavior

Day by Day is a private, responsive mood journal for adults. It has four sections:

- **Today** is the only place to create or update an entry, and always targets the user's local current date. A check-in requires at least one emotion and can include a note of up to 500 characters.
- **Calendar** shows all 12 months of a selected year. It is read-only; selecting a date displays its emotions and note. Each day's colors come from its linked emotions.
- **Custom** lets a user add, rename, and recolor emotions. Archiving hides an emotion from future check-ins without deleting its past associations.
- **Profile** lets the user update a username, a private short bio, and a profile picture.

The mobile and tablet navigation is a fixed Liquid Glass bottom bar; desktop navigation is in the header. Use the warm ivory, deep green, Newsreader, and Plus Jakarta Sans visual system. Emotion colors remain user-customizable data and must never be hardcoded into shared styling.

## Stack and key files

- React 19, TypeScript, Vite 8, Tailwind CSS 4, and `@supabase/supabase-js`.
- `src/App.tsx`: auth, tab navigation, Supabase queries, and mutation handlers.
- `src/components/TodayTab.tsx`: today's multi-emotion check-in.
- `src/components/CalendarTab.tsx`: read-only year calendar and day details.
- `src/components/EmotionsTab.tsx`: emotion names, colors, and archive/restore.
- `src/components/ProfileTab.tsx`: username, bio, and avatar controls.
- `src/lib/dates.ts`: local-date keys and year/month calendar helpers.
- `src/lib/supabase.ts`: typed Supabase client.
- `src/types.ts`: database and domain types.
- `src/lib/tw.ts`: reusable Tailwind utility groups and the `cx` helper.
- `src/styles.css`: Tailwind import, theme tokens, and global base behavior only.
- `supabase/migrations/`: ordered, forward-only database migrations.

Use Tailwind utilities for component styling; do not add pure CSS component rules. Keep shared utility groups in `src/lib/tw.ts`, and use inline CSS custom properties only for data-driven values such as emotion colors. Keep `src/styles.css` limited to Tailwind setup, theme tokens, and global base styles.

Run `pnpm dev` for local development and `pnpm build` for TypeScript checking plus a production build.

## Data model and invariants

- `mood_entries` stores one row per user and date. Its legacy `color` and `emotions` columns remain for compatibility; the normalized emotion associations are authoritative for new UI.
- `user_emotions` owns each user's emotion label, color, ordering, and `is_active` state. A color belongs to an emotion, not directly to a day. Editing an emotion's color therefore updates how its historical days appear.
- `mood_entry_emotions` links entries to emotions. Keep these links when archiving emotions so history remains intact.
- `save_mood_entry` is the atomic RPC for today's check-in. Use it instead of separately updating `mood_entries` and its emotion links; its transaction keeps the two representations consistent.
- `profiles` stores the account's username, bio, and avatar object path. New accounts receive a profile and default emotions from the database trigger.
- Avatar files live in the private `mood-journal-avatars` bucket under a user-ID folder. Keep the bucket private, preserve owner-only Storage policies, and generate signed URLs for display.
- RLS scopes profiles, emotions, entries, emotion links, and avatar objects to the signed-in user. Do not weaken or bypass these policies.
- Existing migrations have been applied to the configured Supabase project. Never rewrite an applied migration; add a new timestamped migration and preserve user data.

## Safe change workflow

1. Read the relevant component, types, and migrations before editing. Keep behavior consistent with the invariants above.
2. Keep credentials out of source, logs, skill files, and chat. `.env` is local configuration; only the Supabase anon/publishable key belongs in the browser.
3. Run `pnpm build` after code changes.
4. For database changes, inspect the SQL and run `pnpm exec supabase db push --remote --dry-run` first. Production migration pushes require the user's explicit approval; then use `pnpm exec supabase db push --remote --yes` and verify with another dry run or `pnpm exec supabase db lint --remote --schema public --fail-on error`.
5. Test the affected responsive tab and preserve read-only calendar behavior. Never use a real user's mood, profile, or avatar data as test fixtures.
