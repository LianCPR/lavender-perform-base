# Lavender Music — Design Tokens

Every value below lives in `packages/design-system/src/tokens/*` or
`packages/design-system/src/theme/*` and is reachable through `useTheme()`.
Components must never hardcode a hex, radius, spacing value or shadow.

Live reference: `/design` in either app (sidebar footer → **Design system**, or
the palette icon in the mobile header).

---

## 1. Color

### 1.1 Brand primitives — `tokens/palette.ts`

| Token | Hex | Allowed use |
| --- | --- | --- |
| `brand.lavender` | `#7C5CE6` | Logo, active navigation, Play, progress, favorites |
| `brand.lavenderDeep` | `#6D4AE0` | Filled primary controls and accent text on white |
| `brand.lavenderLight` | `#A78BFA` | Accent on dark surfaces, progress gradient end |
| `brand.lavenderPale` | `#DDD3FF` | Pale identity reference only |
| `brand.dustyRose` | `#A7819A` | Legacy artwork reference |
| `brand.lavenderPink` | `#EABEDF` | Legacy artwork reference |
| `brand.royalPurple` | `#412057` | Deep identity reference; avoid broad interface fills |
| `brand.mutedLavender` | `#C6ACB7` | Legacy artwork reference |
| `brand.paleLavender` | `#DCCDEE` | Legacy artwork reference |
| `brand.midnight` | `#161123` | Dark depth reference (artwork, shadow) |

Neutral ramp `neutral.0 … neutral.1000` supplies every gray. Brand colors are
never page backgrounds: only logo, selected navigation, active icons, Play,
progress and favorite states may use lavender.

### 1.2 Semantic colors — `theme/colors.ts`

| Token | Light | Dark |
| --- | --- | --- |
| `background` | `#FFFFFF` | `#212121` |
| `backgroundElevated` | `#FFFFFF` | `#2A2A2A` |
| `surface` | `#FAFAFA` | `#2A2A2A` |
| `surfaceMuted` | `#F4F4F5` | `#242424` |
| `surfaceStrong` | `#EBEBEB` | `#333333` |
| `text` | `#171717` | `#ECECEC` |
| `textSecondary` | `#737373` | `#A1A1AA` |
| `textTertiary` | `#9B9B9F` | `#8A8A90` |
| `border` | `rgba(23,23,23,.10)` | `rgba(255,255,255,.10)` |
| `borderStrong` | `rgba(23,23,23,.18)` | `rgba(255,255,255,.18)` |
| `divider` | `rgba(23,23,23,.07)` | `rgba(255,255,255,.07)` |
| `accent` | `#7C5CE6` | `#A78BFA` |
| `accentText` | `#6D4AE0` | `#C4B5FD` |
| `accentVivid` | `#7C5CE6` | `#C4B5FD` |
| `accentSoft` | `#A78BFA` | `#A78BFA` |
| `accentStrong` | `#6D4AE0` | `#7C5CE6` |
| `onAccent` | `#FFFFFF` | `#FFFFFF` |
| `accentSubtle` | lavender 12% | lavender 14% |
| `accentGradient` | `#7C5CE6 → #A78BFA` | `#8B6FE8 → #C4B5FD` |
| `favorite` | `#7C5CE6` | `#A78BFA` |
| `progressTrack` | `rgba(23,23,23,.12)` | `rgba(255,255,255,.14)` |
| `progressFill` | `#7C5CE6 → #A78BFA` | `#8B6FE8 → #C4B5FD` |
| `overlay` | `rgba(255,255,255,.78)` | `rgba(33,33,33,.80)` |
| `scrim` | `rgba(0,0,0,.42)` | `rgba(0,0,0,.58)` |
| `inputBackground` | `rgba(255,255,255,.70)` | `rgba(255,255,255,.06)` |
| `navActiveBackground` | lavender 12% | lavender 16% |
| `navActiveText` | `#5B3DC8` | `#C4B5FD` |
| `navIdleText` | `#6B6B70` | `#A1A1AA` |
| `hover` | `rgba(23,23,23,.05)` | `rgba(255,255,255,.06)` |
| `pressed` | `rgba(23,23,23,.08)` | `rgba(255,255,255,.10)` |
| `focusRing` | `#7C5CE6` | `#A78BFA` |
| `danger` | `#B42318` | `#FDA29B` |
| `dangerSubtle` | danger 12% | danger 16% |
| `success` | `#067647` | `#75E0A7` |
| `skeleton` | `#F0F0F1` | `#2A2A2A` |
| `skeletonHighlight` | `#FAFAFA` | `#333333` |

