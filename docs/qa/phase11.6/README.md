# Phase 11.6 — clean canvas, neon chrome

> Superseded: the Home phase changed the dark canvas from `#000000` to the
> neutral `#212121`, and the reference-correction phase removed the neon bar in
> favour of clear optical glass with a localized lens (see `docs/qa/home/README.md`
> and `docs/qa/liquid-glass/README.md`).

Two changes, both deliberate departures from the earlier neutral direction:

1. **The canvas is plain.** `background` is `#FFFFFF` light and `#000000` dark,
   and the two ambient accent washes behind `AppShell` are gone. Artwork is now
   the only colour on the page.
2. **The tab bar is neon.** A dark violet tube (`neonBody`) with a saturated
   `neon` ring, an outer glow and neon typography; the selected label, its icon
   and the 18 × 2px selection rule are `neonActive`/`neon`.

## Evidence

| File | What it shows |
| --- | --- |
| `mobile-light.png` | White canvas, neon bar at 390 × 844, light mode |
| `mobile-dark.png` | Black canvas, same bar in dark mode |
| `zoom-neon-bar.png` | 3× crop: body fill, ring, glow, selection rule |

## Checks run

- `npm run typecheck`, `eslint .`, `npm test` (45 tests), `npm run build:web`: all
  clean.
- Rendered in Chromium at 390 × 844 DPR 2/3 and read back: page background is
  `rgb(255,255,255)` in light mode, the bar renders its ring and glow.
- Not checked: Safari (a transparent/glowing element over a blurred backdrop is
  the risk), the native app (the outer glow uses a coloured shadow, which iOS
  honours and Android does not), and contrast measured against real artwork.

## Known rough edges

- In light mode the glow spills onto the bottom edge of the mini player, which is
  still white glass. Tinting the mini player toward `neonBody` would unify the two
  chrome surfaces; it was left alone because only the taskbar was requested.
- Android has no coloured shadow, so the bar there is the ring plus body only —
  it reads neon but does not glow.
- The neon body hides 80–78% of the backdrop, so scrolling under the bar now
  reads as "content passes behind a violet tube" rather than as clear glass.
