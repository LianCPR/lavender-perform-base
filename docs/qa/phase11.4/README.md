# Phase 11.4 — clear tab selection

Follow-up to the Liquid Glass pass, requested after review: the selected tab must
be transparent rather than a lavender capsule, and tapping a tab must not leave a
violet outline on it.

## Change

- `GlassTabBar`: the travelling selection lens has `backgroundColor: 'transparent'`
  and no border; only the white sheen gradient remains. The active icon and bold
  label (`navActiveText`) carry the selection.
- `Interactive`: the inset `focusRing` is drawn only for keyboard focus
  (`:focus-visible` on web). Pointer presses focus the element too, so they used
  to leave the ring on the tapped control.

## Evidence

`tab-active-clear.png` — 390 × 844, DPR 2, light theme, Home tapped. Measured in
the same page: lens `background-color: rgba(0, 0, 0, 0)`, `border-top-width: 0px`,
and no 2px ring node under the selected tab. Pressing `Tab` still draws the ring
(`rgb(167, 129, 154)`) on every tab and button it reaches.

## Limits

Headless Chromium only. No iOS or Android build and no Safari on this host, so the
native tab bar (same component, same props) was type-checked, not seen. The lens
motion is unchanged and was not re-measured.