Original artwork gradients (`theme/artwork.ts`) map eight palette keys to stable
color pairs: `rose`, `lavender`, `plum`, `haze`, `dusk`, `ocean`, `sage`, and
`ember`. They stay identical in Light and Dark modes, like real album covers.

---

## 2. Typography — `tokens/typography.ts`

System UI font (`fontFamily`): `system-ui, -apple-system, "Segoe UI", Roboto, …`
on web; the platform default on iOS. Numeric styles use tabular figures.

| Variant | Size / line | Weight | Tracking | Role |
| --- | --- | --- | --- | --- |
| `display` | 34 / 40 | 700 | −1 | Hero greeting only |
| `largeHeading` | 28 / 34 | 700 | −0.6 | Page title |
| `sectionHeading` | 22 / 28 | 700 | −0.4 | Section title |
| `subheading` | 18 / 24 | 600 | −0.2 | Sheet / subsection title |
| `headline` | 15 / 20 | 600 | −0.1 | Card & row title |
| `body` | 15 / 22 | 400 | 0 | Reading copy |
| `callout` | 14 / 20 | 500 | 0 | Buttons, supporting |
| `secondary` | 13 / 18 | 500 | 0 | Metadata |
| `caption` | 12 / 16 | 500 | +0.1 | Fine print |
| `micro` | 10 / 12 | 600 | +0.2 | Tab labels |
| `label` | 11 / 14 | 700 uppercase | +0.8 | Eyebrow / overline |
| `numeric` | 15 / 20 | 600 | 0 | Counts, totals (tabular) |
| `playback` | 12 / 16 | 500 | +0.2 | Elapsed / remaining (tabular) |

**Responsive ramp** (`typeScale`): compact `0.94×`, medium `0.97×`, expanded
`1×`, wide `1.03×`. `scaleTypography(factor)` returns the whole scale and
`useResponsiveTypography()` (in `packages/ui`) applies it for the active
breakpoint. Components that must not scale keep using `theme.typography`.

---

## 3. Spacing — `tokens/spacing.ts`

| Token | px |
| --- | --- |
| `none` | 0 |
| `xxs` | 2 |
| `xs` | 4 |
| `sm` | 8 |
| `md` | 12 |
| `lg` | 16 |
| `xl` | 20 |
| `xxl` | 24 |
| `xxxl` | 32 |
| `huge` | 40 |
| `giant` | 56 |

Use `<Spacer size="lg" />` instead of ad-hoc margins.

---

## 4. Geometry — `tokens/radius.ts`, `tokens/border.ts`

| Radius | px | Use |
| --- | --- | --- |
| `none` | 0 | Dividers, full-bleed imagery |
| `xs` | 6 | Skeleton blocks, swatches |
| `artwork` | 10 | Album covers (deliberately the least rounded) |
| `sm` | 12 | Small cards, row highlights |
| `control` | 14 | Buttons, inputs |
| `card` | 16 | Content cards |
| `md` | 18 | Grouped surfaces |
| `lg` | 22 | Mini player, floating panels |
| `glass` | 26 | Sidebar, large glass panels |
| `xl` | 30 | Feature banners |
| `pill` | 999 | Navigation, chips, icon buttons |

Border widths: `none 0`, `hairline 1`, `thin 1`, `medium 2` (focus ring),
`thick 3`. Hairline is the default for separators and card outlines.

---

## 5. Elevation — `theme/elevation.ts`

| Level | Light shadow | Dark shadow |
| --- | --- | --- |
| `none` | — | — |
| `low` | 6% · 8px · y2 | 28% · 10px · y3 |
| `medium` | 10% · 18px · y6 | 38% · 22px · y8 |
| `high` | 14% · 28px · y12 | 48% · 34px · y14 |
| `floating` | 18% · 40px · y18 | 56% · 48px · y20 |

Each level carries native shadow props plus a web `boxShadow` string
(`elevationStyle()` merges them). Cards use borders; elevation is for chrome and
interactive surfaces.

---

## 6. Layout — `tokens/layout.ts`

| Breakpoint | Min width | Navigation | Gutter | Grid | Section gap | Chrome clearance |
| --- | --- | --- | --- | --- | --- | --- |
| `compact` | 0 | floating glass tab bar | 16 | 2 col | 24 | 210 |
| `medium` | 768 | floating glass rail (84) | 24 | 3 col | 28 | 140 |
| `expanded` | 1024 | flush minimal sidebar (252) | 32 | 4 col | 32 | 140 |
| `wide` | 1440 | flush minimal sidebar | 40 | 5 col | 36 | 140 |

