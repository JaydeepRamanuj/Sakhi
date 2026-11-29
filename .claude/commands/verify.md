---
description: Run all quality gates (typecheck, lint, tests, build) and a privacy scan
---

Run `pnpm check` then `pnpm build`. Then scan for privacy-rule violations:

- `grep -rnE "https?://" src public --include=*.ts --include=*.tsx --include=*.js` — any
  runtime request to a third-party origin is a violation (links in copy are fine).
- No analytics/telemetry packages in `package.json`.
- No raw hex colours in `src/components` outside `ui/` and `mochi/`.
- No native `<select>`, `<input type="range">`, `<dialog>` in `src`.

Report each gate as pass/fail with the failing output, and fix failures if asked.
