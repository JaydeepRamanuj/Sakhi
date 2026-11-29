---
description: Screenshot app screens at Android phone size (light + dark) and review them
---

1. Start the app (`pnpm build && pnpm start -p 3100` in the background, or `pnpm dev -p 3100`).
2. Run `node scripts/screenshots.mjs $ARGUMENTS` (defaults to all main routes). It seeds
   demo data, captures each route at Pixel 7 size in light and dark mode into
   `.screenshots/`.
3. Look at every screenshot. Check against `docs/specs/03-design-system.md`: cozy
   pastel palette, rounded shapes, warm copy, no clipped text, no horizontal scroll,
   44px touch targets, readable contrast in dark mode.
4. List concrete issues and fix them.