Content widths: `reading 680`, `standard 1180`, `wide 1320`.

Z-index: `background 0 · content 1 · header 10 · miniPlayer 20 · tabBar 30 ·
overlay 40 · modal 50 · toast 60 · tooltip 70`.

---

## 7. Glass — `tokens/glass.ts`, `theme/glass.ts`

Semantic variants → materials: `subtle → thin`, `regular`/`standard` →
`regular`, `clear → clear`, `prominent → thick`. Chrome materials:
`navigation`, `player`, `overlay`, `lens`.

| Material | Blur | Saturation | Body tint (L/D) | Rim band | Optics | Use |
| --- | --- | --- | --- | --- | --- | --- |
| `thin` | 12px | 165 / 155% | 0.22 / 0.24 | 6px | chip | subtle chips, fields, glass buttons |
| `regular` | 16px | 170 / 158% | 0.26 / 0.30 | 8px | panel | default panels |
| `thick` | 20px | 175 / 162% | 0.34 / 0.38 | 10px | panel | prominent overlays |
| `clear` | 26px | 175 / 165% | 0.17 / 0.22 | 9px | chrome | floating rails, light secondary chrome |
| `navigation` | 18px | 185 / 180% | gray 0.14 | 12px | chrome | glass tab bar (not desktop) |
| `player` | 16px | 185 / 180% | 0.10 / 0.16 | 11px | chrome | floating mini player (not desktop) |
| `overlay` | 40px | 160 / 158% | 0.30 / 0.34 | 12px | chrome | sheets, modals |
| `lens` | 9px | 195 / 185% | 0.16 | 8px | chrome | selected tab's localized optical lens |

### 7.1 Optics grades

The painted rim is not one style. A material names a grade, and the grade
multiplies the material's own `rimLight` / `caustic` — it never introduces a
colour:

| Grade | Top | Sides | Bottom | Corner glint | Used by |
| --- | --- | --- | --- | --- | --- |
| `chrome` | 1.00 | 0.34 | 0.85 | 0.55 | navigation, player, overlay, clear, lens |
| `panel` | 0.80 | 0.22 | 0.60 | 0.30 | regular, thick |
| `chip` | 0.55 | — (0) | 0.35 | — (0) | thin |

The grade exists for cost as much as for looks: `chip` paints three 1px layers
and no corners, so a 34px control is not paying for seven gradients, while
chrome always lights four edges and both top corners. Side light dies at 58% of
the height on chrome, 46% on panels, 35% on chips — that falloff is what makes
the light look like it wraps a curve instead of tracing a rectangle.

`intensity` is the native counterpart of `blurPx`, and each platform reads it in
its own unit: on iOS it is the fraction of a system material (`62` → 62%), while
`expo-blur` on Android treats it as a blur radius in dp and divides it by
`blurReductionFactor` (4) before handing it to the RenderNode blur. Web uses
`blurPx` directly. The three stay in the same hierarchy — 24 thin → 62 chrome —
but they are not the same number in the same unit, and they are not tuned to be
pixel-identical.

Chrome keeps less blur than before (16–18px), because the reference material
stays transparent: the page must remain readable through the bar and the player.
`navigation`, `player` and `lens` resolve to the **same tokens in both themes**;
only the page behind them changes. Chosen chrome foregrounds are fixed in
`ui/chromeAppearance.ts` for the same reason.
Legibility comes from saturation, a low neutral tint and a white rim, not from a
frosted wash. The selected tab is a second, much clearer surface (`lens`: 7px
body, 1.2px rim) so that one slot visibly bends and brightens the content behind
it. The edge is a separate sampling — `bevelWidth` at 5px on chrome and lens
(2–3px on content glass) — so the rim stays crisper than the body.

Every material defines three groups of tokens:

| Group | Fields | Role |
| --- | --- | --- |
| Material | `intensity`, `blurPx`, `saturation`, `brightness`, `contrast`, `tint`, `settledTint` | The body: how much of the backdrop survives, how much local contrast the blur gives back, and how much neutral fill sits on top — at rest and once content has scrolled under the surface |
| Optics | `bevelWidth`, `refractionWidth`, `refractionBlurPx`, `refractionSaturation`, `refractionScale`, `rimLight`, `caustic` | The edge: thinner, clearer, more chromatic than the body and magnified by `refractionScale`, with light on the top bevel and at the bottom edge |
| Depth | `shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffsetY`, `contactShadowOpacity`, `border`, `borderWidth`, `highlight`, `highlightHeight` | Wide ambient shadow, tight contact shadow, hairline separation and the specular bloom |

