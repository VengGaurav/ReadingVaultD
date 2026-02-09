# Reading Vault – Book Reviews & Reading Memories

A personal reading memory vault: write private book memories, track how books affected your thinking, and revisit thoughts years later. Publish reviews publicly only when you choose.

## Features

- **Private by default** – Reviews and memories are yours until you publish
- **Book reviews** – Title, author, genre, rating (1–5), Markdown review text, personal memory notes, mood (😊 😔 🤯), reading dates, life phase tags
- **Bookshelf** – Currently Reading, Completed, Want to Read, Abandoned
- **Timeline** – Filter by year/month, mood, life phase (“What I read in 2023”)
- **Discover** – Public feed, search by title/author, filter by genre/rating; like & bookmark
- **Collections** – Group reviews (e.g. Self-help, Favorites)
- **Dashboard** – Books this month, average rating, favorite genre, sentiment
- **Dark / Light mode** – Theme toggle with system preference
- **Export** – Download review as plain text
- **Offline drafts** – New reviews auto-save to localStorage every 5s

## Tech Stack

- **Frontend:** React (Vite), TypeScript, Tailwind CSS, React Router
- **Backend:** Supabase (Auth, PostgreSQL, Row-Level Security)

## Setup

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Supabase**
   - Create a project at [supabase.com](https://supabase.com)
   - In SQL Editor, run the contents of `supabase/schema.sql`
   - In Project Settings → API: copy **Project URL** and **anon public** key

3. **Environment**
   - Copy `.env.example` to `.env.local`
   - Set:
     ```
     VITE_SUPABASE_URL=https://your-project.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```

4. **Run locally**
   ```bash
   npm run dev
   ```

5. **Build**
   ```bash
   npm run build
   ```

## Deployment

- **Vercel:** Connect repo, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, deploy. No extra config (see `vercel.json`).
- **Netlify:** Connect repo, set same env vars, build command `npm run build`, publish `dist`. Or use `netlify.toml` already in the repo.

## Success Criteria

- ✅ `npm install && npm run dev` runs locally
- ✅ Deploys on Vercel/Netlify with env vars only
- ✅ Private reviews visible only to owner (RLS)
- ✅ Public reviews discoverable and filterable
- ✅ Calm, reading-friendly UI with dark/light mode
