# Period & Comfort App — Research and Build Plan

Nov 29, 2026 · @Jd

## Summary

Build a private, local-first web app (installable PWA) that predicts her next period, asks how she feels each day, and answers each mood with comfort, a small self-care action and a warm note. The market already does tracking well; the gap is a tracker that is gentle, emotionally supportive and genuinely private.

- **Core loop:** log period days → predict the next one with a range → daily 10-second mood check-in → a comfort response matched to that mood.
- **Differentiator:** a cute companion character plus personal "open when" notes from family, inspired by Finch's self-care pet rather than by medical trackers.
- **Privacy:** data stays on her phone by default (no account, no analytics, no ads), with optional encrypted backup later.
- **Stack:** Next.js + Tailwind + shadcn, IndexedDB on device, deployed on Vercel. MVP is roughly 2–3 weekends of work.
- **Not a medical or birth-control tool:** predictions are estimates, and the app says so.

## What's on the market

No popular app combines accurate tracking, real privacy and emotional comfort in one place: trackers are clinical or data-hungry, and the comforting apps (Finch) don't track cycles.

| App | What it does well | Where it falls short for us | Idea to borrow |
| --- | --- | --- | --- |
| [Flo](https://flo.health/flo-accuracy) | Most features; predictions get more accurate as she logs; widens the window when cycles are irregular | Most data-hungry tracker; long privacy history (FTC 2021, class action 2025) | Honest uncertainty: show a wider range when unsure |
| [Clue](https://apps.apple.com/app/id657189652) | Science-backed, phase education, separate controls for research, analytics and ads | Feels like a data tool, not a friend | Explaining what each cycle phase means |
| [Stardust](https://apps.apple.com/app/id1495829322) | Beautiful, fun copy people keep notifications on for; friend and partner sync; phase-based energy tips | Mozilla privacy score 2/10; astrology focus | Playful, funny notification tone; optional sharing with one trusted person |
| [Euki](https://www.digitaltrends.com/phones/stardust-flo-and-other-popular-period-trackers-flunk-mozillas-latest-privacy-test/) | Nonprofit, open source, all data on device, no account; Mozilla 10/10 | Plain, minimal design | Local-only storage, no sign-up |
| [Finch](https://apps.apple.com/app/id1528595748) | Cute self-care pet; morning mood check-ins; tiny self-care exercises; mood trends; quotes | No cycle tracking | A companion she cares for by caring for herself |
| [Musa](https://apps.apple.com/app/id6504586102), [Mooni](https://apps.apple.com/app/id6759365917), [Pinkllama](https://apps.apple.com/app/id1485208453) | Newer cute trackers: a self-care dragon, phase-based breathwork, a llama whose mood changes | Small apps; pregnancy and sexual features she may not want | A mascot whose expression mirrors her mood |
| [Bearable](https://bearable.app/?p=19818) | Custom moods and symptoms, can hide triggering metrics, PIN lock, export | Analytical, not soothing | Hide-what-you-don't-want settings, PIN lock |

Common complaints in reviews: paywalls on basic features, unwanted pregnancy and sex features, data lost after updates or server problems, and constant nagging notifications.

## Privacy lessons and our stance

The biggest lesson from the market is that period and mood data leaks through analytics SDKs, so our app ships with none.

- **Flo:** the [FTC found](https://www.ftc.gov/news-events/news/press-releases/2021/01/developer-popular-womens-fertility-tracking-app-settles-ftc-allegations-it-misled-consumers-about) it shared health data with marketing and analytics firms, including Facebook, despite promising privacy. A [class action followed in 2025](https://www.malwarebytes.com/fr/blog/news/2025/09/google-and-flo-to-pay-56-million-after-misusing-users-health-data).
- **Stardust:** Mozilla found it sent moods, symptoms and pregnancy status to an analytics firm ([July 2026 review](https://www.digitaltrends.com/phones/stardust-flo-and-other-popular-period-trackers-flunk-mozillas-latest-privacy-test/)). Stardust disputes this.
- **Period Calendar:** the only ad-supported app Mozilla tested; it sends device details to ad networks as soon as it opens.
- **Euki** scored 10/10 by keeping everything on the device with no account.

Our rules:

1. Data lives on her phone (IndexedDB). No account needed to use the app.
2. No analytics, ads, trackers or third-party scripts. No location permission.
3. Optional PIN or passcode lock on open; a discreet app name and icon.
4. One-tap export (JSON and a readable PDF) and one-tap "delete everything".
5. Any later cloud backup is opt-in and end-to-end encrypted with her passphrase, so even you, as the developer, can't read it.
6. If an AI chat is ever added, mood text goes to the model only when she presses send, and the app says so plainly.

## Feature plan

The app has three parts: track the cycle, check in on her feelings, and comfort her based on what she says. The MVP needs only the items marked MVP.

**1. Cycle tracking**

- MVP: tap "Period started" and "Period ended"; edit past dates on a calendar.
- MVP: home screen shows "Next period in about 6 days (Dec 3–7)" and a soft cycle ring with today's day number.
- MVP: flow (light, medium, heavy) and common symptoms (cramps, headache, bloating, back pain, tiredness, acne, cravings), each a cute icon chip.
- MVP: gentle reminder 2 days before the predicted start: "Your period may arrive soon. Pack a pad and be kind to yourself."
- Later: phase card (menstrual, follicular, ovulation, luteal) explaining what she might feel, Clue-style.
- Later: cycle history and averages (cycle length, period length, how regular).

**2. Mood check-ins**

- MVP: once a day (more often during her period), a soft prompt: "How are you feeling today?"
- MVP: pick 1–3 feelings from emoji-style chips: happy, calm, tired, sad, irritable, anxious, emotional, in pain, lonely, loved. Optional energy slider and a one-line note.
- MVP: the companion mirrors the mood (sleepy, teary, smiling) so she feels seen.
- Later: mood calendar and "how you usually feel on day 1–3" pattern, so low days feel expected rather than scary.

**3. Comfort and support** (the heart of the app)

| She feels | The app responds with |
| --- | --- |
| In pain / cramps | Hot-water-bag reminder, a 3-minute gentle stretch, "drink something warm" |
| Sad / emotional | A warm message, a 4-7-8 breathing circle, an "open when you're sad" note from family |
| Anxious | Grounding exercise (5 things you can see…), slow breathing animation |
| Irritable | "It's okay to feel this. Take 5 minutes for yourself", a calm sound |
| Tired | Permission to rest, a nap or early-sleep nudge, a tiny to-do list of one thing |
| Lonely | A note from you or family, a prompt to text a friend |
| Happy / calm | Celebrate it, save it to a "good moments" jar to reread on hard days |

- MVP: a library of 100+ short comfort messages and affirmations, written by hand (no AI needed), tagged by mood and cycle day.
- MVP: "Open when…" letters: you and family write notes inside the app (open when sad, in pain, missing home), shown at the right moment. This is the feature no store app can copy.
- Later: a companion pet that grows when she checks in or does a self-care action, Finch-style, never punishing missed days.
- Later: calming tools: breathing circle, rain or ocean sounds, a short guided body relaxation.
- Later: optional AI comfort chat with a strict, warm system prompt (see Risks).

## How period prediction works

A simple average of her recent cycle lengths, added to her last start date, is as good as most commercial apps, and the trick is to show a range rather than a single day.

- Most apps average recent cycle lengths and add that to the last period's start; there is no convincing published evidence that machine learning beats a simple average ([source](https://acibademinternational.com/blog/period-and-fertility-apps-how-accurate-are-their-predictions-and-who-sees-your-data/)).
- For regular cycles predictions land within 1–2 days; with cycles ranging 26–33 days they can miss by 3 or more.
- Only about 13% of cycles in a 600,000-cycle analysis were exactly 28 days, so never assume 28 once she has her own data.
- Normal cycles range from 21 to 35 days ([source](https://dev.to/alphashark/menstrual-cycle-tracking-is-pattern-recognition-with-biological-noise-412i)).

Algorithm for v1:

1. Cycle length = days between consecutive period start dates. Ignore gaps over 60 days (she probably forgot to log).
2. Use the median of the last 6 cycles (fewer if that's all she has). Median resists one odd month.
3. Next start = last start + median. Range = ± the standard deviation, at least ±1 day, at most ±7.
4. Period length = median of logged period lengths (default 5 days).
5. With 0–1 cycles logged, ask in onboarding "How long is your cycle usually?" (default 28) and label the prediction "early guess".
6. If the period is late beyond the range, say "Running a little late, that's common", never alarm.

```latex
\text{next start} = \text{last start} + \operatorname{median}(L_{n-5},\dots,L_n) \pm \sigma
```

Skip ovulation and fertile-window predictions entirely: calendar-only apps get them wrong often, and she doesn't need them.

## Design direction: calm, warm, cute

Aim for "a soft hug in an app": pastel, rounded and slow, but still clear enough to trust as a real tracker. Designers note the tension: too medical feels cold and stressful, too cute loses credibility ([Cansaas case study](https://contra.com/p/RE3FMvAe-period-tracker-mobile-app)).

| Element | Choice |
| --- | --- |
| Palette | Blush pink #F9D9DC, peach #FFE3D3, lavender #E6DDF6, cream background #FFF8F3, rose accent #E58A9B for period days, warm brown text #5A4545 |
| Colour as meaning | Rose = period days, lavender = predicted days, peach = today; readable at a glance |
| Type | Rounded sans for UI (Nunito or Quicksand), a soft serif (Fraunces) for comfort messages |
| Shapes | Large radius (16–24 px) cards, pill buttons, blob backgrounds, no sharp lines |
| Companion | One mascot (a bunny, kitten or cloud) with 6–8 expressions: happy, sleepy, teary, cosy in a blanket, holding a hot-water bag, cheering |
| Motion | Slow 300–500 ms ease, a breathing circle, gentle confetti only for good moments; respect reduced-motion |
| Copy voice | A kind older sister: short, warm, never clinical. "Hey love, how's your tummy today?" not "Log symptoms" |
| Dark mode | Warm plum-brown night theme for checking in at bedtime |

Ask your sister to pick the mascot and palette from 2–3 options; it's her space, and choosing it makes her more likely to use it. Mock up the home, check-in and comfort screens first and show her before building.

## Tech stack and architecture

Build it as a Next.js PWA in your usual stack, with all data in IndexedDB on her phone and no server for the MVP.

&#91;embedded content: app architecture · phone first, cloud optional\]

The phone app works fully offline; the cloud boxes are added only if she wants backup, push reminders or notes from family.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router, static export) + TypeScript | Your main stack; static export needs no server |
| UI | Tailwind + shadcn: Calendar, Dialog, Drawer, Slider, Toggle Group, Select | shadcn Calendar gives the period calendar almost free |
| Local data | Dexie (IndexedDB) + dexie-react-hooks | Offline, private, reactive queries |
| PWA | Serwist (service worker + manifest) | Install to home screen, offline |
| Motion and art | Motion (Framer Motion), SVG or Lottie mascot | Soft animations, small files |
| Reminders | MVP: in-app banner + "add predicted dates to my calendar" (.ics). Later: FCM web push | Web push on iPhone needs the app installed to the home screen |
| Hosting | Vercel or Netlify free tier | Static site, nothing to pay |
| Tests | Vitest on the prediction functions | Dates are where bugs hide |

Data model (four Dexie tables):

- `periods`: id, startDate, endDate, flow per day
- `dayLogs`: date, moods\[\], energy, symptoms\[\], note
- `letters`: id, openWhen (sad, pain, lonely…), title, body, from
- `settings`: usualCycleLength, pinHash, theme, reminderDaysBefore

If reliable reminders matter more than staying on the web, the alternative is an Expo (React Native) app: it can schedule local notifications with no server, at the cost of a store build.

## Build phases

Ship a small, lovely MVP in about three weekends, put it on her phone, then add features based on what she actually uses.

**Phase 0 — Design with her (1 evening)**

- [ ] Ask what she wants it to feel like; let her pick the mascot, colours and app name
- [ ] Mock up 3 screens: home, mood check-in, comfort response
- [ ] Write the first 50 comfort messages (with her input on tone)

**Phase 1 — MVP (weekends 1–2)**

- [ ] Next.js + shadcn + Dexie scaffold, PWA manifest and service worker
- [ ] Onboarding: last period date, usual cycle length, optional PIN
- [ ] Log period start/end, calendar view, prediction with range (+ Vitest tests)
- [ ] Daily mood check-in with chips, energy slider, note
- [ ] Comfort screen matched to mood, with breathing circle
- [ ] Export and delete-all in settings

**Phase 2 — Warmth (weekend 3)**

- [ ] Mascot expressions that mirror her mood
- [ ] "Open when…" letters, written by you and family
- [ ] Good-moments jar
- [ ] Add predicted dates to calendar (.ics)

**Phase 3 — Later, only if she wants them**

- [ ] Mood and symptom patterns by cycle day
- [ ] Companion pet that grows with self-care
- [ ] Calm sounds and guided relaxation
- [ ] Encrypted backup and push reminders (Firebase)
- [ ] AI comfort chat with strict guardrails

## Risks, limits and open questions

The main risks are false confidence in predictions, losing her data, and comfort features that overreach; each has a simple guard.

| Risk | Guard |
| --- | --- |
| She treats predictions as exact or as birth control | Always show a range; a clear "not for contraception" line in onboarding and settings |
| Data lost (phone change, browser clears storage) | Request persistent storage, remind her to export monthly, add encrypted backup in Phase 3 |
| Health signals ignored | A calm "worth checking with a doctor" card if cycles keep falling outside 21–35 days, a period lasts over 7 days, bleeding is very heavy, or pain stops her daily routine |
| Low mood that lasts | If she logs sad or anxious for many days in a row, gently suggest talking to someone she trusts; the app is a comfort, not therapy |
| AI chat says something wrong or unkind | Keep it out of the MVP; later, use a warm, short system prompt, no medical advice, and a visible "this is an AI" note |
| Privacy of a shared family device | PIN lock and a discreet app name and icon |

Open questions for your sister:

- Which phone does she use? On iPhone, web push needs the app added to the home screen.
- Does she want reminders as notifications, or just a quiet banner when she opens the app?
- Should anyone (you, a friend) be able to see her cycle, or is it hers alone?
- English, Gujarati or both for the comfort messages?

## Sources

- [Mozilla period-app privacy review, via Digital Trends (July 2026)](https://www.digitaltrends.com/phones/stardust-flo-and-other-popular-period-trackers-flunk-mozillas-latest-privacy-test/)
- [FTC: Flo settlement (2021)](https://www.ftc.gov/news-events/news/press-releases/2021/01/developer-popular-womens-fertility-tracking-app-settles-ftc-allegations-it-misled-consumers-about)
- [Malwarebytes: Google and Flo settlement (2025)](https://www.malwarebytes.com/fr/blog/news/2025/09/google-and-flo-to-pay-56-million-after-misusing-users-health-data)
- [Acibadem: how accurate period app predictions are](https://acibademinternational.com/blog/period-and-fertility-apps-how-accurate-are-their-predictions-and-who-sees-your-data/)
- [Cycle prediction with rolling averages (dev.to)](https://dev.to/alphashark/menstrual-cycle-tracking-is-pattern-recognition-with-biological-noise-412i)
- [Flo: prediction accuracy](https://flo.health/flo-accuracy)
- [Finch on the App Store](https://apps.apple.com/app/id1528595748)
- [Stardust on the App Store](https://apps.apple.com/app/id1495829322)
- [Bearable: best period trackers 2026](https://bearable.app/?p=19818)
- [Cansaas: period tracker design case study](https://contra.com/p/RE3FMvAe-period-tracker-mobile-app)
