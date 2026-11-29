# 01 — Feature Specification

Each feature lists its phase, behaviour, and acceptance criteria (AC). "She" = the user.
Phases are defined in [06-roadmap.md](06-roadmap.md).

---

## F1. Onboarding (Phase 1)

A 4-step, skippable, swipeable flow shown on first launch.

1. **Welcome** — Mochi waves. "Hi love, I'm Sakhi. I'll keep track of your cycle and keep you company on the hard days."
2. **Last period** — "When did your last period start?" calendar picker; "I don't remember" allowed.
3. **Usual cycle** — "How long is your cycle usually?" shadcn Select 21–40, default 28; "Not sure" → 28. Period length Select 2–10, default 5.
4. **Promise** — privacy promise in plain words + "Not for contraception" line + "Let's begin".

AC
- [ ] Completing onboarding writes `settings.onboarded = true` and (if given) a `periods` row.
- [ ] Skipping any step uses defaults; the app is fully usable after skipping.
- [ ] Onboarding never asks for name, email, age or location.

## F2. Home (Phase 1)

- Greeting by time of day ("Good morning, love").
- **Cycle ring**: soft circular ring, segments coloured rose (period days), lavender (predicted next period), peach dot = today. Centre: "Day 12" and a phase word.
- **Prediction card**: "Next period in about 6 days · Dec 3 – 7" (or "early guess" badge when < 2 cycles logged). When inside the predicted range: "Your period may come any day now." When late: "Running a little late — that's really common."
- **Primary action**: big pill button — "My period started" / "My period ended" (contextual).
- **Check-in card**: if not checked in today → "How are you feeling today?" with Mochi; else today's moods + "See your comfort".
- **Comfort of the day** card with one message in Fraunces.

AC
- [ ] Ring and card update reactively when a period is logged (no reload).
- [ ] With zero data, the home shows a friendly empty state, not zeros or errors.
- [ ] Late state never uses red or warning icons.

## F3. Period logging (Phase 1)

- "Period started" creates a period with `startDate = today` (date can be changed in a Drawer with a calendar before confirming).
- "Period ended" sets `endDate` on the open period.
- If no end is logged, a period auto-closes after `max(10, medianLength + 3)` days for prediction purposes (never silently written).
- **Calendar screen**: month view; rose = logged period days, lavender = predicted, ring = today. Tap a day → Drawer to: mark/unmark period day, set flow (light / medium / heavy), symptoms, mood log for that day.
- Editing past periods: tap any period day → edit start/end or delete with a gentle confirmation Dialog.

AC
- [ ] Two periods cannot overlap; editing that would overlap shows a soft inline message.
- [ ] Start date cannot be in the future.
- [ ] Prediction re-computes on every change.

## F4. Symptoms & flow (Phase 1)

Cute icon chips (toggle group), multi-select:
cramps, headache, bloating, back pain, tiredness, acne, cravings, tender breasts, nausea, trouble sleeping.
Flow: light / medium / heavy / spotting (single select).

AC
- [ ] Logged per day in `dayLogs.symptoms` and `dayLogs.flow`.
- [ ] Symptoms list can be customised later (Phase 3); data model stores string ids.

## F5. Daily mood check-in (Phase 1)

- Entry points: home card, bottom nav "+", notification tap (`/check-in`).
- Step 1: "How are you feeling?" — pick **1–3** feelings from chips:
  happy, calm, loved, tired, sad, emotional, anxious, irritable, in pain, lonely.
- Step 2 (optional, same screen): energy shadcn Slider 1–5 (with little icons), one-line note (max 140 chars).
- "Done" → writes `dayLogs` for today (merges with existing) → navigates to **Comfort**.
- Mochi's expression mirrors the strongest selected mood live while choosing.

AC
- [ ] Achievable in ≤ 3 taps (one mood + Done).
- [ ] Checking in twice in one day updates the same day log (multiple check-ins allowed during her period; latest moods win, notes append).
- [ ] Choosing a 4th mood gently replaces nothing — chips beyond 3 are disabled with "pick up to 3".

## F6. Comfort response (Phase 1 — the heart)

Given today's moods (+ cycle phase), show:

1. Mochi in the matching expression.
2. A **comfort message** (Fraunces, large).
3. One **small action card** relevant to the mood (see table).
4. An **"Open when…" letter** if one matches (Phase 2).
5. Buttons: "Another message 💗", "Save to good-moments jar" (for happy/calm/loved), "Back home".

