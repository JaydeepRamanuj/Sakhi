# 06 — Roadmap & Backlog

The living task list. Agents: pick the first unchecked task in the lowest open phase,
implement it against the referenced spec, tick it here in the same commit.

## Phase 0 — Specs & agentic setup ✅

- [x] Product, feature, prediction, design, architecture, privacy specs
- [x] CLAUDE.md, `.claude/` settings, commands, session-start hook

## Phase 1 — MVP (local-only)

- [ ] Scaffold Next.js 16 + TS + Tailwind v4 + shadcn, pnpm, Vitest, lint/typecheck scripts
- [ ] Design tokens (light + dark), fonts, blob background, app shell, bottom nav
- [ ] Mochi mascot SVG with all expressions
- [ ] Dexie schema + repo functions + tests
- [ ] Date helpers + prediction engine + T1–T13 tests (02)
- [ ] Onboarding flow (F1)
- [ ] Home: cycle ring, prediction card, period start/end action, check-in card (F2, F3)
- [ ] Check-in screen (F5)
- [ ] Comfort screen + picker + breathing circle + grounding + 100 messages (F6)
- [ ] Calendar month view + day drawer: period days, flow, symptoms (F3, F4)
- [ ] Settings: cycle, theme, export JSON, start fresh, persistent storage (F10)
- [ ] PWA manifest, icons, service worker (offline)
- [ ] Security headers (05)

## Phase 2 — Warmth + push

- [ ] Push: VAPID, subscribe/unsubscribe/tick/test routes, Upstash store, notification plan, SW push handler (F7, 04 §6)
- [ ] GitHub Actions hourly cron workflow
- [ ] Notification settings UI
- [ ] "Open when…" letters (F8)
- [ ] Good-moments jar (F9)
- [ ] PIN lock (F11)
- [ ] Health guard-rail cards (F12)
- [ ] Add predicted dates to calendar (.ics download)
- [ ] Soft prompt to enable notifications after 3rd check-in

## Phase 3 — Insights

- [ ] Cycle history & averages (F13)
- [ ] Mood-by-cycle-day pattern
- [ ] Readable PDF/print summary export; JSON import
- [ ] Customisable symptom list

## Phase 4 — Accounts & multi-device (she asked for this)

- [ ] Supabase project, Auth (magic link + Google)
- [ ] Tombstones table + `updatedAt` merge
- [ ] Passphrase → AES-GCM encrypted sync blob, upload/download/merge (04 §7)
- [ ] "Use on another phone" flow
- [ ] Move push subscriptions to Supabase (optional)

## Phase 5 — Only if she wants

- [ ] Companion pet that grows with self-care
- [ ] Calm sounds & guided relaxation
- [ ] Gujarati copy
- [ ] AI comfort chat with strict guard-rails
- [ ] Share predictions with one trusted person

## Open questions for her

- Mascot: bunny (default), kitten or cloud? Palette "Blossom" OK?
- Notification time preference? Detailed or discreet lock-screen text?
- Should anyone else see her cycle?
- English, Gujarati or both?
