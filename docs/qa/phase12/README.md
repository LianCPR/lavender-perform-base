# Phase 12 — Liquid Glass motion QA

All evidence here was produced from the real application, not from isolated demos.
Captured on 19 November 2026 at 390 × 844 (DSF 2) unless stated, over the Chrome
DevTools Protocol against the production web export.

## What is in this folder

### Videos — the three transitions requested, plus the reverse

| File | What it shows | Captured frames | Encoded at |
| --- | --- | ---: | ---: |
| `tab-morph.mp4` | Home → Browse → Search → Library → Home. The single lavender lens travels between slots | 107 | 28 fps |
| `open-now-playing.mp4` | Pressing the mini player, the cover parking on the slot, then flying into the hero | 57 | 36 fps |
| `press-mini-player.mp4` | A held touch on the mini player (deformation + energy) and the expansion that follows on release | 67 | 20 fps |
| `collapse-now-playing.mp4` | Back from Now Playing: the hero cover returns to the mini slot, then Home returns | 101 | 27 fps |

Frames come from a CDP screencast, deduplicated by identical paint, then encoded
at the measured frame rate. They are frame captures, not a phone screen
recording, so they show geometry and timing but not the feel of a real touch.

### Screenshots — four viewports, light and dark

`home-430x932-light.png`, `home-430x932-dark.png`, `home-408x844-*.png`,
`home-390x844-*.png`, `home-375x812-*.png` (eight files).

They confirm at every required width that the lens sits on the active slot, the
mini player and the bar keep their 8px separation, labels stay on one line and
there is no horizontal overflow in either scheme.

## Motion measurements

In-page `requestAnimationFrame` sampling, desktop CPU, no throttling:

| Action | Frames | p50 | p95 | Max | > 32ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tab travel (4 switches) | 187 | 17ms | 33ms | 133ms | 17 |
| Open Now Playing | 113 | 17ms | 17ms | 33ms | 1 |
| Collapse | 66 | 17ms | 67ms | 150ms | 8 |
| Press mini player | 97 | 17ms | 33ms | 33ms | 10 |

Lens travel is continuous (one rAF sample per frame, Home → Browse):
`0, 0.8, 7.2, 12.1, 20.2, 28.1, 36.3, 44.3, 50.1, 55.7, 59.4, 63.1, 67.2, 70.9,
73.9, 76.4, 79.1, 81, 82.5, 83.7` px — ~84px in ~330ms, easing out, no jump.

Cover flight transforms (translate x/y, scale) inside Now Playing: the cover sits
at `0/0/1` while the destination measures, then moves
`-151/367/0.171 → -139/339/0.235 → … → -6/15/0.965`, i.e. one continuous spring
toward `0/0/1`.

## Accessibility

- **Reduced motion**: with `prefers-reduced-motion: reduce` emulated, opening Now
  Playing produced **0** frames containing the flight overlay (46 samples, all
  null) and only 8 painted frames — navigation happened without any travel.
  The lens is likewise placed directly instead of travelling.
- Screen-reader labels: tabs expose index and count (`accessibleIndex`,
  `accessibleCount`), the mini player names the track and artist, controls keep
  their existing labels, and the glass surface exposes its pressed state as an
  accessibility value.
- Touch targets and focus rings are unchanged from Phase 11.
- **Not verified this phase**: reduced transparency (the glass token layer did not
  change in Phase 12) and a real screen reader pass.

## Regression results

Run against the live app with real interactions (a real Audius stream playing):

| Check | Result |
| --- | --- |
| Play / pause | Pass — transport label went `Pause → Play → Pause` on a real stream |
| Next track | Pass — `Xsetra - Fragments` → `Light the way (When there is no Sun)` from Now Playing |
| Queue | Pass — Up Next opened with 41 rows |
| Mini player + Now Playing | Pass — opened to `/now-playing`, returned to `/`, single mini player |
| Search | Partial — screen and input render and accept text; a results list was not asserted |
| Library | Pass — renders with import entry |
| Account | Pass — opens; no dialog role was present |
| Personalization | Not exercised in this phase |

## Limitations

- No iOS build/simulator on this Windows host: the native `BlurView` path and any
  `glassEffect` mapping are unverified visually.
- The destination hero measures ~370ms after the press, so the cover holds on the
  mini slot before flying. Visible in `open-now-playing.mp4`.
- Collapse has the worst pacing because Home remounts under the overlay.
- Press feedback was verified from frames (the card's squash/energy is subtle at
  this capture quality); it has not been judged by hand on a device.
