# QA — reference-matched Liquid Glass chrome

Acceptance source: the attached screen recordings (floating clear capsule,
localized active-tab lens, separate glass mini player). No neon, no coloured
tube, no wide glow.

## Computed styles read in Chromium (light, compact)

| Element | Measured value |
| --- | --- |
| Tab bar surface | `background rgba(0,0,0,0)`, `border 1px rgba(255,255,255,.72)`, shadow `rgba(81,70,83,.043) 0 4px 16px` |
| Tab bar body filter | `blur(18px) saturate(185%) brightness(1.02)` |
| Tab bar rim filter | `blur(3px) saturate(238%)`, scaled 1.05 |
| Selected-tab lens | `blur(7px) saturate(195%)` body, `blur(1.2px) saturate(250%)` bevel, white `1px` rim |
| Selected-tab lens geometry | `x=16,y=809,w=94,h=61` inside bar at `x=12,y=806,w=380,h=68` |
| Mini player | `x=12,y=717,w=380,h=81`, `border 1px rgba(255,255,255,.66)`, body `blur(16px)` |
| Mini player artwork wash | two radial gradients sampled from the track's palette at 0.12 / 0.04 alpha |
| Active glyph + rule | `rgb(224,54,112)` (`accentVivid`), rule `18 × 2px`, no `boxShadow` |
| Idle glyphs | `rgb(99,94,106)` neutral gray |
| Page canvas | `rgb(255,255,255)` |

`document.body.innerHTML` contains no `neon`, `rgba(26,5,40` or `rgb(194,75,255)`.

## Theme independence

The chrome is deliberately identical in both schemes; only the page changes.

| Element | Light | Dark |
| --- | --- | --- |
| Canvas | `rgb(255,255,255)` | `rgb(33,33,33)` |
| Tab bar border | `rgba(255,255,255,.72)` | same |
| Mini player border | `rgba(255,255,255,.66)` | same |
| Lens inset | `rgba(64,48,74,.18)` | same |
| Active glyph | `rgb(224,54,112)` | same |
| Idle glyph | `rgb(99,94,106)` | same |
| Mini title | `rgb(37,35,41)` | same |

## Scroll-down behaviour

After a 900px scroll the bar measures 266 × 61 (from 296 × 68), opacity `1`,
pointer events `auto`; no fade, no translation offscreen. The mini player stays
at its original y position. This is the Instagram-style "shrink, don't remove".

## Behaviour

- The lens is one animated view driven by measured tab frames, so switching tabs
  keeps a single travelling lens with a short stretch; no static coloured capsule.
- Both chrome surfaces share the optical stack (transparent body, sharp bevel,
  top highlight, thin white rim, contact shadow) while remaining separate
  capsules with an 8px gap.
- Tablet keeps the hybrid rail; desktop keeps the minimal solid player and
  sidebar. Playback and navigation props are unchanged.

## Refraction, materialize and motion

- Three `backdrop-filter: url("data:image/svg+xml,...")` layers measured (bar,
  player, selected lens). The SDF displacement + RGB split follows WWDC25
  lensing and the open-source `nikdelvin/liquid-glass` /
  `VII-Cae/hyalite--liquid-glass` techniques. Browsers without SVG backdrop
  filters keep the CSS blur/rim fallback.
- `materialize` spring ramps the top lensing light in on mount; a tab change
  blooms light inside the travelling lens and settles it on landing.
- Compact player: Play (44px) then Next (36px) visible, 18px/700 black title.

## Checks

- `npm run typecheck`, `npx eslint .`, `npm test` (45 tests): clean.

Screenshot capture was unavailable because the desktop review window stayed
hidden, so the comparison used computed styles and geometry rather than captured
frames.
