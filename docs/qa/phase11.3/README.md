# Phase 11.3 — QA evidence

Captured 19 November 2026 from the static web export (`npm run build:web`) served
locally and driven through headless Chromium at **390 × 844 CSS px, DPR 2**
(`Emulation.setDeviceMetricsOverride`). The player was seeded with
`lavender.player` (`tr-soft-focus`) so the mini player exists, and the theme with
`lavender.theme-mode = system`.

| File | State |
| --- | --- |
| `after-mobile-light-expanded.png` | Light, top of the page: bar and full mini player at rest |
| `after-mobile-light-collapsed.png` | Light, after 1000px of downward scroll: bar hidden, player docked, seek line collapsed |
| `after-mobile-light-collapsed-bottom.png` | Same state, 390 × 204 crop of the bottom edge (scrim + dock geometry) |
| `after-mobile-light-restored.png` | Same page after scrolling back up 260px: chrome restored |
| `after-mobile-dark-restored.png` | Dark, restored |
| `after-mobile-dark-collapsed.png` | Dark, collapsed |
| `after-mobile-light-high-contrast.png` | `prefers-contrast: more`: opaque surface fallback |

Measured geometry (viewport 844px tall):

- expanded player title line: top **686**, player bottom **828** (16px inset);
- collapsed player title line: top **780** — 94px lower, i.e. the 76px dock plus
  the 18px seek row the compact state removes;
- tab bar at rest: top **768**, height **60** (68px bar inside its wrapper);
- native scroll offsets observed by the container: **0 → 1000 → 740**.

Not covered here: iOS, Android, Safari, and a physical device. See
`docs/design-evolution.md` §13.7.
