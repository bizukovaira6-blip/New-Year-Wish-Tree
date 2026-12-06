# Community Wish Tree 🎄

Static HTML/CSS/vanilla-JS app. No build step.

## Run locally
- VS Code **Live Server**: right-click `index.html` → *Open with Live Server*, or
- `python -m http.server 5500`, then open http://localhost:5500

(Open it through a server, not as a `file://` page, because ES modules need one.)

## Connect Supabase
1. Run `supabase/schema.sql` in the Supabase SQL Editor (insert-only for visitors, secret wishes private).
2. Paste your Project URL and **anon** key into `js/config.js` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).

Without keys the app falls back to an empty, browser-only tree (console warning) — nothing is pre-filled.
Dev helpers: `/?reset` clears this browser's saved state; the tiny ✦ bottom-right (or triple-clicking the countdown) previews Midnight.

## Adjusting the artwork overlays
All hotspot positions (clock boxes, tree bounds, tree silhouette, statistics papers, bulbs) are stored as source-image pixel coordinates in `LAYOUTS` in `js/config.js`.

## Structure
```
index.html
assets/      room art (desktop + phone), ornament-cap.svg
styles/      base · room · studio · animations
js/          config · quizData · state · supabaseClient · sceneManager · canvasStudio
             treeView · statsView · midnight · onboarding · ui · main
supabase/    schema.sql
```
