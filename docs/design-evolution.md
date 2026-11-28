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

iOS 26 renders Liquid Glass with `glassEffect`, which lenses the backdrop per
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
  implemented in this phase: it would have competed with the tab lens and the mini
  player for the same gesture, so the floating relationship was preserved
  statically. Phase 11.3 (below) added it as a shell-level state instead of a
  gesture, because the brief requires it.
- Press feedback and the three required transitions were verified from captured
  frames and rAF sampling in headless Chromium, not on a physical phone; the
  tactile quality still needs one pass on device.
- Reduced transparency was not re-toggled in this phase (the glass token layer did
  not change); reduced motion **was** re-verified (see the Phase 12 QA index).

## 11. Phase 11.1 — glass foundation repair (19 November 2026)

An audit of the Phase 11 foundation rather than a new design pass. No playback,
routing, data or layout behaviour changed; the responsive tiers, tokens and
component APIs are the same. Evidence: `docs/qa/phase11.1/`.

### 11.1 Root causes

| # | Root cause | Consequence |
| --- | --- | --- |
| 1 | `expo-blur` 58 defaults `blurMethod` to `'none'`, and `GlassSurface` never passed it | **Android rendered no blur at all.** Every surface was an empty `BlurView` plus painted tint, sheen and bevel — 100% paint, no material |
| 2 | `dimezisBlurView` also requires a `blurTarget` ref; nothing in the tree mounted a `BlurTargetView` | Even with the method set, the native layer falls back to `none` and warns. Android had no backdrop to sample |
| 3 | Chrome body blur was 26–28px | Text scrolling under the tab bar and mini player stayed **readable** through them (`Blue Hour` under the bar in the Phase 11 captures). The glass read as a translucent wash, not a material |
| 4 | `borderRadius` was only on the rounded parent | `expo-blur` clips the native layer with the radii passed to `BlurView` itself; Android blur corners could be square |
| 5 | `intensity` was documented as one 0–100 number | It means three different things: an iOS material fraction, an Android dp radius (÷4), and nothing on web. The token hierarchy was right; the units were undocumented |

### 11.2 What changed, per platform

**Android — blur now exists.** `AppShell` wraps the route content in one
`BlurTargetView` (`GlassBlurContent`, `packages/ui/src/GlassBlurTarget.tsx`),
whose ref lives in a module-level store (`glassBlurTarget`, the same pattern as
the Now Playing transition). Floating chrome opts in with
`backdropBlur` (`GlassTabBar`, `GlassMiniPlayer`); `GlassSurface` then passes
`blurMethod="dimezisBlurViewSdk31Plus"` and the target. Design decisions that
come from the native API:

- **One target, not one per surface** — a frame costs one capture.
- **Chrome lives outside the target.** A `BlurView` inside its own target would
  be captured into its own backdrop, so content-level glass (chips, fields, icon
  buttons), the tablet rail and modal overlays keep the tint-only material.
- **The target has an opaque base** (`theme.colors.background`). Route content is
  mostly transparent, and transparent pixels come back as a transparent blur —
  i.e. sharp content showing through the bar.
- **`sdk31Plus`, not `dimezisBlurView`.** RenderNode blur (Android 12+) is the
  efficient path; Android 11 and older keep the documented tint fallback instead
  of the RenderScript penalty.
- Modal overlays (`Sheet`, track options) stay tint-only: on Android they render
  in a separate dialog window, and their backdrop is the page behind that window.

**iOS — audited, deliberately unchanged.** `BlurView` is a
`UIVisualEffectView` whose `intensity` is the `fractionComplete` of a linear
`UIViewPropertyAnimator` (so `62` = 62% of a system material) and whose `tint`
maps to `UIBlurEffect.Style`. It is a real system material, but not
`UIGlassEffect`: no lensing, no displacement. `expo-glass-effect` 58.0.5 is the
only route to true iOS 26 glass in this stack (present in `node_modules` as a
transitive dependency of `expo-router`, iOS-only, works in Expo Go on iOS 26). It
was **not** adopted in this pass: it needs a native build to verify, and our own
body tint, bloom and bevel would double-treat a material that already renders
its own light. The fallback path is unchanged and covered: iOS 16.4+ (SDK 58's
minimum) gets `BlurView`; iOS 26 gets the refreshed system material; reduced
transparency gets the opaque panel.

**Web — the layer stack is unchanged; chrome now blurs like chrome.**
`navigation` 28 → 40px, `player` 26 → 38px, `overlay` 30 → 40px, with the rim
band raised from 4 → 6px (5px for overlays) so the edge stays optically thinner
than the body. Content glass (12–20px) is untouched: chips and fields sit over
small, local backdrops and were already correct. The two-layer `backdrop-filter`
approximation, the paint order and every gradient are exactly as Phase 11
verified them; only the blur radii moved.

