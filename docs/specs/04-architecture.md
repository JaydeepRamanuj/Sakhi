# 04 — Architecture

## 1. Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16, App Router, TypeScript strict, React 19 |
| Styling | Tailwind CSS v4 + shadcn/ui (new-york style, CSS variables) |
| Local data | Dexie 4 + dexie-react-hooks (`useLiveQuery`) |
| Dates | date-fns 4 (local calendar days as `YYYY-MM-DD` strings) |
| Motion | `motion` |
| Icons | lucide-react |
| PWA | Web App Manifest (`src/app/manifest.ts`) + hand-written `public/sw.js` |
| Push | Web Push (VAPID) via `web-push` in a Next route handler |
| Push store | Upstash Redis (REST) behind `PushStore` interface; in-memory fallback in dev |
| Scheduler | GitHub Actions cron (hourly) → `POST /api/push/tick` with `CRON_SECRET` |
| Tests | Vitest (+ fake-indexeddb for Dexie tests) |
| Package manager | pnpm |
| Hosting | Vercel |

## 2. Folder layout

```
src/
  app/
    layout.tsx            # fonts, theme, providers, SW registration
    manifest.ts           # PWA manifest
    globals.css           # tokens + Tailwind theme
    (app)/                # screens with bottom nav
      page.tsx            # Home
      calendar/page.tsx
      check-in/page.tsx
      comfort/page.tsx
      settings/page.tsx
    onboarding/page.tsx
    api/push/
      subscribe/route.ts
      unsubscribe/route.ts
      tick/route.ts       # called by cron; sends content-free nudges
      test/route.ts       # sends one test push to a given subscription
  components/
    ui/                   # shadcn generated components (do not hand-edit beyond theming)
    mochi/                # mascot SVG + expressions
    cycle/                # CycleRing, PredictionCard, CalendarMonth
    mood/                 # MoodChips, EnergySlider
    comfort/              # ComfortMessage, BreathingCircle, Grounding, ActionCard
    layout/               # BottomNav, AppShell, Blobs, PageTransition
  lib/
    db/                   # Dexie schema, repositories, export/import
    cycle/                # prediction (pure) + tests
    comfort/              # picker (pure) + tests
    dates.ts              # local-day helpers + tests
    notifications/        # client: permission, subscribe, write notification plan
    push/                 # server: web-push wrapper, PushStore implementations
  content/
    messages.ts           # 100+ comfort messages, tagged
    moods.ts              # mood/symptom definitions (id, label, emoji, tint, mascot)
    prompts.ts            # notification copy
public/
  sw.js                   # service worker
  icons/                  # PWA icons (maskable)
```

## 3. Data model (Dexie, DB name `sakhi`, version 1)

```ts
periods:  '++id, startDate, endDate'
  { id?: number; startDate: string; endDate?: string; createdAt: number; updatedAt: number }

dayLogs:  '&date'
  { date: string; moods: MoodId[]; energy?: 1|2|3|4|5; symptoms: SymptomId[];
    flow?: 'spotting'|'light'|'medium'|'heavy'; note?: string; checkInAt?: number; updatedAt: number }

letters:  '++id, openWhen, readAt'
  { id?: number; openWhen: LetterTrigger; title: string; body: string; from: string;
    createdAt: number; readAt?: number }

moments:  '++id, createdAt'
  { id?: number; text: string; moods: MoodId[]; date: string; createdAt: number }

settings: '&key'   // single row, key = 'app'
  { key: 'app'; onboarded: boolean; usualCycleLength: number; usualPeriodLength: number;
    reminderDaysBefore: number; theme: 'light'|'dark'|'system';
    notifications: { enabled: boolean; time: 'HH:mm'; periodSoon: boolean };
    pinHash?: string; pinSalt?: string; recentMessageIds: string[]; schemaVersion: 1 }
```

Rules
- Every write goes through `src/lib/db/repo.ts` functions (never `db.table.put` from components).
- Each write bumps `updatedAt` (needed for Phase 4 sync merge).
- Migrations: bump Dexie version, add an `upgrade()`; never rename fields in place.

## 4. Rendering model

