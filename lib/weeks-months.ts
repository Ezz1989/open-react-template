import type { Locale } from "./constants";
import { MONTH_LABEL, MONTH_WEEKS } from "./guide-content";
import { localizedNumber } from "./utils";

/**
 * Week → months arithmetic for the converter hub's table (/[lang]/tools/weeks-months).
 * Moved here 2026-12-17 from the per-week pages, which now redirect to the hub (SEO prune).
 *
 * Pure arithmetic, no health claim: the pregnancy month comes from the same nine bands as the
 * monthly guide (MONTH_WEEKS), the calendar figure is days ÷ 30.44 (mean Gregorian month).
 */
const DAYS_PER_MONTH = 30.44;

function monthForWeek(week: number): number {
  for (const [month, [a, b]] of Object.entries(MONTH_WEEKS)) if (week >= a && week <= b) return Number(month);
  return 9;
}

/** Arabic counted noun: 1 واحد, 2 dual, 3–10 plural, 11+ accusative singular. */
function arCount(n: number, [one, two, plural, single]: [string, string, string, string]): string {
  const num = localizedNumber(n, "ar");
  if (n === 1) return one;
  if (n === 2) return two;
  if (n <= 10) return `${num} ${plural}`;
  return `${num} ${single}`;
}
const AR_MONTH: [string, string, string, string] = ["شهر واحد", "شهران", "أشهر", "شهراً"];
const AR_DAY: [string, string, string, string] = ["يوم واحد", "يومان", "أيام", "يوماً"];
const en = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

function weekFacts(week: number) {
  const days = week * 7;
  let months = Math.floor(days / DAYS_PER_MONTH);
  let restDays = Math.round(days - months * DAYS_PER_MONTH);
  // Carry a remainder that rounds up to a full month: weeks 13 and 26 printed "2 months and 30 days".
  if (restDays >= 30) [months, restDays] = [months + 1, 0];
  return { months, restDays, month: monthForWeek(week), past: week > 40 };
}

export function pregnancyMonthLabel(week: number, locale: Locale): string {
  const f = weekFacts(week);
  if (f.past) return locale === "ar" ? "بعد الشهر التاسع" : "After month 9";
  return locale === "ar" ? MONTH_LABEL[f.month].ar : `Month ${f.month} of 9`;
}

export function calendarLabel(week: number, locale: Locale): string {
  const { months, restDays } = weekFacts(week);
  if (months === 0) return locale === "ar" ? "أقل من شهر" : "Under one month";
  return locale === "ar"
    ? `${arCount(months, AR_MONTH)}${restDays ? ` و${arCount(restDays, AR_DAY)}` : ""}`
    : `${en(months, "month")}${restDays ? ` and ${en(restDays, "day")}` : ""}`;
}