### 11.3 Verification actually performed

| Check | Result |
| --- | --- |
| `npm run typecheck` (all 11 workspaces) | pass |
| `eslint packages/ui/src packages/design-system/src` | pass, no warnings |
| `npm run build:web` (`expo export --platform web`) | pass |
| `npm test` — backend, providers, personalization | **38 tests, 0 failures** |
| 390×844 dark, top of Home | captured |
| 390×844 light, scrolled under chrome | captured |
| 390×844 dark, scrolled under chrome | captured |
| Console + network on the rebuilt export | no console errors; no failed requests |
| `backdropBlur` leaking to the DOM | 0 elements (web variant destructures it) |

What the captures show: at 40px the tab bar and the mini player no longer let
list text read through them in either scheme, while artwork still colours the
material — e.g. the pink cover under the dark player, the lavender wash at the
light player's leading edge.

### 11.4 What this phase did **not** verify

- No Android device or emulator on this host: the `BlurTargetView` path is
evidence-checked against `expo-blur` 58's own Kotlin and documented API, not run.
  Its layout behaviour, the RenderNode capture while scrolling, and the opaque
  target base need one pass on hardware.
- No iOS build (no Xcode): the native material and the `GlassSurface` layer stack
  on top of it remain type-checked only.
- Blur cost on Android (one capture per frame for a scrolling target) was not
  measured. If it shows up, the cheapest lever is the existing material split:
  `sdk31Plus` already limits it to Android 12+, and the tab bar and player are
  the only two surfaces that sample the target.
- Reduced transparency was not re-toggled (its code path did not change); the
  ambient accent wash is not part of the Android sampled backdrop.

### 11.5 Before Phase 11.2

1. Run the app on one Android 12+ device and one iOS 26 device: confirm the tab
   bar and mini player blur live content while scrolling, that corners are
   round, and that the tint-only rail and sheets still read as one material.
2. Decide on `expo-glass-effect` for iOS 26. If adopted, it should *replace* the
   body tint/sheen/bevel on iOS 26 only — not stack with them — which is a design
   decision, not a dependency change.
3. If Android blur costs too much while a list scrolls, the alternative is
   blurring only when the chrome is over artwork (the player) and keeping the tab
   bar tint-only; measure before choosing.

## 12. Phase 11.2 — advanced material and optics (19 November 2026)

A material pass on top of the Phase 11.1 foundation. No layout, playback,
routing, provider or breakpoint behaviour changed; desktop keeps its solid
Minimal Premium chrome. Evidence: `docs/qa/phase11.2/` (six before/after
captures at 390×844, 834×1112 and 1280×832, light and dark, 2× DPR).

### 12.1 What the material was missing

| Problem | Why it mattered |
| --- | --- |
| The rim was **uniform**: one `rimLight` inset on each edge plus a 1px border | Every edge was equally bright, so the surface read as *drawn* rather than *lit*. Both platforms shared the flatness |
| No corner treatment | Real glass is hottest where two curves meet; ours had the same value at the corners as mid-edge |
| The top edge was one line with no falloff | A hard 1px white step is the classic tell of CSS glass |
| Chrome saturation was 215–220% | Over a grid of saturated covers the bar pulled the artwork through as a pink-to-green rainbow — “strong pink gradients as the main material”, exactly what the brief forbids |
| The light-mode rail and player were white slabs | `navigation` tint at 0.34 over a near-white page has nothing to transmit |
| Only three variants, all opaque-ish | No material for a surface that should show its backdrop and little else |
| Press only moved pixels | The rim did not answer contact, so the material felt inert |

### 12.2 The optical rim

`GlassOptics` (`packages/ui/src/GlassOptics.tsx` / `.web.tsx`) paints one light
source above the surface, from colours the material already owns:

1. **Top line** — 1px, brightest between 30% and 68%, fading to 7% of that value
   before each corner. It never spans edge to edge at full strength.
2. **Top lip** — 2px directly beneath it, resolving into the body instead of
   ending in a step.
3. **Side lines** — 1px, starting under the top bevel and gone by 58% height on
   chrome. The right side is 66% of the left, because the light comes from the
   upper left.
4. **Bottom caustic** — 1px from the material's `caustic`, strongest just past
   the middle, where light exits the material.
5. **Corner glints** — two 36px gradients clipped by the surface radius, at a
   fraction of `rimLight` so the corners read hotter than the edges.
6. **Silhouette** — the old full-strength border dropped to 28%, purely to keep
   the shape readable against similar values.

Everything derives from `rimLight` / `caustic` through `scaleAlpha()`, so there
is not one new literal colour in the component. The grade (`chip`, `panel`,
`chrome`) is a material property; a 34px icon button paints three thin layers,
chrome paints seven.

