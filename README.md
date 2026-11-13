# Luneko Neko — Lune's moonlit corner

A responsive React + Vite website for Lune, the self-produced catgirl VTuber and lunar-spirit explorer.

## What's here
- Moonlit landing page with interactive moon phases and click-to-sprinkle kaomoji
- Lune's landing-glitch lore and creator bio
- Stream interests: comfy art, PS2/DS nostalgia, hidden-gem discoveries and WoW
- Direct links to Twitch, X, TikTok, YouTube, Instagram, VGen and Carrd
- Community wall for fan art and kind words, with optional display name and image uploads

## Run locally
```bash
npm install
npm run dev
```

## Enable the shared community wall
The community form stays disabled until a shared backend is configured. Otherwise posts would only exist in one visitor's browser.

1. Create a Supabase project.
2. Run `supabase/setup.sql` in its SQL Editor.
3. Copy the Project URL and anon/public key from project settings.
4. Add these variables to local `.env` and Vercel → Project → Settings → Environment Variables:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```
5. Redeploy.

The anon key is meant for public frontend use. Never put a service-role key in browser code. New fan-art and kind-word posts are automatically approved and appear publicly on the community wall. This keeps the wall lively, but it also means spam or unwanted uploads can appear; check the Supabase table regularly and remove anything inappropriate. Existing posts that were already pending before this change stay pending until you manually set `approved = true`.

Fan art accepts JPG, PNG, GIF and WEBP up to 8 MB. Submitters are asked to share only artwork they made or have permission to post.

## Build
```bash
npm run build
```
