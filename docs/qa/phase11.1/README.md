# Phase 11.1 — glass foundation audit and repair

Captured 19 November 2026 from the production web export (`npm run build:web` →
`apps/web/dist`) served from the existing local SPA server on
`http://127.0.0.1:5055`, in the packaged Chromium preview at a 390 × 844 CSS
viewport. Player state was seeded (`lavender.player` → an Audius track) so the
mini player and tab bar appear, and the theme was switched through
`lavender.theme-mode`.

These captures show **web only**. Android and iOS were not run on this host; see
`docs/design-evolution.md` §11.4 for exactly what that leaves unverified.

## Index

| File | Viewport · theme | What it shows |
| --- | --- | --- |
| `after-390x844-dark.png` | 390 × 844 · dark | Home from the top: tab bar and mini player over the page and a cover row |
| `after-390x844-light-scrolled.png` | 390 × 844 · light | List rows and artwork scrolled under both surfaces — the fair test of background interaction |
| `after-390x844-dark-scrolled.png` | 390 × 844 · dark | Same, dark |

Before images for the same widths are `docs/qa/phase11/after-*` (that is, the
material this phase started from). They are not duplicated here.

## What changed in the pixels

Only the chrome blur radii moved: `navigation` 28 → 40px, `player` 26 → 38px,
`overlay` 30 → 40px, rim band 4 → 6px (5px for overlays). Content glass and every
gradient, tint, rim and shadow are unchanged.

The measurable difference is legibility through the material: in the Phase 11
captures the text `Blue Hour` could be read through the tab bar; at 40px the bar
resolves to a colour field with the list unreadable, while artwork still tints it
(pink under the dark player, lavender at the light player's leading edge).

## Checks run

| Check | Result |
| --- | --- |
| `npm run typecheck` (all workspaces) | pass |
| `eslint packages/ui/src packages/design-system/src` | pass |
| `npm run build:web` | pass |
| `npm test` (backend, providers, personalization) | 38 tests, 0 failures |
| Console on the rebuilt export | no errors or warnings |
| Network on the rebuilt export | no failed requests |
| `backdropBlur` attribute leaking to the DOM | 0 |

## Not verified

- Android: the `BlurTargetView` path is implemented against the installed
  `expo-blur` 58 API (Kotlin source and docs checked) but not run — no device or
  emulator here. Blur while scrolling, layout inside the target and the opaque
  target base all need hardware.
- iOS: no Xcode on this host; the `UIVisualEffectView` material is type-checked
  only.
- Reduced transparency and reduced motion were not re-toggled in this pass; their
  code paths did not change.
- No touch interaction was exercised in these captures — they are static states
  of the material, not a regression pass over playback or navigation.