Press takes the whole rim from 90% to 100% opacity (`useGlassPress`'s
`highlightOpacity`). The rim is decorative, so opacity is allowed; the material
itself is still never faded below 1.

### 12.3 Variants

`GlassVariant` is now `subtle · regular · clear · prominent`, with `standard`
kept as an alias of `regular` so existing callers keep working. `clear` is a new
material — 0.17 light / 0.22 dark tint, 26px blur, chrome optics — for glass that
sits *beside* content rather than over it. The tablet rail now uses it: nothing
scrolls under that rail, so covering the ambient wash with chrome-weight tint was
never buying legibility, only weight.

Chrome saturation came down (navigation 215 → 180 light, player 220 → 190) while
the tint and the top sheen went up slightly (0.16 → 0.22 navigation highlight).
Over saturated artwork the bar now resolves to a soft neutral with a coloured
cast instead of a rainbow, and the top edge catches light the way the brief asks.

### 12.4 Platform differences

| | Web | Native (iOS / Android) |
| --- | --- | --- |
| Rim | CSS `linear-gradient` / `radial-gradient` per edge | `LinearGradient` per edge, same geometry |
| Corner glint | true radial, clipped by the radius | diagonal wash from the corner (a radial is not available without another view) |
| Body | two `backdrop-filter` layers (rim band + body) | `UIVisualEffectView` on iOS; `BlurTargetView`-backed RenderNode blur on Android 12+, tint fallback below |
| Refraction | simulated: a clearer, more saturated 5–6px band plus a compression lip. **No displacement** | not simulated at all; the system material and painted layers stand in |

Android's Phase 11.1 target wiring is untouched: the tab bar and mini player
still sample the route content through `dimezisBlurViewSdk31Plus`, and the new
optics add paint, not another blur region.

### 12.5 Cost

No new blur regions, no animation loops, no `Animated` value per layer. The
optics are static views (3 layers on chips, 7 on chrome, at most five surfaces on
a phone) and the only animated property is one opacity, already driven by the
press spring that existed. Reduced motion and reduced transparency behave exactly
as before; the opaque fallback skips the optics entirely.

### 12.6 Verification

| Check | Result |
| --- | --- |
| `npm run typecheck` (all workspaces) | pass |
| `eslint .` | pass |
| `npm run build:web` | pass |
| `npm test` | 38 tests, 0 failures |
| 390 × 844 light/dark | captured before + after |
| 834 × 1112 light/dark | captured before + after — the rail is measurably lighter and reads as glass over the wash |
| 1280 × 832 light/dark | captured before + after — **unchanged**: solid sidebar, solid desktop player |

### 12.7 Limitations

- iOS and Android were not built or run here; the native optics are type-checked
  and structurally identical to the web version, but the corner glint is a
  diagonal approximation and has not been seen on a device.
- Web still cannot displace a backdrop. The band and lip are an optical *cue*,
  not refraction, and are not described as such.
- `clear` on the tablet rail is a subtle change in light mode (a near-white
  backdrop has little to transmit) and a clearer one in dark mode.
- Over very busy artwork the bar still carries strong colour; the tint lowers it
  but cannot neutralise it without turning into a grey slab.

## 13. Phase 11.3 — scroll-linked chrome, edge fade, increased contrast (19 November 2026)

This phase closes the three brief items the earlier phases left open. No material,
layout, playback, routing or provider behaviour changed: the Phase 11.1 Android
blur target and every Phase 11.2 optic are untouched, and desktop/tablet chrome is
pixel-identical. Evidence: `docs/qa/phase11.3/`.

### 13.1 What was still missing

| Brief item | State before this phase |
| --- | --- |
| §4 "Support scroll-down minimization and scroll-up restoration" | Not implemented; Phase 12 documented it as deliberately omitted |
| §5 "When the taskbar minimizes, the mini player transitions into a compact layout" | There was no minimised state to react to |
| §7 Scroll edge effects | Content passed under the bar with no transition, only the glass itself |
| §10 "Support increased contrast" | Reduced motion and reduced transparency existed; contrast did not |

### 13.2 Scroll-driven chrome

`motion/ChromeScroll.ts` is a module-level store, the same pattern as the Now
Playing transition, so no provider is needed in three apps. `Screen` is the one
vertical scroll container every route uses, so it publishes the offset there and
nothing else in the app had to learn about scrolling.

- **Thresholds:** the chrome minimises after **32px** of downward travel and is
  restored after **24px** upward — returning is deliberately cheaper than hiding.
  Travel is accumulated per direction rather than read per event, because a
  trackpad flick emits dozens of 1px events with brief reversals; a per-event rule
  would make the bar flap. Within **12px** of the top the chrome is always
  expanded, so rubber-band bounce cannot hide it.
