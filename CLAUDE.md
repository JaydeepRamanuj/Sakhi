# Sakhi — agent guide

Sakhi is a private, local-first PWA period tracker with daily mood check-ins and comfort
responses, built for one person on Android. Read `docs/specs/00-overview.md` first; the
specs in `docs/specs/` are the source of truth. The backlog is `docs/specs/06-roadmap.md`.

## Commands

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm test           # vitest run
pnpm typecheck      # tsc --noEmit
pnpm lint           # eslint
pnpm build          # next build
pnpm check          # typecheck + lint + test (run before every commit)
```

## Hard rules

1. **Privacy** (`docs/specs/05-privacy-security.md`): no analytics, trackers, CDNs or
   third-party scripts; health data never leaves the device; server routes only ever
   receive push subscription + timezone + time. Do not add a dependency that phones home.
2. **shadcn components first.** Use `src/components/ui/*` (Select, Dialog, Drawer,
   Slider, Switch, ToggleGroup, Calendar…) — never native `<select>`, `<input type=range>`,
   `<dialog>` etc. Add missing ones with `pnpm dlx shadcn@latest add <name>`.
3. **Design tokens only.** Colours come from CSS variables in `src/app/globals.css`
   (`bg-cream`, `text-cocoa`, `bg-rose`…). No raw hex in components.
4. **Copy voice**: kind older sister, short, warm, never clinical, never guilt
   (`docs/specs/03-design-system.md §6`). No red error states for her data.
5. **Dates** are local calendar days as `YYYY-MM-DD` strings; use helpers in
   `src/lib/dates.ts`. Never `new Date("YYYY-MM-DD")` (UTC parse bug).
6. **Data access** goes through `src/lib/db/repo.ts`; components read with `useLiveQuery`.
   Every write sets `updatedAt`.
7. **Pure domain logic** (`lib/cycle`, `lib/comfort`, `lib/dates`) has Vitest tests; add a
   test with every behaviour change.
8. **Motion** must respect `prefers-reduced-motion` (use `useReducedMotion` from `motion/react`).
9. Not a medical tool: predictions are ranges; never add ovulation/fertility features.

## Workflow

- Pick the first unchecked roadmap task in the lowest open phase (or what the user asks),
  implement against its spec, run `pnpm check` and `pnpm build`, tick the roadmap box in the same commit.
- If a spec is wrong or a decision changes, update the spec (and the decisions log in
  `00-overview.md`) in the same commit.
- For UI work, run `/ui-check` to screenshot at Android phone size and look at it.
- Commit messages: imperative, short subject, body explaining why.

## Layout

```
docs/specs/        specs (source of truth)    src/lib/cycle/   prediction engine
src/app/(app)/     screens with bottom nav    src/lib/comfort/ comfort picker
src/components/    ui/ (shadcn), mochi/, …    src/content/     messages, moods, prompts
public/sw.js       service worker (push, offline)
```

## Next 16 gotchas (learned the hard way)

- `cacheComponents` keeps previously visited routes mounted while hidden; when they become
  visible again, effects re-run with possibly stale `useLiveQuery` values. Re-check the
  database before doing redirects or other side effects based on live data.
- Lint (React Compiler rules) rejects `setState` inside effects; derive state during
  render or use the "adjust state while rendering" pattern instead.
- Read `node_modules/next/dist/docs/` before using an unfamiliar Next API (see AGENTS.md).
- `pnpm start` fails silently into an old server if the port is taken — kill old servers first.
