# WatchTogether setup (about 4 parts)

## 1. LiveKit (carries the video)
1. Make a free account at cloud.livekit.io and create a project.
2. In Settings, copy the project URL (wss://...), API key and API secret. Keep the secret private.

## 2. Supabase (runs the small secure server)
1. Make a project at supabase.com.
2. Open Edge Functions > Secrets and add: LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET,
   MAX_PARTICIPANTS (example: 10), ALLOWED_ORIGIN (https://YOURNAME.github.io, no path).
3. Edge Functions > Deploy a new function > Via editor. Name it `token`, paste
   supabase/functions/token/index.ts, and deploy.
4. In the function's settings, turn OFF "Verify JWT" (visitors have no login).

## 3. Connect the website
In config.js, replace YOUR-PROJECT with your Supabase project reference.

## 4. Put it on GitHub Pages
1. Create a GitHub repository and upload index.html, style.css, app.js, room.js, livekit.js, config.js, README.md.
2. Settings > Pages > Deploy from a branch > main, / (root) > Save.
3. Open the link GitHub gives you.

## Good to know
- Hosting (screen sharing) needs a computer browser. Chrome or Edge is best for tab audio.
- Sync: everyone sees the host's live screen, so pause and seek in the movie show for all.
- Chat and the participant list use LiveKit, so Supabase Realtime is not needed.
- Only the browser that created a room holds its host key.
- Anyone who finds your site can create rooms and use your LiveKit quota. Anyone with a room link can join.
- Viewer numbers are limited by MAX_PARTICIPANTS and your LiveKit plan.
- Some paid streaming services show a black screen when shared. Only share what you have the right to show.