- **The bar leaves, the player docks.** The tab bar translates down by
  `tabBarHeight + chromeBottom + xl` and fades to 0. The mini player translates
  down by only `tabBarHeight + sm` (**76px**), landing exactly where the bar was,
  so transport controls stay at the screen edge instead of floating over a gap.
- **The player compacts.** Its seek line animates to zero height (`maxHeight`
  26 → 0, 260ms, opacity follows) and stops taking pointer events. On phones the
  favorite/skip controls were already hidden by `compact`, so this is the only
  secondary row left to give up.
- **Never a hidden trap.** While collapsed the bar is `pointerEvents="none"` and
  `aria-hidden`, so neither touch, keyboard nor a screen reader can reach an
  invisible tab.
- **Reset, not memory:** navigating or crossing a breakpoint calls
  `resetChromeScroll()`. A route never opens with its navigation already gone.
- **Reduced motion** sets the same values instantly; the state change survives,
  the travel does not.

Measured at 390×844 in headless Chromium: the player's title line moves from
top 686 to top 780 — **94px**, which is exactly the 76px dock plus the 18px seek
row the compact state gives up. The bar is fully off-screen, and the docked
player's bottom edge stays 16px above the viewport edge (the safe-area baseline).

### 13.3 Scroll edge

`ScrollEdge` paints a background-coloured gradient from the top of the floating
chrome to the screen edge (170px tall at zero inset: bar 68 + player 62 + inset
16 + 24). Three stops (0 / 0.55 / 0.94) mean rows dissolve rather than end at a
line, and because the colour is `theme.colors.background` it adapts to light and
dark content without a second token. It fades from 1 to 0.55 while the chrome is
minimised, since the docked player is lower and needs less reserve.

It is rendered **only** in the compact layout — there is no floating chrome over
content on tablet or desktop, so no edge effect is drawn there. It also sits
outside `GlassBlurContent`, so Android's blur still samples the content itself
rather than a scrim.

### 13.4 Increased contrast

`ThemeProvider` now exposes `increasedContrast` next to reduced motion and
reduced transparency. Web reads `(prefers-contrast: more)` live; Android reads
`AccessibilityInfo.isHighTextContrastEnabled()` once at mount (same one-shot
limitation as reduced transparency on iOS). `GlassSurface` — native and web —
takes the existing opaque fallback (`surface`/`backgroundElevated` plus
`borderStrong`) when it is on. The material does not get *less* glassy; it stops
being the only thing keeping a label off the artwork behind it.

### 13.5 Cost

- One extra `Animated.Value` in the shell (transform and opacity only, native
driver on iOS/Android) and one in the mini player (`maxHeight`/opacity, JS driver,
260ms, only when the state changes).
- One throttled `onScroll` per screen (existing container, no new listener) and one
  store subscription. No layout reads, no per-row work, no timers, no loops.
- The gradient is a single static layer painted in the existing chrome area.

### 13.6 Verification

| Check | Result |
| --- | --- |
| `npm run typecheck` (all workspaces) | pass |
| `eslint .` | pass |
| `npm test` | 38 tests, 0 failures |
| `npm run build:web` | pass |
| 390 × 844, light, expanded → scrolled 1000px | bar gone, player docked, seek line collapsed, measured 94px |
| 390 × 844, light, scrolled back up | bar and full player restored at their measured resting geometry |
| 390 × 844, dark, collapsed | same behaviour; scrim reads as darkened content, not a grey band |
| `prefers-contrast: more` | surfaces render opaque with the stronger border |

### 13.7 Limitations

- Still no iOS or Android build on this host, and no Safari: the native paths are
  type-checked and structurally identical, but the scroll feel and the spring
  have not been seen on a device.
- The collapse is scroll-linked only. There is no tap-status-bar-to-top handling in
  the app (browsers and iOS own that gesture), so a jump to the top restores the
  chrome through the top-zone rule rather than an explicit event.
- `isHighTextContrastEnabled` is read once at mount on Android, so toggling the
  setting while the app is running needs a restart. The web media query is live.
- The scrim is outside the Android blur target, so the bar blurs unfaded content
  rather than the fade. The difference is invisible at the bar's own opacity but
  is a difference.

### 13.8 Clear tab lens

Requested after review: the selected tab should read as transparent, with no
lavender capsule and no violet outline left behind by a tap.

- The travelling lens keeps its geometry, spring and `scaleX` swell, but it is now
  `transparent` with no border. Only its white sheen gradient remains, so it reads
  as clear glass sliding over the bar instead of a tinted chip.
- Selection is carried by `navActiveText` on the filled icon and the bold label —
  the only accent in the bar. `navActiveBackground` is untouched for the sidebar
  row and the mini player toggle, which are separate surfaces.
