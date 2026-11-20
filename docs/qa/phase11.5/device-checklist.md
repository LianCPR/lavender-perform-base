# Device checklist — material, lighting, refraction

This host has no iOS or Android build, no simulator and no Safari, so the checks
below are the ones that still have to happen on hardware. Everything here is
listed because it was **not** verified, not because it is suspected of failing.

## iOS (Safari + native app)

1. **Web, Safari**: open the app on a phone. Confirm the tab bar and mini player
   still clip the bevel to the pill radius (Safari composites a transformed
   `backdrop-filter` differently from Chromium; this is the highest-risk item).
2. **Web, Safari**: scroll a list with artwork under the chrome. Check the bevel
   strip does not flicker or detach during momentum scrolling.
3. **Native app**: the bar should show tint, top bloom, graded rim and the scroll
   settle, and **no** edge magnification — `BlurView` cannot re-sample its
   backdrop. Confirm that reads as a deliberate material rather than a missing
   effect.
4. **Native app**: toggle Reduce Transparency and Increase Contrast. Both should
   switch the chrome to the opaque surface with its stronger border; the bevel is
   absent in that state by design.
5. **Native app**: with Reduce Motion on, scroll and tap. The chrome should jump
   between expanded/settled instead of animating, and the bloom should not fade.

## Android (native app + Chrome)

1. **Blur target**: confirm the bar blurs the page (not its own tint) on API 31+,
   and that it degrades to the tint-only material below 31.
2. **Cost**: scroll a cover-heavy screen for ~30s and watch for dropped frames.
   The two backdrop passes are the cost; if it stutters, the `(update: slow)`
   guard does not fire on Android WebView and a manual switch is needed.
3. **High text contrast**: `isHighTextContrastEnabled` is read once at mount —
   toggle it, restart, and confirm the opaque fallback.
4. **Chrome**: repeat the Safari items 1–2 on a mid-range Android device.

## Both

- Different wallpapers/covers behind the bar: the label halo must keep tab labels
  readable over a dark cover **and** keep them from looking outlined over white.
- 320px width: the accent rule under the selected tab must not collide with the
  label, and the bevel must not show a seam at the rounded ends.
- Rotate to landscape and back: the bar re-measures, the lens must land under the
  active tab without a fly-in.
- Battery/thermals: the settle layer is opacity-only, but confirm scrolling does
  not heat the device more than before this pass.

Report anything that fails with device, OS version, browser and a screenshot; the
material tokens in `packages/design-system/src/theme/glass.ts` are where the fix
would go, not in the components.