Chrome tints stay low and are shared by both schemes (navigation neutral gray
0.14, player 0.10, lens white 0.16): the material transmits the page instead of
painting over it. `settledTint` adds only a trace behind chrome, animated by
opacity as content scrolls under it,
so the material can gain body without ever re-running a blur. The desktop sidebar,
desktop fields and desktop player do not use these materials at all; they are
solid surfaces.

`GlassSurface` also accepts `tintColor` and `tintSecondary`, two restrained
radial washes (0.16 / 0.05 light, 0.20 / 0.09 dark) sampled from content under
functional glass, plus `tintOpacity`. The mini player runs at 0.75 so the cover
can stain its edges; the tab bar does not sample artwork. They never replace the
neutral tint. Whole-surface
chrome (`navigation`, `player`) does not run the pointer light sweep — a strip of
light crossing a bar reads as a gimmick. It answers contact with a low bloom from
the same light source above the surface instead, and settles as the page scrolls. Under
`prefers-reduced-transparency` / iOS Reduce Transparency, every material becomes
opaque and both blur and decorative sheens are removed. Under reduced motion the
material cross-fade is removed as well as the sweep.

---

## 8. Icons — `tokens/icon.ts`

`xs 12 · sm 15 · md 18 · lg 22 · xl 26 · hero 40`.

Guidelines: one family (Ionicons); `*-outline` for idle chrome, filled glyphs for
active/primary actions; never mix arbitrary sizes inside one surface; always pair
an icon-only control with an accessible label.

---

## 9. Motion & opacity — `tokens/motion.ts`

### 9.1 Interaction classes

Durations are named after the gesture, not the component, so unrelated components
that behave alike share timing:

| Token | ms | Use |
| --- | ---: | --- |
| `press` | 140 | first response to touch |
| `release` | 280 | settling after release, artwork swap |
| `tab` | 320 | selection travel |
| `morph` | 420 | collapse, panel chrome |
| `expand` | 520 | mini player → Now Playing |
| `menu` | 300 | menus and popovers |
| `page` | 320 | route changes |

Base scale: `instant 0 · fast 120 · base 180 · slow 260 · slower 420` ms.
Scales: pressed `0.98`, hover `1.01`, glass pressed `0.985`.

### 9.2 Springs

Physical springs instead of pre-baked curves, because glass settles rather than
eases:

| Token | damping / stiffness / mass | Use |
| --- | --- | --- |
| `press` | 26 / 360 / 0.6 | press-in, fast and firm |
| `settle` | 24 / 220 / 0.85 | release, panel rise, touch lens |
| `travel` | 30 / 200 / 1 | tab lens travelling |
| `expand` | 34 / 180 / 1 | mini player → Now Playing flight |

Overshoot is clamped everywhere except the expansion, where a few pixels of
settle keep the geometry connected.

### 9.3 Glass interaction

`glassPressedScale 0.985`, `glassSquash { x: 1.008, y: 0.982 }`, `glassLift 1px`,
`glassEnergy 1.45` (specular/rim multiplier at full press). These are consumed by
`useGlassPress` in `GlassSurface.shared.ts`; components pass `pressed` and never
apply their own deformation.

### 9.4 Easing

Standard `cubic-bezier(.2,0,0,1)`, emphasized `cubic-bezier(.3,0,0,1)`,
decelerate `cubic-bezier(0,0,0,1)`, materialize `cubic-bezier(.16,.84,.24,1)`
(fast start, long soft landing). All are also available as bezier tuples for
`Easing.bezier`. Shimmer `1400ms`, spinner `900ms`.

Opacity: `full 1 · disabled .45 · disabledGlass .55 · muted .62 ·
hoverOverlay .06 · pressedOverlay .10`.

Every transition is interruptible: the Now Playing flight ignores repeat taps
while `isNowPlayingTransitioning()` is true, and an unmount cancels it. All
animation is skipped or reduced when the OS requests reduced motion; the
preference is exposed by `useReducedMotion()` from the theme provider, and the
motion store is told about it through `setNowPlayingMotionReduced`. Reduced
transparency is exposed separately by `useReducedTransparency()`; it switches
`GlassSurface` to its opaque fallback and is independent of motion.

---

## 10. Adding a token

1. Add the primitive/token to the relevant file in `packages/design-system/src/tokens`.
2. Map it into `Theme` (`theme/theme.ts`) if components need it per scheme.
3. Export it from `packages/design-system/src/index.ts`.
4. Update this document.
5. Never introduce a raw value in a component — if a value is missing, add a token.