- `Interactive` now paints its inset `focusRing` for keyboard focus only
  (`:focus-visible` on web). Web focuses whatever the pointer presses, so a tap
  used to leave the ring — drawn in `focusRing` — around the tab it had just
  selected. Keyboard focus still shows it, measured at `rgb(167, 129, 154)`.

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `eslint .` | pass |
| `npm test` | pass |
| `npm run build:web` | pass |
| 390 × 844, light, Home tapped | lens background `rgba(0, 0, 0, 0)`, border `0px`, no ring element |
| 390 × 844, light, `Tab` through the app | every focused tab and button still draws the 2px ring |

## 14. Material, lighting and refraction pass

Requested after review: push the taskbar from "a bar with backdrop blur" towards
the optics of Liquid Glass. No screen was redesigned and no navigation, player or
library behaviour changed.

### 14.1 The stack

Web, bottom to top, all inside the surface's own radius:

1. **Bevel.** A `backdrop-filter` layer at `refractionBlurPx` / `refractionSaturation`
   with `transform: scale(refractionScale)`, scaled by the surface's clip. The body
   covers its centre, so only `bevelWidth` (5–6px on chrome) survives: the
   thinnest part of the lens, sharper and more chromatic than the body.
2. **Body.** Inset by the bevel, `blur(blurPx) saturate() brightness() contrast()`,
   with an inset shadow one bevel wide as the lens wall.
3. **Tint.** The material's neutral fill, now 0.20 on chrome (was 0.34).
4. **Bloom.** A radial from a light above the surface, reaching 22% of the height.
5. **Settle.** `settledTint` at the scroll store's opacity (chrome only).
6. **Bloom on contact.** Pointer/touch light from the same source, chrome only.
7. **Thickness.** A vertical ramp, clear at the top and shaded towards the bottom.
8. **Press energy**, then the **artwork wash** (`tintOpacity` 0.55 in the bar), then
   `GlassOptics` and the existing hover sweep for small interactive glass.

### 14.2 Lighting

The rim is still one light source: a graded top line, a 2px lip, side lines that
fade by ~58% height, a bottom caustic and corner glints, all derived from
`rimLight` / `caustic` through the material's optics grade. What changed is the
budget: the top bloom was cut from 0.22/38% to 0.16/22% on the bar (and 0.20/34%
to 0.15/22% on the player). At the old size the bloom was a white haze across the
upper third and the gradient, not the material, was doing the lighting.

The bar now also takes `tintColor` / `tintSecondary` from the playing cover, at
0.55 of the player's wash, so the two chrome surfaces read as one material lit by
the same artwork. The wash itself was lowered (0.24 → 0.16 light, 0.26 → 0.20
dark): at 0.24 it was a visible violet halo, which the brief rules out.

### 14.3 Refraction — what is real and what is not

A browser has no per-pixel backdrop displacement. Two things were tested in
Chromium before shipping (a throwaway page, not the app):

- `filter: url(#feDisplacementMap)` on a `backdrop-filter` element filters the
  element, not the sampled backdrop: the layer only got brighter. **Not shipped.**
- `transform: scale()` on a `backdrop-filter` element *does* resample the backdrop
  through the transform: text behind the scaled layer rendered larger and shifted.
  **This is the refraction.**

So the rim is a real optical bend — the backdrop sampled at a different scale — and
not a painted gradient. `refractionScale` is held at 1.045–1.05 for chrome; at
1.25 (the lab value) the effect is obvious and the text behind the chrome starts to
wobble, which is exactly the limit the brief sets. The soft transition comes from
the blur step between bevel and body plus the inset shadow at the seam, not from a
mask, so every browser clips the same way.

### 14.4 Scroll and interaction