All health-data screens are **client components** reading Dexie with `useLiveQuery`.
Server components are used only for the static shell. Nothing about her data is ever
rendered on, or sent to, the server.

## 5. PWA

- `manifest.ts`: name "Sakhi", short_name "Sakhi", `display: standalone`, `theme_color #FFF8F3`,
  `background_color #FFF8F3`, icons 192/512 + maskable, `start_url "/"`, shortcuts: "Check in".
- `public/sw.js` (versioned `CACHE = 'sakhi-v<N>'`):
  - **install**: precache `/`, `/offline`, icons.
  - **fetch**: `/_next/static/*` & fonts → cache-first; navigations → network-first with cache fallback (then `/`); `/api/*` → network only.
  - **push**: see §6.
  - **notificationclick**: focus an existing window or open `data.url`.
- Registered in production only (`NEXT_PUBLIC_ENABLE_SW=1` to test in dev).
- `navigator.storage.persist()` requested after onboarding.

## 6. Push notifications (privacy-preserving)

```
 Phone (PWA)                                   Server (Vercel)              GitHub Actions
 ───────────                                   ───────────────              ──────────────
 app computes "notification plan"  ─┐
 (next 60 days: which days are       │  stored locally in Cache Storage
  soon/period, whether checked-in)  ─┘  key: /__sakhi/plan.json

 subscribe ──► POST /api/push/subscribe {subscription, tz, time} ──► PushStore
                                                                     (Upstash)
                                              ◄── hourly POST /api/push/tick (CRON_SECRET)
                                              for each sub whose local time == its time:
 sw "push" event ◄── web-push payload {"t":"nudge"} (no health data)
 sw reads plan.json → picks copy → showNotification()
```

- The **server stores**: endpoint, keys, IANA timezone, `HH:mm`, createdAt. Nothing else.
- Payload is always `{"t":"nudge"}` or `{"t":"test"}`.
- Service worker decision (in order):
  1. If today ∈ `plan.soonDays` and `periodSoon` → period-soon copy, `url: "/"`.
  2. Else if today ∈ `plan.periodDays` → during-period copy, `url: "/check-in"`.
  3. Else if `plan.checkedInDays` includes today → a soft "goodnight" copy (Chrome requires a visible notification for every push).
  4. Else → daily check-in prompt, `url: "/check-in"`.
- The plan is rewritten by the app on every data change and on app open.
- Matching "local time": tick runs hourly at :00 and :30 (two cron entries) and sends to subs whose time falls in `[now, now+30min)` in their timezone; dedupe key `sent:<endpoint-hash>:<local-date>` with 36h TTL.
- Expired subscriptions (404/410 from push service) are deleted.
- Env: `VAPID_PUBLIC_KEY` (also `NEXT_PUBLIC_VAPID_PUBLIC_KEY`), `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- If VAPID vars are missing, `/api/push/*` returns 503 and the UI hides the push toggle.

## 7. Phase 4 — accounts & encrypted sync (design)

- **Auth**: Supabase Auth (email magic link + Google). Session only identifies the user.
- **Key**: on first sync she sets a *sync passphrase*. `key = PBKDF2-SHA256(passphrase, salt, 600k)` → AES-GCM 256 (WebCrypto). Salt stored server-side (not secret).
- **Blob**: full export (`periods, dayLogs, letters, moments, settings minus pin`) → JSON → gzip (CompressionStream) → AES-GCM → `sync_blobs(user_id, version, iv, ciphertext, updated_at)` with RLS `user_id = auth.uid()`.
- **Merge**: last-writer-wins per record by `updatedAt`; deletions tracked via a `tombstones` table added in the same migration.
- **New phone**: sign in → enter passphrase → download, decrypt, merge.
- Forgotten passphrase = server data unrecoverable (by design); local data unaffected.
- Push subscriptions may then move from Upstash to a Supabase table.

## 8. Testing & quality gates

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` must pass before every commit.
- Domain logic (`lib/cycle`, `lib/comfort`, `lib/dates`, `lib/db/repo`) has unit tests.
- Manual check on an Android device / Chrome DevTools device mode for each UI phase.
