# 05 — Privacy, Security & Health Guard-rails

The market lesson: period and mood data leaks through analytics SDKs. Sakhi ships with none.

## Rules (non-negotiable — check every PR against these)

1. **Health data lives on the phone** (IndexedDB). No account needed for any Phase 1–3 feature.
2. **No analytics, ads, trackers, error-reporting SDKs or third-party scripts.** No Vercel Analytics / Speed Insights. No location permission.
3. **No runtime third-party requests.** Fonts are self-hosted via `next/font`. No CDNs.
4. **Server never receives health data.** Push endpoints accept only subscription, timezone and time-of-day.
5. **Export & delete**: one-tap JSON export; "Start fresh" deletes IndexedDB, caches, the notification plan and the push subscription.
6. **Cloud sync is opt-in and end-to-end encrypted** with her passphrase (Phase 4). The developer cannot read it.
7. **Notifications are discreet**: lock-screen text never says "period" unless she enables "detailed notifications" (default: "Sakhi 🌸 — a little note for you"). *Detailed* is off by default.
8. **PIN lock** + discreet name/icon for shared devices.
9. If AI chat is ever added, text goes to the model only when she taps send, with a visible notice.

## Security headers (next.config)

- `Content-Security-Policy`: `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'` (Phase 4 adds the Supabase origin to `connect-src`).
- `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: geolocation=(), camera=(), microphone=()`.

## Threat model (short)

| Threat | Mitigation |
|--------|-----------|
| Someone picks up her unlocked phone | PIN lock, discreet notifications |
| Server/database breach | Server holds only push subscriptions (and ciphertext in Phase 4) |
| Developer curiosity | E2E encryption; no analytics |
| Browser clears storage | `storage.persist()`, monthly export reminder, Phase 4 sync |
| Malicious dependency | Minimal deps, lockfile, no remote scripts, CSP `connect-src 'self'` |

## Health guard-rails

- Predictions always shown as a range with "estimate" language; "Not for contraception" in onboarding + settings.
- Calm "worth checking with a doctor" card (never modal) for: cycles repeatedly outside 21–35 days; period > 8 days; heavy flow 3+ consecutive days; pain logged as stopping daily routine.
- Prolonged low mood (sad/anxious 10 of last 14 days): gentle suggestion to talk to someone trusted; India Tele-MANAS **14416**. The app is comfort, not therapy.