`motion/ChromeScroll` now also publishes a settle value: offset / 96px, quantised
to 24 steps, written into an `Animated.Value` (so scrolling never re-renders a
screen) and consumed as an opacity on `settledTint`. Chrome gains body as content
reaches it and loses it at the top of the page; the collapse that follows is the
second half of the same gesture. Pointer enter and touch raise a restrained bloom
(0.6 × the material's highlight, 180ms, eased out); reduced motion sets both the
bloom and the settle instantly.

### 14.5 Responsive

- Mobile: the full stack above, on the tab bar and the mini player.
- Tablet: the same primitive on the floating rail and mini player; the rail keeps
  its `clear` material and hybrid placement.
- Desktop: unchanged — solid sidebar and solid mini player card, no glass added.

### 14.6 Cost

Headless Chromium, 390 × 844 at DPR 2, 1.5s of programmatic scrolling (8px per
frame) over the whole page, with and without every `backdrop-filter` disabled in
the same session:

| Run | Frames | Avg frame | p95 | Frames > 20ms |
| --- | --- | --- | --- | --- |
| Glass on | 67 | 22.6ms | 50.0ms | 18 |
| Glass off | 87 | 17.4ms | 33.3ms | 5 |

That is roughly 5ms per frame for the whole material system at 2× in a software-
composited headless browser, not just for the bar. It is a worst case (a full-page
scroll re-blurs every glass card) and it is not a device measurement. The settle
layer is opacity-only, so scrolling the chrome never re-runs a blur.

### 14.7 Limits

- Chromium only: no Safari, no Firefox, no iOS or Android build on this host. The
  bevel is `backdrop-filter` + `transform`; both are standard, but Safari's
  compositing of a transformed backdrop layer has not been looked at.
- Nothing here is per-pixel lensing. It is edge magnification plus a blur step, and
  a real display will show it more clearly (and more critically) than a 390px
  screenshot.
- Native keeps the painted bevel: `BlurView` cannot re-sample its backdrop at a
  thinner edge, so iOS/Android get the lighting, tint and settle, not the bend.
- `settledTint` reads the same store on native, so it costs one opacity animation
  on the JS driver while scrolling.
- Hover bloom is pointer-only; on touch it is a contact response and there is no
  hover state to test.

### 14.8 Follow-ups shipped with the pass

- **Selection is an accent rule.** With the lens transparent there was no shape
  left to say which tab is current, so the travelling lens now carries an
  18×2px `accent` rule under the label. It moves with the lens instead of
  cross-fading, so selection is still one light travelling across the bar.
- **Label halo.** The bar is clear enough that a tab label can sit over a dark
  cover. `NavigationItem` gives the stacked label a 6–8px halo in the material's
  own direction (white in light, black in dark). This is the painted-material
  stand-in for vibrancy: it holds the glyphs without a scrim or a stronger tint.
- **Performance guard.** `(update: slow)` devices skip the second backdrop pass
  and keep the body, so the material degrades instead of the frame rate.
- **Scroll rules are now a pure, tested module.** `motion/chromeScrollModel.ts`
  owns the thresholds and the settle maths; `ChromeScroll.ts` only keeps the
  store and the `Animated.Value`. Seven tests cover baseline, both thresholds,
  the top zone, settle quantisation, and the jitter deadzone. Writing them found
  a real bug: a 2px reversal reset the accumulated travel, so a jittery trackpad
  could scroll for a screen without ever hiding the chrome. Movement under 4px
  is now treated as noise (`CHROME_DEADZONE`).

## 15. A clean canvas and a neon bar

Requested after 11.5: the page should be white or black and nothing else, and the
tab bar should be neon.

**The canvas.** `background` is now `#FFFFFF` / `#000000` and the two ambient
accent washes behind `AppShell` are deleted. They existed to give a near-neutral
page depth; on a pure canvas that job passes to the artwork inside each card.
Deleting them also removes the last thing that could tint white into something
that is not white. The cost is real: cards are `#FFFFFF` on `#FFFFFF`, so their
separation now rests on `border` and the `surfaceMuted` insets alone.

**The bar.** “Neon” cannot be a saturated fill over a white page: at the alpha a
glass material can carry, violet over white lands on pale lilac, and pale lilac
over a blurred list also fails text contrast. So the bar becomes a *tube*: a deep
violet body (`neonBody`, 0.80 alpha) that light text holds on, a 1.2px `neon`
ring, and an outer glow in the same hue. The glow sits on an unclipped wrapper —
a shadow on the surface itself would be cut by its own `overflow: hidden` — and
it is the glow, not the fill, that reads as neon.

Selection is still one travelling lens. The lens keeps its clear sheen, and the
18 × 2px rule under it switches from `accent` to `neon` with an 8px glow, so the
bar still has exactly one moving light. Idle labels use `neonText`, the active
one `neonActive`, and their halo flips to dark on the violet body.

**What stays neutral.** The mini player and the desktop sidebar keep their
materials: only the taskbar was asked for, and a second neon surface would stop
the bar from being the single accent. It is the obvious next step if the two
chrome surfaces start to look like they belong to different apps. (That step is
section 16: the two chrome bars now share `NeonChrome`, while desktop keeps the
neutral player.)

**Limits.** Android has no coloured shadow, so there the bar is ring plus body
with no glow. And the body now hides ~80% of the backdrop, so scrolling behind
the bar reads as content passing behind a violet tube rather than as clear
glass — which is the trade a neon bar makes.


## 16. One chrome system: neon Liquid Glass

> Superseded by section 18: the neon material was removed after the reference
> recordings showed a clear optical capsule with a localized lens.

Requested after 11.6: the mini player and the tab bar should share one material,
and the pure-white canvas should still separate its cards.

**One material, two sizes.** `NeonChrome` now paints the tube for both chrome
surfaces. It is the same stack at both sizes: a translucent `neonBody` inset from
the edge, a vertical depth ramp (`neonHighlight` above, `neonDepth` below), one
diagonal specular band, an inner `neonRim`, a graded top edge with corner glints,
and a bottom caustic. The tab bar and the mini player differ only in radius and
in how much of the current cover is allowed into the edge.

**The lens edge is real.** The body is inset three pixels (bar) or two pixels
(player), so the `GlassSurface` bevel underneath is not covered. That strip is
where the backdrop is sampled sharper and more saturated than the body — the
refraction the material system already had, now framed by the neon ring instead
of hidden under a flat fill. The body also dropped from 0.80 to 0.76 alpha
(0.74 dark), so the tube transmits more of the page while `neonText` still holds
well above AA.

**Interaction and scroll.** The active lens gains a violet bloom from above, a
top rim and a bottom caustic; it is still clear glass, not a filled capsule.
Hover and press raise a contact light inside the tab, and the tube densifies with
the existing `ChromeScroll` settle value through an opacity-only layer. Nothing
re-runs a blur while scrolling.

**Cards on pure white.** `surface` moves to `#FAFAFC` and `border` to 0.10 alpha
(`divider` 0.08, `borderStrong` 0.17). The page stays `#FFFFFF`: the card itself
carries the separation, so the canvas is not tinted again.

**What stays neutral.** Desktop keeps the solid sidebar and the solid mini
player; the neon material is chrome for phone and tablet. The tablet rail keeps
its `clear` glass, so the player is the one neon accent there.


## 17. Home: a pure-canvas listening page

This phase completes the Home screen without introducing a second design
language. The canvas stays `#FFFFFF` in light mode, and the dark palette moves
off pure black to a neutral charcoal.

**Dark mode is now charcoal.** `background` is `#212121`, surfaces are `#2F2F2F`
(`surfaceMuted` `#2A2A2A`, `surfaceStrong` `#3A3A3A`), borders are white at 0.09
alpha and dividers at 0.06. No blue or violet is mixed into the canvas; the only
saturated colour on the page remains the accent and the artwork; the chrome is
clear glass. Cards read as a plane one step above the page instead of a black
slab with a hairline.

**Order follows the listener.** The page reads Featured, Recently played, the
personal rows, Made for you, provider Trending, then the local Albums and
Playlists grids. Discovery follows the listener's own music instead of leading
the page: a fresh install opens on a record and a real place to start.

**Greeting owns the account.** `Screen` takes an optional `headerAccessory`.
On tablet and desktop the greeting shows a small account chip (avatar initial,
name, chevron) that routes to `/account`; on phones the shell's top bar already
holds that control, so the greeting stays single-column and thumb-friendly. The
greeting uses the signed-in display name when one exists.

**Loading has a shape.** The provider rail now renders a rail-shaped skeleton
(square cover plus two text lines) instead of a bare "loading" heading, so the
Home rhythm holds while the catalog responds. The existing error and disabled
personalization surfaces are unchanged.

**The cover keeps the colour.** `FeaturedAlbumHero`'s tinted wash shrinks to
54% of the card and drops to 0.24 alpha in light / 0.20 in dark. The artwork is
the bright object in the panel; the wash only bridges cover into type. Nothing
on the page is a full-bleed gradient.


## 18. Reference correction: optical glass, not neon

The reference recordings are the acceptance source. They show a long, nearly
clear capsule with a thin white edge, a mini player floating separately above it,
and a single localized lens under the selected tab that bends the covers behind
it. The neon direction from 15–16 was a different aesthetic; it is removed.

**The bar is transparent.** `navigation` drops from 30px blur / 0.20 fill to
18px blur / 0.10 fill in light (0.18 in dark) and gets a white 1px rim. The
shadow is a tight 0.045 contact, not a coloured halo. No wrapper `boxShadow`, no
dark violet tube and no `neon*` tokens remain: `NeonChrome` is deleted.

**The lens is a second surface.** A new `lens` material (7px body, 1.2px sharp
rim, 1.055x sampled magnification) renders inside the measured active tab frame.
It is much clearer than the bar, so the content under that one slot is visibly
refracted while the rest of the bar stays quiet. The existing spring travels the
lens between frames with a short stretch; the static accent rule has no glow.

**The player matches the family, not the bar's body.** `GlassMiniPlayer` uses the
`player` material (16px blur, 0.10 fill, white rim) and samples the cover into two
soft radial washes at 0.75 opacity. It stays a separate capsule, 8px above the
navigation, with normal foreground text and a neutral glass transport control.

**Accent stays an accent.** A new `accentVivid` token (`#E03670` light,
`#FF6E9C` dark) was added for the selected tab's icon, label and rule. Idle
tabs are neutral gray. Section 19 later fixes the chrome accent to the light
pink in both themes. Desktop keeps its solid minimal player and sidebar; the
tablet rail keeps its existing glass.


## 19. Shrink, never vanish; one chrome in both themes

A correction on top of section 18: scrolling down must not take navigation away.

**The bar scales, it does not leave.** `AppShell` keeps the same spring, but its
output is now a `scale` from 1 to 0.9 with the transform origin at the bottom
edge. The bar keeps pointer events and accessibility, and it never fades or
translates offscreen. The mini player no longer docks into the bar's place; it
stays a separate capsule above it. Measured after a 900px scroll: the bar went
from 296 × 68 to 266 × 61 at full opacity, pointer events `auto`.

**The chrome is theme-independent.** The reference capsule looks the same on the
white page and on the charcoal page, so `navigation`, `player` and `lens` now
resolve to the same tokens in both schemes. `GlassSurface` keeps the light-side
highlights, inset shade and bloom for chrome in dark mode as well. Foregrounds
come from `ui/chromeAppearance.ts` (black title, gray idle labels, pink
selection) instead of semantic theme tokens, and the player samples the light
artwork palette for its washes. Measured in both schemes: bar border
`rgba(255,255,255,.72)`, player `.66`, lens inset `rgba(64,48,74,.18)`, active
glyph `rgb(224,54,112)`, mini title `rgb(37,35,41)`. Only the canvas behind the
glass changes (`#FFFFFF` / `#212121`).


## 20. Bending light, materializing, and matching the player frame

Research for this pass: Apple's WWDC25 session *Meet Liquid Glass* (lensing,
lightrays, adaptive tint/shadow, materialize instead of fade, flex on contact,
morph between contexts, scroll-edge dissolve), the HIG Materials page, and two
open-source implementations — `nikdelvin/liquid-glass` (rounded displacement
map + three-pass chromatic split) and `VII-Cae/hyalite--liquid-glass` (SDF bevel,
inward pull, rim shading, materialize ramp).

