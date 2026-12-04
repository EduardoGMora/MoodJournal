# Day by Day

A responsive mood journal with four sections:

- **Today** — record one or more feelings and an optional note for today.
- **Calendar** — look back at a year of color-coded check-ins.
- **Custom** — add feelings, choose their colors, and archive or restore them.
- **Profile** — set a username, private bio, and profile picture.

Emotion colors, entries, profile details, and avatar images are scoped to the
signed-in account.

## Run locally

1. Install Node.js 20.19+ or 22.12+ and pnpm 12.25.1.
2. From this folder, run `pnpm install`.
3. Create a Supabase project. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` from the Supabase project settings.
4. In a terminal, authenticate and link the Supabase CLI:

   ```sh
   pnpm exec supabase login
   pnpm exec supabase link --project-ref your-project-ref
   ```

5. Apply the migrations to the linked project:

   ```sh
   pnpm exec supabase db push --remote
   ```

6. In Supabase Authentication settings, configure the site URL and email
   confirmation behavior for local development.
7. Run `pnpm dev` and open the local URL printed by Vite.

`pnpm build` type-checks the app and creates a production bundle in `dist`.
Only the Supabase publishable/anon key belongs in the browser configuration;
never expose a service-role key.

Avatar images are stored in a private Supabase Storage bucket. The profile
screen validates supported image types and limits uploads to 5 MB.

## Styling

The app uses Tailwind CSS 4 utilities for component styling, with shared utility
groups in `src/lib/tw.ts`. `src/styles.css` contains the Tailwind import, theme
tokens, and global base styles; avoid adding component-specific CSS there.
