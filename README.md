# Anime Pictionary — Inspiratie-Engine

A stage tool for **AnimeCon 2026 · Hidden Spirits** pictionary rounds. One volunteer picks an anime, gets three drawable prompts, and draws under a 60-second timer while the audience guesses. The app exists because choosing on-stage under pressure is hard — swipe, tap, draw.

Built and maintained by the **Dutch Anime Community**.

## Stack

A fully static site: no backend, no login, no API keys.

- **Vite 6** — dev server and static bundler.
- **React 19 (JSX)** — no TypeScript; JSDoc types where clarity helps.
- **Tailwind CSS v4** — design tokens in `src/index.css`, OKLCH colours, no config file.
- **Wouter** — tiny client-side router (sub-2 KB).
- **Vitest** — unit tests for the logic in `src/lib/` and the curated hint data.

All anime data is produced at build time by `scripts/build-catalog.mjs` (manami's anime-offline-database + AniList) and served as JSON from `public/`.

## Run it locally

```bash
npm install
npm run dev                     # http://localhost:5173/
```

Useful scripts:

| Command | What it does |
|---------|--------------|
| `npm run dev` | Vite dev server with HMR. |
| `npm run build` | Production build into `dist/`. |
| `npm run preview` | Serve the built bundle locally (port 4173). |
| `npm test` | Run the unit tests once (`npm run test:watch` while developing). |
| `npm run catalog` | Rebuild `public/anime-catalog.json` (incl. drawable tags) and `public/anime-characters.json`. ~30 min (AniList allows ~30 req/min); resumable via `scripts/.anilist-*.json`. Delete those caches before a convention to refresh popularity and pick up new shows. |

## How it works

```
                 build time (npm run catalog)
manami database ──► AniList (titles, popularity, genres, covers, characters)
                                  │
                                  ▼
         public/anime-catalog.json      public/anime-characters.json
         (~19k searchable anime)        (top characters of ~10k anime)
                                  │
                 ─ ─ ─ ─ ─ ─ ─ ─ ─│─ ─ ─ ─ ─ ─ ─ ─ ─  runtime (static)
                                  ▼
Keuzescherm ──► Inspiratiescherm ──► Tekenscherm
swipe + search   3 hints + pictures   60s timer
```

**Hints** (`src/lib/hints.js`) are things that are easy to draw and belong to the anime. They are built from static data only, so both screens always show the same three:

1. **Curated series** (`src/data/custom-hints.js`, ~65 of the most-picked shows): signature objects, such as Violet Evergarden's typewriter or Luffy's straw hat.
2. **Drawable things from the anime's own AniList tags** (`src/data/drawable-tags.js`): Haikyuu!! → a volleyball, Bocchi the Rock! → a guitar. Specific things come before generic ones (a katana before "school").
3. **At most one main character**, with portrait.
4. Fill-ups: more things or characters, and cover-based prompts for obscure titles.

Each hint shows **one reference of exactly what it names**: a simple line icon for objects ("draw it like this"), or a portrait for characters. A **"Meer referenties" link searches Google Images in English** for the show + subject (e.g. *Violet Evergarden typewriter*, *HAIKYU!! volleyball*).

**The swipe deck** only draws from recognisable shows: TV/ONA/film, ≥60k AniList users, no Ecchi/Hentai, no sequel that is less popular than its prequel. Order is a popularity-weighted shuffle without repeats (`src/lib/deck.js`).

**Search** (`src/lib/search.js`) understands abbreviations (*aot*, *jjk*), typos (*narto*) and spacing (*dragonball*), and points to films when you search a film while "Series" is selected.

## Editing curated hints

Add or change an entry in `src/data/custom-hints.js` (icon hints are quickest), run `npm test` (it validates every entry: three hints, an English query that names the show, exactly one icon or portrait) and commit. Pushing to `main` deploys it within a few minutes. To make a new AniList tag drawable, add it to `src/data/drawable-tags.js` and re-run `npm run catalog`.

## Deployment — GitHub Pages

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs the tests, builds and publishes to GitHub Pages. No secrets are required.

The workflow sets `VITE_BASE=/<repo-name>/` automatically. If you move to a custom domain, set `VITE_BASE` to `/` in the workflow.

## Keyboard / presenter clicker

On the home screen: `→` / `PageDown` next anime, `←` / `PageUp` previous anime, `Enter` picks the card. In the search box `Enter` opens the top result.

## Known follow-ups

None blocking. Future ideas:

- Exportable score sheet for the presenter.
