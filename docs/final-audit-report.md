# Final production audit — 27 November 2026

Scope: the whole Lavender Music workspace (web app, iOS app config, nine
packages, Supabase migrations). Everything below was executed against the real
running app (`http://127.0.0.1:8081`) or the real repository commands. Nothing
is reported as working because the code looked correct.

## Verdict

**Conditionally production-ready.** The local-first product (library, search,
Audius streaming, queue, playlists, favorites, listening history, profile,
dark-only design, responsive layouts) works and is verified end to end. The
account/sync surface cannot be verified in this environment because no Supabase
project is configured; it is intentionally gated behind a local-only state.

## Commands executed

| Command | Result |
| --- | --- |
| `npm run typecheck` | **Pass** after fix (all apps and packages) |
| `npm run lint` | **Pass** — 0 errors, 0 warnings after fix |
| `npm test` | **Pass — 45/45** (9 + 13 + 16 + 7 across four workspaces) |
| `npm run build:web` | **Pass** — static export, exit 0 |
| `npm run test:db` | **Pass** after repairing the local throwaway cluster — 5 migrations, seed, `RLS verification passed` |
| `npx expo-doctor` (iOS config) | Not run — no macOS/Xcode available |

## Fixed during this audit

1. **`packages/backend/src/database.types.ts`** — `ProfileRow` was missing
   `username`, `bio` and `visibility`, which the profile feature already writes.
   `npm run typecheck` failed in `@lavender/backend`, `@lavender/web` and
   `@lavender/ui`. Added the columns; typecheck now passes.
2. **`packages/ui/src/screens/ProfileScreen.tsx`** — unused `theme` variable in
   `Stat` produced the only lint warning. Removed.
3. **`packages/music-library/src/LibraryProvider.tsx`** — `recentTracks`
   resolved ids only against the merged catalog, which contains imported and
   *saved* online tracks but not cached-only provider tracks. Playing an Audius
   song therefore left Profile showing “Play something and your recent tracks
   will appear here” and `0 recent plays`. Recents now resolve through the same
   fallback as every other id lookup. Verified: after a real 36 s listen the
   Profile lists `lofi type beat · Audius` under Recently played.
4. **`README.md`** — the design principles still claimed “light appearance
   first”, contradicting the dark-only implementation. Corrected.
5. **`.local-pg/data`** (test-only cluster, not code) — the throwaway PostgreSQL
   data directory was corrupt (`could not open directory "pg_notify"`), so
   `npm run test:db` could not start. The stale directory was removed and the
   script re-initialised a clean cluster; migrations and RLS tests then passed.

## Verified behaviour (executed)

### Routes and navigation
`/`, `/browse`, `/search`, `/library`, `/playlists`, `/profile`, `/settings`,
`/account`, `/personalization`, `/design`, `/now-playing` all render. Each
sidebar destination was reached by a trusted mouse click and asserted on
`location.pathname`. `npm run build:web` exports an entry plus eight route
bundles.

### Search against a real provider
Typing `lofi` in the Search field returned **10 songs, 10 artists and 10
playlists from Audius**, with provider labels, real artwork, durations,
`Load more` and the attribution link. Result rows correctly say
`Nothing in your library matches “lofi”` for the local scope while online
results appear below.

### Playback with an authorized source
- Direct API check: `GET /v1/tracks/trending` → 200; the stream endpoint returned
  `302` to a signed creator node URL; fetching it returned `206`,
  `content-type: audio/mpeg`.
- In the app: clicking the streamable result `lofi type beat` started real audio.
  Elapsed time advanced **0:01 → 0:10** and, in a longer run, **0:03 → 0:36**
  while the Now Playing screen was open. Pause flipped the transport label to
  `Play`; shuffle flipped to `Shuffle on` / `Turn shuffle off`; repeat showed
  `Repeat all`; `Next track` advanced the queue.
- A non-streamable Audius track (`Stars In The Sky`) was refused with
  “Audius does not offer an authorized stream for this track.” and a Try again
  action. The app does not fake playback.

### Queue, playlists, favorites, history
- Queue: 10 entries rendered under Up Next with the current track highlighted and
  per-row move/remove controls.
