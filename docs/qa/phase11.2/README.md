# Phase 11.2 — advanced glass material and optics

Captured 19 November 2026 from the production web export (`npm run build:web` →
`apps/web/dist`), served locally, in headless Edge over CDP at exact CSS
viewports with `deviceScaleFactor: 2`. Player state was seeded
(`lavender.player` → `tr-soft-focus`) and the scheme was forced through
`lavender.theme-mode`; `prefers-color-scheme` was also emulated per run.

The packaged preview panel was not used: it reports a resized viewport but
captures its own 390px crop, which is why tablet and desktop evidence here comes
from the CDP harness instead.

## Index (before → after)

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 × 844 (mobile) | `before-mobile-light.png` → `after-mobile-light.png` | `before-mobile-dark.png` → `after-mobile-dark.png` |
| 834 × 1112 (tablet) | `before-tablet-light.png` → `after-tablet-light.png` | `before-tablet-dark.png` → `after-tablet-dark.png` |
| 1280 × 832 (desktop) | `before-desktop-light.png` → `after-desktop-light.png` | `before-desktop-dark.png` → `after-desktop-dark.png` |

`before-*` is the Phase 11.1 material; `after-*` is this phase. Each pair was
captured with the same seed and the same viewport, so the material is the only
intended difference.

## What to look for

- **Mobile bar:** the top edge is a single bright line that fades before the
  corners, with a 2px lip under it; the bottom carries a faint caustic. The body
  is neutral white with a coloured cast from the artwork, not a pink-to-green
  rainbow. Corners are slightly hotter than the edges.
- **Mobile player:** the artwork wash still leads at the left edge, but the rim
  now lights the top and both corners instead of outlining the whole tile.
- **Tablet rail:** lighter than the Phase 11.1 rail (the `clear` material), with
  the ambient wash visible through it. The mini player keeps chrome weight.
- **Desktop:** intentionally unchanged — flush sidebar, solid fields, solid
  player. No glass was added at ≥1024px.
- **Dark mode:** the rim is a restrained neutral reflection; the bar is smoked
  charcoal, not a glowing edge.

## Checks run

| Check | Result |
| --- | --- |
| `npm run typecheck` (all workspaces) | pass |
| `eslint .` | pass |
| `npm run build:web` | pass |
| `npm test` (backend, providers, personalization) | 38 tests, 0 failures |
| Six viewports × two schemes captured before and after | 12 images, all rendered content |

## Not verified

- No iOS or Android build on this host. Native optics use the same geometry with
  `LinearGradient`; the corner glint is a diagonal approximation there.
- No touch, playback, search or navigation regression pass was re-run in this
  phase — only the material changed, and the six captures exercise the real app
  rendering (seeded player, live catalog, live artwork).
- Reduced transparency and reduced motion were not re-toggled; their code paths
  did not change (the opaque fallback returns before any optics mount).
- Refraction on web is simulated with layered gradients and `backdrop-filter`.
  There is no pixel displacement, and none is claimed.
