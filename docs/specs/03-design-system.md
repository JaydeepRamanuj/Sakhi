# 03 — Design System: calm, warm, cute

Goal: *a soft hug in an app* — pastel, rounded, slow, but clear enough to trust.

## 1. Colour tokens

Defined as CSS variables in `src/app/globals.css` and mapped to Tailwind v4 `@theme`
and shadcn tokens. Never hard-code hex values in components.

### Light ("Blossom")

| Token | Hex | Use |
|-------|-----|-----|
| `--cream` (background) | `#FFF8F3` | App background |
| `--card` | `#FFFFFF` at 80% over cream | Cards (soft glass) |
| `--blush` | `#F9D9DC` | Soft surfaces, chips |
| `--peach` | `#FFE3D3` | Today, warm highlights |
| `--lavender` | `#E6DDF6` | Predicted days, calm surfaces |
| `--mint` | `#DFF1E8` | Good-moments, success |
| `--butter` | `#FFF1C9` | Happy mood, letters |
| `--rose` (primary) | `#E58A9B` | Period days, primary buttons |
| `--rose-deep` | `#C9667A` | Pressed / text on blush |
| `--plum` | `#9C7BB8` | Secondary accent (lavender text/icons) |
| `--cocoa` (foreground) | `#5A4545` | Body text |
| `--cocoa-soft` | `#8C7473` | Muted text |

Contrast: body text cocoa on cream ≥ 7:1; primary button uses cocoa-on-rose? No —
**white text on `--rose-deep`** for small text, white on rose only for ≥ 18px bold.

### Dark ("Night tea") — warm plum-brown, for bedtime check-ins

| Token | Hex |
|-------|-----|
| background | `#241A20` |
| card | `#2F2229` |
| blush | `#4A2F3A` |
| peach | `#4D3730` |
| lavender | `#3A3048` |
| rose | `#F0A3B1` |
| foreground | `#F6E9E6` |
| muted | `#BFA6A8` |

### Colour as meaning (both themes)

- **Rose** = period days · **Lavender** = predicted days · **Peach** = today.
- Mood chips each have a soft tint (happy=butter, calm=mint, loved=blush, tired=lavender,
  sad=blue-lilac `#DCE3F7`, anxious=lavender, irritable=peach, in pain=rose-tint, lonely=lilac, emotional=blush).

## 2. Typography

- **Nunito** (rounded sans) for UI — weights 400/600/700/800.
- **Fraunces** (soft serif, `SOFT` axis 100, `opsz` auto) for comfort messages, letters, big greetings.
- Loaded with `next/font/google` (downloaded at build time → no runtime third-party request).
- Scale: 13 / 15 (base) / 17 / 20 / 24 / 30 / 38. Line-height 1.5 body, 1.25 headings.

## 3. Shape, depth, texture

- Radius: cards 24px, inputs 16px, chips & buttons fully rounded (pill).
- Shadows: soft and warm, e.g. `0 8px 30px -12px rgb(201 102 122 / 0.25)`. No hard borders; 1px borders at 6–10% opacity only when needed.
- Background: cream with 2–3 **slowly drifting blurred blobs** (blush, lavender, peach), CSS-only, paused under reduced motion.
- Cards: white 75–85% with `backdrop-blur` → gentle glass.
- Icons: lucide-react, `strokeWidth 1.75`, rounded caps. Emoji only inside mood chips.

## 4. Motion

- Library: `motion` (Framer Motion). Durations 300–500 ms; easing `[0.22, 1, 0.36, 1]` (soft ease-out); springs `stiffness 220, damping 24`.
- Page transitions: fade + 8px rise.
- Press: scale 0.97.
- Mochi: idle "breathing" (scale 1→1.03, 4s loop), blinks every ~5s.
- Breathing circle: 4s in / 7s hold / 8s out.
- Confetti: only for good moments, soft petals, ≤ 1.2s.
- `prefers-reduced-motion`: disable loops, blobs, confetti; keep opacity fades ≤ 150ms.

## 5. Mascot — Mochi the bunny

Inline SVG React component `<Mochi mood="…" size={…} />`. Round body, floppy ears,
blush cheeks. Expressions:

| Expression | Used for |
|------------|----------|
| `happy` | happy, default |
| `calm` | calm |
| `love` | loved, letters |
| `sleepy` | tired, night |
| `teary` | sad, emotional, lonely |
| `worried` | anxious |
| `grumpy` | irritable (cute pout, not angry) |
| `cosy` | in pain — wrapped in blanket with hot-water bag |
| `cheer` | celebration |
| `wave` | onboarding |

The mascot is a single component so the sister can swap it (kitten / cloud) later.

## 6. Copy voice

A kind older sister. Short, warm, never clinical, never guilt.

| Don't | Do |
|-------|----|
| Log symptoms | How's your body feeling? |
| Period overdue | Running a little late — that's common |
| You missed 3 days! | Welcome back, love 💗 |
| Error: invalid date | Hmm, that date's in the future — pick another? |
| Delete all data | Start fresh (this removes everything on this phone) |

## 7. Layout & navigation

- Mobile-first, max content width 440px, centred on larger screens.
- Safe-area padding (`env(safe-area-inset-*)`), installed-PWA standalone display.
- **Bottom nav** (floating pill, glass): Home · Calendar · **＋ Check in** (raised rose button) · Comfort · Settings.
  (Letters & Jar reachable from Comfort; they get their own tab in Phase 2 if used.)
- Touch targets ≥ 44px.

## 8. Screens (MVP)

1. **Onboarding** (4 steps, dots, Mochi waving).
2. **Home** — greeting, cycle ring, prediction card, primary action, check-in card, comfort of the day.
3. **Check-in** — mood chips grid (2 cols), energy slider, note, Done.
4. **Comfort** — Mochi, message, action card, buttons.
5. **Calendar** — month grid with colour meaning legend; day Drawer.
6. **Settings** — grouped cards.

## 9. Accessibility

- WCAG AA contrast for all text; focus rings in rose-deep 2px with offset.
- Colour is never the only signal (calendar days also get a dot/ring shape + aria-label).
- All animations respect reduced motion; screen-reader labels on ring and chips.