- Playlists: `New playlist` → name `Audit Mix` → `Create` produced the playlist
  card, and it **survived a full page reload** (`lavender.library` storage).
- Favorites: the Now Playing heart switched to `Remove from favorites`; Profile
  reported `Favorites 1`.
- History: after a 36-second listen, Profile reported `Listens recorded 1` and
  `3 recent plays`, including the online track.

### Profile and authentication surface
The guest profile renders initials avatar, visibility, listening stats,
local-only notice and links to Account. Because no Supabase project is
configured, the app correctly shows “This build has no Supabase project
configured” instead of a broken form.

### Dark-only design and Liquid Glass
`ThemeProvider` forces `createTheme('dark')`, writes `color-scheme: dark` and
normalises any stored light/system choice to dark. Captures at 1440, 834 and 390
CSS pixels show one dark palette, glass mini player, glass tab bar and glass
cards throughout. No light surface was observed.

### Responsive layout
- 1440×900: flush sidebar, album grid, docked mini player bottom-right.
- 834×1112: icon rail, floating glass mini player.
- 390×844: compact header, floating tab bar, mini player stacked above it with a
  visible gap; Now Playing owns the screen with artwork, transport and queue.

No overlapping or clipped chrome was observed in these captures.

### Console and network
No application exceptions, no failed application requests. The only console
errors were third-party Audius artwork CDNs returning `502`, `503` and
`ERR_CONNECTION_REFUSED`; rows fall back to generated artwork, so the UI stays
intact.

### Database and security
`npm run test:db` applied all five migrations (including
`20261127100000_profile_fields.sql`) and the seed to a throwaway PostgreSQL
cluster, then ran the RLS assertions: `RLS verification passed`. Policies scope
every private table to `auth.uid()`, playlist tracks inherit ownership from their
playlist, catalog metadata is read-only, and `anon` is revoked from all tables.
No `service_role` key, JWT or API secret exists anywhere in the repository
(only anon public keys are read from `EXPO_PUBLIC_*`).

## Not verified (honest gaps)

- **Hosted accounts and sync:** no `EXPO_PUBLIC_SUPABASE_URL` /
  `EXPO_PUBLIC_SUPABASE_ANON_KEY` in this environment, so sign-up, sign-in,
  sign-out, session restore, password reset, profile save, background sync and
  two-account isolation were **not** exercised against Supabase. The code path
  is typed, guarded and covered by RLS tests, but live auth is unproven.
- **iOS app:** not built or run (needs macOS + Xcode).
- **Device file import:** the document picker flow was not exercised in this pass.
- **Taste profile with real data:** the audit browser profile had no qualifying
  history for the personalization screen; its empty state and recommendations
  rendered correctly, but a populated taste profile was not re-tested here.
- **Demo catalog audio:** demo tracks have no audio files by design and show the
  explicit no-audio state.
- Audius is the only enabled provider; four other sources require credentials or
  have no public API.

## Credentials or permissions required

- `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (anon key only —
  never the service-role key), optional `EXPO_PUBLIC_AUTH_REDIRECT_URL`.
- Audius needs none. Optional: `EXPO_PUBLIC_AUDIUS_API_BASE`,
  `EXPO_PUBLIC_ONLINE_MUSIC=off`.
- Supabase project needs the migrations applied and the auth redirect
  (`<origin>/account`) allowed.

## Production build

`npm run build:web` → **exit 0**. Static export in `apps/web/dist`: `index.html`,
`metadata.json`, assets and one bundle per route. TypeScript and ESLint are clean
on the whole workspace.

## Screenshots

- `docs/screenshots/audit-01-desktop-home.png` — Desktop Home.
- `docs/screenshots/audit-02-desktop-search-online.png` — real Audius results.
- `docs/screenshots/audit-04-desktop-now-playing.png` — Now Playing, 0:36 elapsed.
- `docs/screenshots/audit-05-desktop-profile.png` — Profile with favorites,
  history and online recents.
- `docs/screenshots/audit-07-desktop-playlists.png` — created playlist.
- `docs/screenshots/audit-13-mobile-home.png` — Mobile Home with mini player.
- `docs/screenshots/audit-14-mobile-now-playing.png` — Mobile Now Playing.
- `docs/screenshots/audit-15-tablet-home.png` — Tablet Home.