| Mood | Action card |
|------|-------------|
| in pain | Hot-water-bag reminder; 3-minute gentle stretch steps; "sip something warm" |
| sad / emotional | 4-7-8 breathing circle; warm message |
| anxious | 5-4-3-2-1 grounding walkthrough; slow breathing circle |
| irritable | "Take 5 minutes for yourself" timer; permission message |
| tired | Permission to rest; "tiny to-do list of one thing" input |
| lonely | Note from family (Phase 2); "text someone you love" nudge |
| happy / calm / loved | Celebrate (gentle confetti), save to jar |

Picking rules (deterministic, testable — `lib/comfort/pick.ts`):
- Primary mood = first selected mood by priority: in pain > sad > anxious > lonely > emotional > irritable > tired > happy > loved > calm.
- Candidate messages = tagged with primary mood, preferring ones also tagged with current phase.
- Avoid repeating any message shown in the last 14 days (`settings.recentMessageIds`).

AC
- [ ] At least **100** hand-written messages ship in v1 (≥ 8 per mood).
- [ ] Breathing circle runs 4-7-8 with text cues; reduced-motion shows a static guided text version.
- [ ] Works fully offline.

## F7. Notifications (Phase 2)

Android PWA push. She opts in from Settings or a soft prompt after the 3rd check-in (never on first launch).

Types (all text decided on device by the service worker):
- **Daily check-in** at her chosen time (default 20:30): rotating gentle prompts ("Hey love, how's your heart today?").
- **Period soon**: `reminderDaysBefore` (default 2) days before the predicted range start: "Your period may arrive soon. Pack a pad and be kind to yourself 🌸".
- **During period**: kinder copy ("How's your tummy today? I'm here.").
- Quiet: none if she already checked in today (except period-soon).

Settings: on/off, time (shadcn Select in 30-min steps), period-soon on/off, days before (1–3).

AC
- [ ] Notification tap opens `/check-in` (or `/` for period-soon).
- [ ] Turning off notifications deletes the subscription server-side.
- [ ] Without push configured on the server, the Settings toggle is hidden and an in-app banner is used instead.

## F8. "Open when…" letters (Phase 2)

- Family write letters inside the app (on her phone, or later via share link): `openWhen` ∈ {sad, in pain, lonely, anxious, missing home, happy, any}, title, body, from.
- Sealed envelope UI; opening is a little animation. A letter is surfaced on Comfort when mood matches; she can also browse all.
- Mark as "read" but always re-readable.

## F9. Good-moments jar (Phase 2)

- Happy/calm/loved check-ins offer "Save to jar" with optional one line.
- Jar screen: glass jar with floating paper hearts; tap one to read. On sad days Comfort offers "Read a good moment".

## F10. Settings (Phase 1)

- Cycle: usual cycle length, period length (Selects).
- Notifications (Phase 2).
- Privacy: PIN lock on/off (Phase 2), export JSON, export readable summary (Phase 3: PDF), **delete everything** (double-confirm Dialog).
- Appearance: light / dark (warm plum night) / system.
- About: "Not for contraception", "Your data lives on this phone".
- Persistent storage: request `navigator.storage.persist()` and show status.

## F11. PIN lock (Phase 2)

4-digit PIN, stored as salted PBKDF2 hash. Locks on cold start and after 5 minutes in background. Forgot PIN → only option is "delete everything" (it's local data) — explained clearly at setup.

## F12. Health guard-rails (Phase 2)

Calm cards, never pop-ups:
- Cycles outside 21–35 days for 3 of last 6 cycles → "Worth mentioning to a doctor at your next visit".
- A period lasting > 8 days, or heavy flow 3+ days in a row.
- Sad/anxious logged 10+ of the last 14 days → "You've been carrying a lot. Talking to someone you trust can really help." (+ optional helpline line, India: Tele-MANAS 14416).

## F13. Insights (Phase 3)

Cycle history list, averages (cycle length, period length, regularity), and "how you usually feel on day N" mood pattern.

## F14. Accounts & sync (Phase 4)

Optional sign-in (Supabase: email magic link / Google) to access data on another phone. Data is encrypted on the device with a key derived from her **sync passphrase** before upload; the server only stores ciphertext. See [04-architecture.md §7](04-architecture.md) and [05-privacy-security.md](05-privacy-security.md).

## F15. Later ideas (Phase 5, only if she wants)

Companion pet that grows with self-care, calm sounds, guided relaxation, Gujarati copy, optional AI comfort chat with strict guard-rails, sharing predictions with one trusted person.