**Real refraction on the web.** `liquidRefraction.web.ts` builds a rounded-rect
displacement map as a data URI and applies it through
`backdrop-filter: url(...)`. Chrome renders a genuine bend of the content under
the rim, with a small RGB split; browsers without SVG backdrop filters simply
skip that layer and keep the existing blur/rim stack. It is applied to the bar,
the mini player and the selected lens; measured three refraction layers.

**Materialize instead of fade.** `GlassSurface` gained a `materialize` prop: a
spring ramps the top lensing light from zero rather than cross-fading the whole
surface. The tab bar, the lens and the mini player use it on mount. A tab change
also blooms light from inside the lens and settles it as the lens lands, on top
of the existing travelling-lens spring.

**The player frame.** The compact player now keeps the skip control beside Play
(only the favorite control is hidden), uses an 18px/700 title, and keeps the
black-on-transparent typography from the reference. The lens carries more white
tint and a 7px bevel so it reads as the reference's milky lens, while the bar
gets a trace of neutral gray to stay visible on a pure-white page.


## 21. Home as a listening surface; lavender becomes the only accent

The Home screen was carrying a greeting, a slogan, an account chip, quick
actions, personalization rows and an online trending rail before the first
record. That is a dashboard, not a music app. This pass replaces it with a fixed
editorial order and a neutral canvas.

