"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/constants";
import { localizedDigits, localizedNumber } from "@/lib/utils";

const T = {
  tap: { en: "Tap for every kick", ar: "ضغطة مع كل ركلة" },
  count: { en: "Movements felt", ar: "الحركات المحسوسة" },
  elapsed: { en: "Time elapsed", ar: "الوقت المنقضي" },
  reset: { en: "Reset", ar: "إعادة" },
  reached: {
    en: "10 movements within two hours: the typical range ACOG describes. If the movement still feels different from usual, call your doctor straight away.",
    ar: "١٠ حركات خلال ساعتين: هذا هو المدى المعتاد الذي تصفه ACOG. وإذا بدت الحركة مختلفة عن المعتاد، يجب الاتصال بالطبيب فوراً.",
  },
  // Two hours without 10 movements must never end in a green "typical" message (fixed 2026-12-29).
  slow: {
    en: "More than two hours for 10 movements. Call your doctor or maternity unit now, and do not wait until tomorrow.",
    ar: "مرّت أكثر من ساعتين قبل ١٠ حركات. يجب الاتصال بالطبيب أو المستشفى الآن وعدم الانتظار إلى الغد.",
  },
} as const;

const TWO_HOURS = 2 * 60 * 60_000;

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function KickCounter({ locale }: { locale: Locale }) {
  const [count, setCount] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  /** Time from the first tap to the tenth; null until then. */
  const [tenAt, setTenAt] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (startedAt === null) return;
    intervalRef.current = setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startedAt]);

  function tap() {
    if (startedAt === null) setStartedAt(Date.now());
    else if (count + 1 === 10) setTenAt(Date.now() - startedAt);
    setCount((c) => c + 1);
  }

  function reset() {
    setCount(0);
    setStartedAt(null);
    setElapsed(0);
    setTenAt(null);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  const slow = (tenAt ?? elapsed) > TWO_HOURS;

  return (
    <div className="t-card t-card-center">
      <button type="button" className="t-tap-btn" onClick={tap} aria-label={T.tap[locale]}>
        <span className="t-tap-count">{localizedNumber(count, locale)}</span>
        <span className="t-tap-label">{T.tap[locale]}</span>
      </button>

      <div className="t-tap-stats">
        <div>
          <span className="t-result-label">{T.count[locale]}</span>
          <span className="t-result-value">{localizedNumber(count, locale)}</span>
        </div>
        <div>
          <span className="t-result-label">{T.elapsed[locale]}</span>
          <span className="t-result-value">{localizedDigits(formatElapsed(elapsed), locale)}</span>
        </div>
      </div>

      {slow ? (
        <p className="t-hint t-hint-warn" role="alert">{T.slow[locale]}</p>
      ) : (
        tenAt !== null && <p className="t-hint t-hint-good">{T.reached[locale]}</p>
      )}

      <button type="button" className="btn btn-ghost" onClick={reset}>
        {T.reset[locale]}
      </button>
    </div>
  );
}
