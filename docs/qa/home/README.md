# QA — Home screen

Scope: Home presentation, theme surfaces and responsive layout. No business
logic, routing or player changes.

## Measured in Chromium (computed styles)

| Check | Light | Dark |
| --- | --- | --- |
| App canvas | `rgb(255, 255, 255)` | `rgb(33, 33, 33)` (`#212121`) |
| Content surface | `rgb(250, 250, 252)` | `rgb(47, 47, 47)` (`#2F2F2F`) |
| Page tint outside artwork/accent | none | none |

## Breakpoint geometry

| Window width | Layout | Evidence |
| --- | --- | --- |
| 390 | compact | sidebar absent, tab bar at `y=808` of 844, greeting spans `x=16..374`, no account chip in the greeting, no horizontal overflow |
| 768 | hybrid | icon rail, greeting starts after the rail, account chip trailing the greeting, album facts hidden, no horizontal overflow |
| 1440 | minimal | 252px sidebar, greeting starts at `x=292`, account chip at the top right, album facts column visible, no horizontal overflow |

The featured wash is 54% of the card at 0.24 alpha in light / 0.20 in dark, so
the cover stays the brightest object on the page.

## Interaction

- Tapping the featured **Play** button starts the shared player and updates the
  mini player without leaving `/`.
- Artwork hover/press/focus still run through `Interactive`; the greeting
  account chip uses the same interaction primitive.

## Checks

- `npm run typecheck`, `npx eslint .`, `npm test` (45 tests): clean.
- Runtime console: no application errors.

Screenshot capture was unavailable in this session because the desktop review
window was hidden, so verification used computed DOM styles and geometry rather
than captured images.