**The page starts with music.** The header is now a compact search launcher plus
a plain `Home` title on tablet/desktop; phones show only the launcher under the
brand bar. The order is Featured, Recently played (albums), Made for you
(playlists), New releases (album grid), Popular tracks (quick-play rows). The
greeting, subtitle, shuffle/import actions, account chip, quick-access grid and
online trending rail are gone from Home. Personalized playlist data still feeds
Made for you when it exists; the curated shelf is the fallback.

**Neutral surfaces, lavender accent.** The palette is now `#FFFFFF` / `#FAFAFA`
on white and `#212121` / `#2A2A2A` on charcoal, with `#171717` / `#737373` text
(light) and `#ECECEC` / `#A1A1AA` (dark). The old rose/pink accent ramp was
replaced by `brand.lavender` (`#7C5CE6`), `lavenderDeep` (`#6D4AE0`) and
`lavenderLight` (`#A78BFA`). Lavender now appears only on the logo, selected
navigation, active icons, filled Play buttons, progress and favorites; section
headers lost their decorative gradient rule, and the featured card is a neutral
surface with no palette wash.

**Navigation is Home, Search, Library, Playlists.** Browse keeps its route and
its "See all" links, but it is no longer a primary tab. A small `PlaylistsScreen`
reuses `PlaylistGrid`, `PlaylistDetail` and `TextPromptSheet`, so playlist
behaviour still lives in the library layer. The floating glass chrome keeps the
same fixed appearance in both themes; only its accent moves to lavender.
