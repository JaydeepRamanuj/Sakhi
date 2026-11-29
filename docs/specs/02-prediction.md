# 02 — Cycle Prediction

Pure functions in `src/lib/cycle/`. No dates as `Date` objects in storage — all
calendar days are ISO strings `YYYY-MM-DD` in her **local** calendar. Arithmetic uses
date-fns on local dates (no UTC shifts).

## Inputs

- `periods: { startDate: string; endDate?: string }[]` (any order)
- `settings: { usualCycleLength: number /* default 28 */; usualPeriodLength: number /* default 5 */ }`
- `today: string`

## Algorithm (v1)

1. Sort periods by `startDate`.
2. **Cycle lengths** `L_i` = days between consecutive starts. Discard lengths `< 15`
   (probably a double log) and `> 60` (probably a forgotten log).
3. Take the **last 6** valid lengths (fewer if that's all).
4. `cycleLength = round(median(L))`. If no valid lengths, use `usualCycleLength`.
5. `spread = clamp(round(stddev(L)), 1, 7)` when ≥ 2 lengths; otherwise `3` (wider when unsure).
6. **Period length** = median of logged `(end − start + 1)` for closed periods (last 6),
   valid range 1–14; else `usualPeriodLength`.
7. `nextStart = lastStart + cycleLength`. If today is more than `spread + cycleLength / 2` days
   past `nextStart` (she probably missed logging a whole cycle) roll forward by `cycleLength`
   until it is not, and mark `confidence = "low"`. Smaller overshoots are shown as `late`.
8. Range = `[nextStart − spread, nextStart + spread]`.
9. **Confidence**: `"early"` if < 2 valid lengths; `"low"` if spread ≥ 5 or rolled forward; else `"good"`.
10. **Status** for today:
    - `period` — today within an open period or a logged period range.
    - `soon` — today in `[rangeStart − reminderDaysBefore, rangeStart)`.
    - `window` — today within the range.
    - `late` — today > rangeEnd and no new period logged.
    - `normal` — otherwise.
11. `cycleDay = today − lastStart + 1` (1-based). `null` if no periods.
12. **Phase** (approximate, for comfort tagging only — never shown as fertility info).
    An open period auto-closes after `max(10, periodLength + 3)` days.
    - `menstrual`: day 1 → periodLength
    - `follicular`: until `cycleLength − 16`
    - `ovulatory`: next 3 days (labelled "mid-cycle" in UI)
    - `luteal`: rest
    - Days past `cycleLength` stay `luteal`.

## Output

```ts
type Prediction = {
  hasData: boolean;
  lastStart: string | null;
  cycleDay: number | null;
  cycleLength: number;
  periodLength: number;
  nextStart: string | null;
  rangeStart: string | null;
  rangeEnd: string | null;
  spread: number;
  confidence: "early" | "low" | "good";
  status: "none" | "period" | "soon" | "window" | "late" | "normal";
  daysUntil: number | null;   // nextStart − today
  daysLate: number | null;    // today − rangeEnd when late
  phase: "menstrual" | "follicular" | "ovulatory" | "luteal" | null;
  predictedDays: string[];    // days of next predicted period (rangeStart-based, periodLength long, for calendar)
};
```

## Required test cases (Vitest)

| # | Case | Expect |
|---|------|--------|
| T1 | No periods | `hasData=false`, status `none` |
| T2 | One period, usual 30 | nextStart = start+30, confidence `early`, spread 3 |
| T3 | Regular 28,28,28 | spread 1, confidence `good` |
| T4 | 26,33,27,30,28,31 | median 29, spread round(stddev)=2 |
| T5 | One outlier 90-day gap | outlier ignored |
| T6 | Double-log 5-day gap | ignored |
| T7 | Today inside open period | status `period`, phase `menstrual` |
| T8 | 2 days before range | status `soon` (reminderDaysBefore 2) |
| T9 | 4 days after rangeEnd | status `late`, daysLate 4 |
| T10 | Missed logging whole cycle | rolled forward, confidence `low` |
| T11 | Unsorted input | same result as sorted |
| T12 | DST / month boundaries (Mar 31 → Apr) | correct day counts |
| T13 | Period length median from closed periods | used over default |

## Copy for each status

| Status | Home card |
|--------|-----------|
| none | "Tell me when your last period started and I'll start learning your rhythm." |
| normal | "Next period in about **N days** · Dec 3 – 7" |
| soon | "Your period may arrive in a few days. Maybe pack a pad 🌸" |
| window | "Your period may come any day now. Be extra gentle with yourself." |
| period | "Day N of your period. Rest is productive too." |
| late | "Running a little late — that's really common. Stress, sleep and travel can all shift things." |

Confidence badge: `early` → "early guess", `low` → "rough guess", `good` → no badge.
