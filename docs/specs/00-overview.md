# Sakhi — Product Overview

> *Sakhi* (સખી / सखी) means "close friend". The app is a gentle period tracker that
> also asks how she feels and answers with comfort.

Source research: [`docs/research/original-plan.md`](../research/original-plan.md).

## 1. Vision

"A soft hug in an app." Accurate enough to trust as a tracker, warm enough that
opening it feels like talking to a kind older sister, and private enough that
nothing leaves her phone unless she chooses.

## 2. Primary user

- One person (the builder's sister), on **Android**, using the app as an
  **installed PWA**.
- Wants: next-period prediction, a daily mood check-in, comfort matched to her
  mood, **push notifications**, and (later) **the same data on another phone**.
- Does not want: pregnancy/fertility/sex features, paywalls, nagging, clinical tone.

## 3. Product principles

1. **Comfort first, data second.** Every screen answers "how does this make her feel?"
2. **Private by default.** Local-first storage, no analytics, no third-party scripts.
3. **Honest uncertainty.** Predictions are a range, labelled as estimates. Never alarm.
4. **Never punish.** No streaks that break, no guilt copy, no red error states for missed logs.
5. **Ten seconds.** The daily check-in must take ≤ 10 seconds.
6. **Calm motion.** Slow, soft, and always respectful of reduced-motion.

## 4. Non-goals

- Not a medical device, not contraception, no ovulation / fertile-window prediction.
- No social feed, no ads, no third-party analytics, ever.
- No AI in the MVP.

## 5. Decisions log

Decisions taken autonomously while turning the research plan into specs. Each one can
be revisited; the spec file that owns it is listed.

| # | Decision | Why | Owner spec |
|---|----------|-----|-----------|
| D1 | App name **Sakhi**, discreet icon (a soft moon/flower, no blood drop) | Matches repo; neutral on a shared home screen | 03 |
| D2 | **Next.js 16 (App Router) + TypeScript**, deployed on **Vercel** — *not* static export | Push notifications need small server routes | 04 |
| D3 | **Tailwind v4 + shadcn/ui** components everywhere (Select, Dialog, Drawer, Slider, Calendar, Switch…) — no native form controls | Consistent, accessible, themeable | 03 |
| D4 | **Dexie (IndexedDB)** is the source of truth for all health data | Local-first, offline, reactive | 04 |
| D5 | **Hand-written service worker** (`public/sw.js`) instead of Serwist | Next 16 builds with Turbopack; we need custom push + notification logic and a tiny cache strategy, which is simpler to own | 04 |
| D6 | **Privacy-preserving push**: the server stores only a push subscription, timezone and preferred time. It sends a *content-free* daily nudge; the service worker decides what to say from a locally-written "notification plan" | The server never learns anything about her cycle or mood | 04, 05 |
| D7 | Push storage: **Upstash Redis** (REST) behind a small `PushStore` interface; scheduler = **GitHub Actions hourly cron** calling a secret-protected endpoint | Free tiers; Vercel Hobby cron is daily-only | 04 |
| D8 | Login + multi-device in **Phase 4** using **Supabase Auth** and an **end-to-end-encrypted** sync blob | She asked for cross-phone access later; E2E keeps the privacy promise | 04, 05 |
| D9 | Mascot: **"Mochi" the bunny**, inline SVG with 8 expressions, swappable | Cute, cheap to render, animatable | 03 |
| D10 | Fonts: **Nunito** (UI) + **Fraunces** (comfort messages) via `next/font` (self-hosted at build) | No runtime Google request → no third-party call | 03, 05 |
| D11 | Comfort content is **hand-written, bundled JSON/TS**, tagged by mood and cycle phase | No AI needed, works offline | 01 |
| D12 | English first; copy lives in one `content/` module so Gujarati can be added | Open question in research | 01 |
| D13 | **Vitest** for domain logic (prediction, dates, comfort picking); Playwright smoke test later | Dates are where bugs hide | 04 |
| D14 | pnpm as package manager | Fast, strict | 04 |
| D15 | Pin `web-push@3.6.7`, not the 3-week-old 4.0.0 | 4.0 changed its export shape; stable, typed version preferred | 04 |
| D16 | Push tick every 30 min (GitHub Actions `0,30 * * * *`), times in 30-min steps | Matches the time picker; one nudge per local day (dedupe key) | 04 |

## 6. Spec index

| File | Contents |
|------|----------|
| [01-features.md](01-features.md) | Functional spec + acceptance criteria per feature |
| [02-prediction.md](02-prediction.md) | Cycle prediction algorithm + test cases |
| [03-design-system.md](03-design-system.md) | Palette, type, motion, mascot, copy voice, screens |
| [04-architecture.md](04-architecture.md) | Stack, folders, data model, PWA, push, future sync |
| [05-privacy-security.md](05-privacy-security.md) | Privacy rules, threat model, health guard-rails |
| [06-roadmap.md](06-roadmap.md) | Phased task list (the living backlog) |
