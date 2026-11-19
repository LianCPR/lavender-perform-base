# Design evolution — dual desktop and Liquid Glass experiences

Date: 18 November 2026

## 1. Objective

Evolve Lavender Music without forking the product:

- **Desktop web (≥ 1024px):** a minimal, near-white, premium music workspace.
- **Tablet (768–1023px):** a hybrid with a floating glass rail and roomier content.
- **Phone (< 768px):** an Apple iOS 26-inspired Liquid Glass experience with
  floating navigation, layered translucency, optical depth and fluid controls.

Authentication, routing, playback, queue, playlists, library, search, metadata,
personalization and provider integrations remain shared. No business logic was
duplicated for presentation.

## 2. Apple research used

The implementation follows Apple's published design material rather than generic
CSS glassmorphism:

- [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
- [Liquid Glass overview](https://developer.apple.com/documentation/technologyoverviews/liquid-glass)
- [HIG — Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Applying Liquid Glass to custom views](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)
- [`glassEffect(_:in:)`](https://developer.apple.com/documentation/swiftui/view/glasseffect(_:in:))
- [Meet Liquid Glass — WWDC25 219](https://developer.apple.com/videos/play/wwdc2025/219/)
- [Build a SwiftUI app with the new design — WWDC25 323](https://developer.apple.com/videos/play/wwdc2025/323/)
- [Build a UIKit app with the new design — WWDC25 284](https://developer.apple.com/videos/play/wwdc2025/284/)
- [Get to know the new design system — WWDC25 356](https://developer.apple.com/videos/play/wwdc2025/356/)
- [Apple design resources](https://developer.apple.com/design/human-interface-guidelines)
- [Landmarks sample](https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass)

Principles extracted and applied:

1. Liquid Glass is a **functional layer** for controls and navigation, not a
   texture for content cards, lists, album grids or page backgrounds.
2. Lensing, specular light, shadow, edge refraction and adaptive tint work as one
   material system; they are not separate decorative effects.
3. Larger functional surfaces need a more defined material than small ones;
   navigation and the player therefore use a stronger tint than chips/fields.
4. Glass should pick up the color and luminance of the content beneath it. The
   mini player samples the current artwork palette, at low alpha.
5. Avoid stacking glass layers. Content sits under chrome; sheets are the only
   glass-over-glass context.
6. Typography and controls must remain legible over arbitrary artwork. Material
   opacity is deliberately higher than a showroom glassmorphism demo.
7. Reduced transparency makes materials opaque/frosted; increased contrast
   strengthens edges; reduced motion removes elastic and reflection motion.
8. Fewer, better effects beat many filters. One backdrop filter per material,
   no looping GPU animation, no filter on scrolling content.

A web app cannot use Apple's private rendering engine. The web implementation
therefore approximates lensing with layered gradients, directional edge lighting
and inset shadows; it does not claim pixel parity with native iOS. Native iOS
should use `glassEffect` and system materials where available.

## 3. Screen audit before implementation

| Route | Existing composition | Change required |
| --- | --- | --- |
| `/` Home | Featured hero, online sections, history, recommendations, playlists | Desktop solid hero/player; phone glass chrome and artwork tint |
| `/browse` | Featured discovery, genres, moods, new releases | Keep content cards solid; desktop shell flush |
| `/search` | Glass search field, filters, recents, categories | Solid desktop field; defined glass field on phone |
| `/library` | Filters, playlist grid, recently added, imported music | Shared content; responsive chrome only |
| `/now-playing` | Full artwork, transport, seek, queue, lyrics | Suppress duplicate mini player; keep tab bar off the transport row |
| `/account` | Guest/account state, personalization link | No false active tab |
| `/personalization` | Taste profile, history, privacy | No false active tab; compact history remains date-only |
| `/design` | Token and component showcase | Reflect new materials and appearances |

Reusable chrome audited: `AppShell`, `GlassNavigation`, `NavigationItem`,
`GlassTabBar`, `GlassMiniPlayer`, `SearchBar`, `ThemeControl`, `GlassSurface`,
`GlassButton`, `Screen`. Content components (`Surface`, cards, rows, grids)
remain solid in both experiences.

## 4. Implemented design foundation

### 4.1 Material and accessibility

`GlassSurface` now provides one material implementation with:

- platform backdrop blur, saturation and a small brightness correction;
- a translucent material tint;
- a four-sided optical rim (bright top/left, shaded bottom/right, inner bottom
  depth) layered as inset shadows;
- top sheen and a diagonal refraction band;
- optional `tintColor` ambient wash from content (8.5% light / 12% dark);
- an opaque fallback when `prefers-reduced-transparency` /
  `AccessibilityInfo.isReduceTransparencyEnabled()` is active;
- the existing reduced-motion suppressible specular sweep.

`ThemeProvider` exposes `useReducedTransparency()` alongside
`useReducedMotion()`. The fallback keeps the border, radius and elevation but
removes blur and every decorative sheen, so navigation labels and player text no
longer depend on the background.

### 4.2 Desktop appearance

- `GlassNavigation appearance="minimal"`: flush `backgroundElevated` sidebar,
  right hairline border, 44px rows, 22px icons, quiet accent capsule and a 2px
  accent indicator. No blur, shadow or floating gutter.
- `GlassMiniPlayer appearance="minimal"`: solid `surface` panel, hairline
  border, medium elevation.
- `SearchBar`: solid white field with hairline border and focus border.
- `ThemeControl`: solid segmented control.
- Content remains near-white; lavender appears in active navigation, one hero
  wash, play actions, progress and favorites.

### 4.3 Tablet appearance

- 84px floating glass rail with collapsed icons.
- No header; content gains vertical space.
- 3-column grids, 132–148px featured artwork, facts column deferred until the
  card is genuinely wide.
- Glass mini player remains floating bottom-right with an artwork wash.

### 4.4 Phone appearance

- Floating glass tab bar, 68px, pill geometry, adaptive 66% / 70% material tint,
  12px above the safe area and 8px below the mini player.
- Floating glass mini player above the tab bar; artwork palette wash at low
  alpha; 26px active navigation icons; active capsule.
- Solid content surfaces keep album lists and metadata readable.
- `/now-playing` no longer renders a second mini player over its transport row;
  on phones the tab bar is hidden there too, so the full-screen player's
  transport row owns the bottom of the screen.
- The shell reserves bottom clearance for both floating surfaces; the mini
  player sits 8px above the tab bar.

## 5. Shared application logic

No provider, route, player method, library selector or sync path changed.
`AppShell` still composes the same `PlayerProvider`, `LibraryProvider` and
`NavigationThemeProvider`; it only selects a presentation appearance from the
existing `useBreakpoint()` tier. Desktop/tablet/phone use the same mini player
component, the same navigation item model and the same `GlassSurface` primitive.

## 6. Verification

Automated, run at repository root on 18 November 2026:

| Command | Result |
| --- | --- |
| `npm run typecheck` | Pass (all workspaces) |
| `npm run lint` | Pass (no warnings/errors) |
| `npm run build:web` | Pass (static export) |

Browser checks in the packaged Chromium preview against the live dev server:

| Viewport | Layout tier | Overflow | Result |
| --- | --- | --- | --- |
| 1440×900 | wide, flush sidebar | none | Desktop home, search and now-playing inspected |
| 1280×800 | expanded, flush sidebar | none | Shell, sidebar footer and content bounds checked |
| 1024×768 | expanded, no facts column | none | Featured card 708px inside 1024px with 32px gutters |
| 768×1024 | medium, glass rail | none | Featured card ends at 744px; rail + content fit |
| 430×932 | compact, tab bar | none | Featured card 398px; tab bar present |
| 390×844 | compact, tab bar | none | Home, search, library, account, browse, personalization, now-playing inspected |
| 375×812 | compact, tab bar | none | Hero 343px; four tabs; no horizontal overflow |
| 320×800 | compact, tab bar | none | Every route inspected; hero actions full width; now-playing transport clears the bottom edge |

Additional browser findings and fixes:

- Compact `/now-playing` had the mini player covering its own controls; the
  shell now suppresses the mini player on that route.
- Search fields over a white page had almost no visible edge; the phone field
  now has a restrained accent tint and a stronger border.
- Account/personalization/design routes incorrectly highlighted Home in the tab
  bar; unmatched routes now leave every tab unselected.
- Phone tab-bar opacity was raised so labels stay legible over busy artwork;
  the material remains translucent and still shows the content beneath.
- At 320px the featured hero's text column collapsed to roughly 160px, so the
  metadata ellipsised to “10 …” and the Play control was squeezed into a narrow
  column beside the cover. Compact heroes now use an 88px cover, a full-width
  action row with 44px icon targets, and a single `artist · year` line below
  360px (the track count stays available in album details).
- The compact Now Playing transport needed 288px inside a 272px column at
  320px, pushing shuffle/repeat to the screen edges. Compact now uses 8px gaps
  and a 60px play button, and the screen drops the 240px chrome clearance since
  its tab bar is hidden.
- The floating mini player sat only 4px above the tab bar at every phone width;
  it now clears it by 8px.
- Dark mode was inspected on Home and Now Playing; light mode on all checked
  screens. Theme preference was restored to Light after QA.

## 7. Phase 2 — visual fidelity refinement (18 November 2026)

Phase 2 kept every provider, route, screen and interaction but rebalanced the
material system and the floating chrome. The full before/after set lives in
`docs/qa/phase2/`.

### 7.1 Material rebalance

| Token | Before | After | Why |
| --- | --- | --- | --- |
| `navigation` blur / intensity | 44px / 72 | 30px / 62 | Less milky backdrop; tint carries contrast |
| `player` blur / intensity | 38px / 70 | 26px / 58 | Artwork shows through the player |
| `regular` / `thick` blur | 26 / 36px | 20 / 28px | Chrome and content glass stay distinct without heavy blur |
| Navigation tint | 72% / 74% | 66% / 70% | Calmer fill, still legible |
| Player tint | 60% / 66% | 54% / 62% | More artwork interaction |
| Chrome border | 0.22–0.23 alpha | 0.11–0.12 | Removes the painted grey outline |
| Top specular rim | 52% white | 40% white (14% dark) | A highlight, not a white stroke |
| Backdrop saturation | 168% | 138% | No neon color cast |

Removed entirely: the full-surface diagonal refraction band, the bright white
lower haze, and the pointer light sweep on navigation/player surfaces (it now
belongs only to small interactive glass). A restrained vertical material
gradient replaced the diagonal band, and the artwork tint moved from 8.5% / 12%
to 13% / 16%.

### 7.2 Navigation and player

- Tab bar: 12px above the safe area, 60px targets, cross-fading tinted lens
  capsule with a hairline specular rim, pressed scale 0.94. Labels keep 11px but
  use neutral tracking.
- Mini player: 44px play control, stronger artwork tint, shared 8px gap above
  the tab bar, and one glass layer only.
- Now Playing on phones: subtitle removed and cover capped at 260px so the
  Up Next / Lyrics panel is visible on first paint; the tab bar is hidden on this
  route (the screen provides “Back to Home”) so the transport row never sits
  under chrome.
- Desktop: kept solid near-white chrome and removed the extra left accent bar in
  sidebar/rail rows; the selected capsule and accent label remain the only cue.

### 7.3 Visual QA

Headless Edge (CDP) captured true full-width images because the packaged preview
panel renders a 390px crop. Each size was checked light/dark where applicable:

| Viewport | Tier | Result |
| --- | --- | --- |
| 1440×900 | wide, minimal sidebar | Home, Search, Now Playing, light + dark |
| 1024×768 | expanded, minimal sidebar | Home light + dark |
| 768×1024 | medium, glass rail | Home + playing mini player, light + dark |
| 430×932 | compact | Home light + dark |
| 390×844 | compact | Home, Browse, Search, Library, Account, Personalization, Now Playing; light + dark |
| 375×812 | compact | Home light + dark |

No horizontal page overflow (`scrollWidth === innerWidth`) at any checked size.
The mini player and tab bar no longer cover transport or tab controls.

### 7.4 Regression smoke test (live app, 390×844)

| Flow | Result |
| --- | --- |
| Play / pause via mini player | Pass — pause state, resume, no error |
| Track switching (hero, playlist, track row) | Pass — mini player and Now Playing update |
| Queue panel | Pass — 4-track queue renders; selecting a row changes the current track |
| Mini player | Pass — opens Now Playing, compact hides skip/favorite, 44px play |
| Now Playing | Pass — transport, seek, volume, queue/lyrics tabs, no tab-bar overlap |
| Navigation | Pass — Search and Library tabs, Account and Personalization links |
| Search | Pass — typed “aurora”, Songs/Albums/Artists/Playlists returned |
| Library / Account / Personalization | Pass — render, guest state and controls intact |

Provider tracks without an authorized stream still report the existing provider
message (“Audius does not offer an authorized stream”); demo tracks without audio
still report “This demo track has no audio file”. Neither is a regression.

### 7.5 Accessibility

- Reduced transparency, emulated through CDP: `prefers-reduced-transparency:
  reduce` matched and the page rendered **zero** elements with a backdrop filter;
  floating chrome became opaque with the strong border and no sheen.
- Reduced motion, emulated through CDP: `prefers-reduced-motion: reduce` matched,
  the glass transition computed to `0s`, and the specular sweep is not rendered.
- Native Reduce Transparency / Reduce Motion could not be exercised on this
  Windows host (no iOS device or simulator).

## 8. Phase 11 — true material refinement (18 November 2026)

Phase 2 calmed the glass but left it looking like a translucent grey container.
Phase 11 rebuilds the material itself. No player, navigation, data or provider
code changed. Evidence: `docs/qa/phase11/`.

### 8.1 What was actually wrong

Phase 2 lowered blur and tint, but the *structure* was still a single
`backdrop-filter` plus a uniform border, so:

- the navigation fill (66% white) was the dominant layer over a `#FAFAFA` page,
  which is why the bar read as a grey slab rather than as glass;
- the edge was one 1px inset highlight on all four sides — a painted outline, not
  a bevel that responds to the background;
- the artwork wash was a single 13% diagonal gradient, effectively invisible
  against a light surface;
- there was one soft shadow, so the surface looked pasted on rather than
  floating;
- nothing made the edge optically different from the body, which is the cue
  people actually read as “glass”.

### 8.2 The material now

| Token | Phase 2 | Phase 11 | Why |
| --- | --- | --- | --- |
| Navigation tint | 66% / 70% | **32% / 44%** | The fill is no longer the legibility mechanism |
| Player tint | 54% / 62% | **28% / 40%** | Artwork colour reaches the surface |
| Navigation blur / intensity | 30px / 62 | 28px / 62 | Body still diffuses content into colour, not readable text |
| Player blur / intensity | 26px / 58 | 26px / 60 | Unchanged radius, more body |
| Content glass blur | 20 / 28px | **16 / 20px** | Small controls stay crisp |
| Backdrop saturation | 138% flat | **165–220% body, 215–245% rim** | Colour survives the blur instead of turning grey |
| Rim band | none | **6–12px at 4px blur** | The thin edge transmits a clearer, more chromatic image |
| Edge light | one 0.40 / 0.14 inset | `rimLight` 0.56–0.68 light · 0.24–0.30 dark, plus `caustic` | Directional bevel + light through the bottom edge |
| Artwork wash | one diagonal 13% / 16% | **two radials, 24% / 7% light, 26% / 13% dark** | Cover colour at the leading edge, lighter tone at the far corner |
| Shadow | one 8–10px ambient | **ambient + 1px contact + lower inner bevel** | Floats above content instead of sitting on it |

Layer order (paint order) is documented in `docs/design-system.md` §4.2:
refraction band → body → tint → specular bloom → thickness ramp → artwork washes
→ optical edge → shadows.

Two surfaces, two jobs: the tab bar is a full pill with the widest refraction
band (12px) and the softest bloom; the mini player is a tighter tile (11px band)
with the strongest artwork wash and a bevel on its play control, so it reads as a
separate piece of glass rather than part of one bottom overlay.

The web mask approach was removed. Chromium/RN Web dropped `mask-composite`, and
the inset body already forms the band, so the implementation no longer depends on
an unsupported property and behaves identically in every browser.

### 8.3 QA and measurements

All four required widths were captured in light and dark, plus scrolled states
where artwork sits under the chrome, Now Playing, and the two accessibility
modes. See `docs/qa/phase11/README.md` for the full index.

| Check | Result |
| --- | --- |
| 430 × 932, 408 × 844, 390 × 844, 375 × 812 | Captured light + dark; labels on one line, no clipping, no horizontal overflow |
| Background interaction | Artwork colour visible through both surfaces at every width |
| Overlapping surfaces | 8px gap preserved; bar never covers the player, player never covers transport |
| Reduced transparency | **0** backdrop-filter layers; opaque fallback with strong border |
| Reduced motion | **0s** transition on all 37 glass roots; **0** sweep layers |
| Text contrast | Labels remain dark-on-light in light mode at every captured size |
| Typecheck / build | `npm run typecheck` and `npm run build:web` pass |

### 8.4 Native and web are different materials

iOS renders Liquid Glass with `glassEffect`, which lenses the backdrop per
pixel. This app uses `expo-blur` (`UIVisualEffectView`) natively and layered
`backdrop-filter` on web. Neither is `glassEffect`: the native side is a system
*standard material* with the design's layers painted on top, and the web side is
a two-layer approximation with a clearer, more saturated rim band instead of true
displacement. Both are documented as such in `docs/design-system.md` and
`docs/qa/phase11/README.md`; neither is described as authentic Liquid Glass.

## 9. Phase 12 — motion system (19 November 2026)

Phase 11 fixed what the glass *is*; Phase 12 makes it *move*. No playback,
routing, data or provider code changed. Evidence: `docs/qa/phase12/`
(frame-by-frame captures, four videos, eight screenshots).

### 9.1 Apple references, and what each one actually changed

| Reference | Principle taken | Where it lands |
| --- | --- | --- |
| WWDC25 219, *Meet Liquid Glass* | The material reacts as one optical body: shape, light and depth answer together | `useGlassPress` drives squash, lift and a specular “energy” overlay from one value |
| *Adopting Liquid Glass*, HIG Materials | Glass belongs to the layer it floats on and shares one light source | Floating bar + mini player keep the existing shared rim/bloom; press only intensifies it |
| `glassEffect(_:in:)`, `Glass.interactive(_:)` | Interactivity is a *state of the material*, not a hover colour | The pressed surface re-lights its rim and caustic instead of changing background colour |
| `GlassEffectContainer` | Nearby glass shapes blend into one another | One shared selection lens inside the bar, not four independent capsules |
| `glassEffectID` + `glassEffectTransition(.matchedGeometry)` | Related shapes morph through real geometry | The artwork flight, built from measured window rectangles (RN has no shared-element API) |
| `glassEffectTransition(.materialize)` | A surface forms by geometry, with its content arriving after | Sheets, the queue panel and the Now Playing route: scale + rise + scrim, never an ancestor opacity fade |
| *SwiftUI animations*, *controlling timing* | Springs for touch, long curves for geometry, overshoot clamped | `spring.press` / `spring.settle` / `spring.travel` / `spring.expand` |
| *PhaseAnimator* | Multi-phase looping animation | Deliberately unused: nothing in a music UI should loop on its own |
| `UIGlassEffect`, WWDC25 284/323 | Native lensing and container APIs | Documented as the native path only; this build renders glass with `BlurView` on iOS and layered CSS on web, so it cannot call them |
| HIG Motion | Brief, precise, purpose-driven, optional, cancelable | Every transition is interruptible; repeat taps are ignored, unmount cancels the flight |

### 9.2 Before this phase

- Each tab item animated its **own** capsule, then the old one disappeared: four
  unrelated animations, no travelling shape.
- The mini player only had a `pressedScale` (a shrunken card), with no material
  response, and no relationship to Now Playing: `router.push` with a generic
  stack transition.
- Sheets used `animationType="fade"` — a backdrop dimming, not a surface forming.
- Durations were literals (180/220/320ms) sprinkled per component with one easing;
  there was no press/release distinction and no geometry transition anywhere.

### 9.3 The motion architecture

`packages/design-system/src/tokens/motion.ts` now separates **interaction
classes** from **physical springs**, and adds glass press constants:

| Class | Value | Use |
| --- | ---: | --- |
| `press` | 140ms | first response to touch |
| `release` | 280ms | settling after release, artwork swap |
| `tab` | 320ms | selection travel |
| `morph` | 420ms | collapse, panel chrome |
| `expand` | 520ms | mini player → Now Playing |
| `menu` | 300ms | menus and popovers |
| `page` | 320ms | route changes |

Springs: `press {26, 360, .6}`, `settle {24, 220, .85}`, `travel {30, 200, 1}`,
`expand {34, 180, 1}`. Glass: `glassPressedScale 0.985`,
`glassSquash {1.008 / 0.982}`, `glassLift 1px`, `glassEnergy 1.45`.

Every value above is consumed from the token file; `NowPlayingTransition` imports
`motion.spring.expand` and `motion.morph` rather than carrying its own numbers.

### 9.4 Bottom navigation: one travelling lens

The bar measures each slot (`onLayout`) and keeps **one** `Animated.Value` that
translates a single lens element to the active slot. Selection therefore travels
as a continuous shape instead of cross-fading; a short `scaleX` swell (1 → 1.05)
gives the lens a liquid give as it lands. Icons grow 0.96 → 1.06 and labels fade
with selection, so nothing else in the bar moves. A second, separate touch lens
(white, 42% light / 7.5% dark) appears under the finger on press and settles with
`spring.settle`, so contact feedback and selection are never confused. Reduced
motion sets the lens position directly.

Measured lens offset (one rAF sample per frame while moving from Home to Browse):
`0, 0.8, 7.2, 12.1, 20.2, 28.1, 36.3, 44.3, 50.1, 55.7, 59.4, 63.1, 67.2, 70.9,
73.9, 76.4, 79.1, 81, 82.5, 83.7` px — a continuous, decelerating travel of
~84px in ~20 frames (≈330ms), i.e. the token duration, with no jump.

### 9.5 Mini player → Now Playing

There is no shared-element API in expo-router/React Navigation, so this is
implemented as measured shared geometry and described that way:

1. On press, the mini artwork's window rectangle is the **origin**.
2. The expanded cover flight is a single overlay artwork parked on that
   rectangle, with `translate + uniform scale` only — the cover never distorts and
   the motion stays compositor-friendly.
3. The border radius is divided by the scale at each end (`9 / scale → 18`) so the
   corner looks identical while the square grows.
4. When Now Playing lays out, its hero measures itself; the overlay retargets and
   springs to it (`spring.expand`), while the hero stays hidden until touchdown.
   Parking the cover on the mini slot first is what prevents the artwork from
   being missing at both ends between the press and the measurement.
5. Collapse is the exact reverse (`motion.morph`), and only navigates back after
   the cover has landed on the mini slot, so the mini player is not duplicated.

The track title, controls and queue materialize underneath during the flight, so
the transition says “same track, larger surface” rather than “new screen”.

### 9.6 Materialization, queue and sheets

The sheet no longer fades. The panel rises 12px and scales 0.965 → 1 on
`easingBezier.materialize` while the scrim fades independently. The panel is
deliberately **not** faded as a whole: `opacity < 1` on an ancestor destroys
`backdrop-filter` on web and flickers a `UIVisualEffectView` on iOS, so the
surface forms by geometry instead. The queue/lyrics panel inside Now Playing uses
the same idea at a smaller scale (8px rise, 0.99 → 1) and the route itself uses a
short fade so it does not slide out from under the artwork flight.

### 9.7 Track changes

The mini artwork cross-fades (0.4 → 1) and settles from 1.04 while the title
swaps in place; both text lines are single-line, so no layout jumps. Nothing
blocks the transport, and the swap runs on `release` (280ms).

### 9.8 Measurements

Captured with headless Chromium at 390 × 844 (DSF 2) over CDP: screencast frames
for the videos, plus in-page `requestAnimationFrame` sampling for pacing.

| Action | Frames | p50 | p95 | Max | Frames > 32ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tab travel (4 switches) | 187 | 17ms | 33ms | 133ms | 17 |
| Open Now Playing | 113 | 17ms | 17ms | 33ms | 1 |
| Collapse to mini player | 66 | 17ms | 67ms | 150ms | 8 |
| Press mini player | 97 | 17ms | 33ms | 33ms | 10 |

The expansion flight itself is smooth (1 long frame in ~2s); the long frames sit
at the *state changes* — mounting the destination screen and remounting Home
under the overlay at the end of the collapse. That is content mount cost, not
transform cost, and it is the main open performance item.

### 9.9 Native versus web

| | Native (RN, iOS) | Web |
| --- | --- | --- |
| Material | `BlurView` (`UIVisualEffectView`) + painted layers | two-layer `backdrop-filter` + gradients |
| Shared geometry | same measured-overlay technique (no `matchedGeometryTransition` in RN) | measured overlay |
| Transform driver | native driver for press/tab/scaleX | JS style updates (web only) |
| Radius animation | JS driver, because `borderRadius` is not native-animatable | same |
| System APIs | `glassEffect` / `UIGlassEffect` are **not** used: they are SwiftUI/UIKit-only and this app's native layer is React Native | n/a |

Neither side is claimed to be Apple's Liquid Glass renderer; both reproduce the
motion language on top of a different material implementation.

## 10. Known limitations

- iOS was not built or run on this Windows host (no Xcode/simulator). The native
  `BlurView` fork compiles but was not visually verified against iOS 26.
- The web approximation uses layered gradients and backdrop blur, not SVG
  displacement maps. True per-pixel refraction remains native-only.
- Reduced transparency is implemented and type-checked but could not be toggled
  through the packaged browser's emulation; it should be verified once in macOS
  System Settings → Accessibility → Display → Reduce transparency and on iOS.
- The preview surface captured a narrower crop than the emulated desktop width
  in some sessions; desktop right-edge geometry was therefore also checked via
  DOM bounds (`scrollWidth`, card and facts-column rectangles), not only pixels.
- No audio playback verification was repeated in this design phase; no player
  engine code changed.

Phase 12 adds these:

- The Now Playing destination measures itself ~370ms after the press on this
  build (route mount cost), so the cover holds on the mini slot before it flies.
  It reads as a deliberate hold, but it is longer than a native morph.
- The collapse is the least smooth step (p95 67ms, max 150ms) because Home is
  remounting underneath the overlay.
- The flight animates `borderRadius`, which forces the JS driver on native; the
  transforms themselves are transform-only.
- Scroll auto-minimisation of the bottom bar was intentionally **not**
  implemented: it would compete with the tab lens and the mini player for the same
  gesture, so the floating relationship is preserved statically instead.
- Press feedback and the three required transitions were verified from captured
  frames and rAF sampling in headless Chromium, not on a physical phone; the
  tactile quality still needs one pass on device.
- Reduced transparency was not re-toggled in this phase (the glass token layer did
  not change); reduced motion **was** re-verified (see the Phase 12 QA index).
