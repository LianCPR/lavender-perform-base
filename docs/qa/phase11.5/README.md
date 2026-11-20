# Phase 11.5 — material, lighting, refraction

Follow-up to the Liquid Glass pass: make the floating chrome read as a material
rather than a blurred box. No business logic, routes, screens or navigation
behaviour changed.

## What changed

- **Bevel refraction.** The rim is a scaled `backdrop-filter` layer, clipped to
  `bevelWidth` (5–6px on chrome, 2–3px on content glass). Scaling a
  backdrop-filter element resamples
  the backdrop, so content at the edge is magnified and shifted — the lens bend —
  with a lower blur and higher saturation than the body.
- **Body.** `contrast()` added to the blur; chrome blur 40 → 30px, saturation up,
  tint 0.34 → 0.20 (light) and 0.42 → 0.30 (dark), so colour survives.
- **Lighting.** Top bloom reduced (0.22/38% → 0.16/22% on the bar) so the rim, not
  a white haze, carries the light. Artwork wash lowered and given `tintOpacity`;
  the tab bar now picks up the playing cover at 0.55 strength.
- **Scroll state.** `ChromeScroll` publishes `offset / 96px` (24 steps) into an
  `Animated.Value`; chrome renders `settledTint` as an opacity, so the material
  gains body while content passes under it without re-running a blur.
- **Contact light.** Pointer enter / touch raises a low bloom from the same light
  source; reduced motion sets it instantly.
- **Selection rule.** The clear lens carries an 18 × 2px accent rule under the
  active label, so the current tab is a shape again without a filled capsule.
- **Label halo.** Stacked tab labels get a soft halo in the material's direction,
  which holds them over a dark cover without raising the glass tint.
- **Slow-device guard.** `(update: slow)` drops the bevel pass and keeps the body.
- **Tested scroll model.** Thresholds and settle maths moved to
  `motion/chromeScrollModel.ts` with seven Node tests; they caught a jitter bug
  that is now fixed by a 4px deadzone.

## Evidence (390 × 844, DPR 2, headless Chromium)

| File | Shows |
| --- | --- |
| `mobile-light-top.png` | Light theme at rest: bar and mini player over the top of Home |
| `mobile-light-settled.png` | Light theme, 500px scrolled: chrome settled over list content |
| `mobile-dark-settled.png` | Same state in dark: the material reads as smoked glass, not a grey box |
| `mobile-light-over-cover.png` | Light, chrome over a list card: colour and edges transmit through the material |
| `mobile-dark-over-cover.png` | Same state in dark |
| `zoom-chrome-over-cover.png` | 3× crop of the mini player and bar: bevel, rim light, transmitted colour |
| `tablet-light.png` | 834 × 1112: hybrid rail + floating player, same primitive |
| `desktop-light.png` | 1280 × 900: solid sidebar and player, no glass added |

Performance, same session, 1.5s of programmatic scrolling, A/B with every
`backdrop-filter` disabled:

| Run | Frames | Avg | p95 | > 20ms |
| --- | --- | --- | --- | --- |
| Glass on | 67 | 22.6ms | 50.0ms | 18 |
| Glass off | 87 | 17.4ms | 33.3ms | 5 |

Reduced motion (`emulateMedia({ reducedMotion: 'reduce' })`) renders and keeps the
tab lens placed correctly.

`npm test` now runs 45 tests (38 before this pass plus 7 for the scroll model),
all passing. `device-checklist.md` lists what still has to be verified on iOS,
Android and Safari — none of it was looked at on hardware here.

## Limits

Chromium only. No Safari, Firefox, iOS or Android build on this host, so the
native path (lighting, tint, settle — no bend) is type-checked, not seen. Nothing
here is per-pixel displacement: it is edge magnification plus a blur step, tuned
below the point where text behind the chrome distorts.
