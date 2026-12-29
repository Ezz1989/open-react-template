import type { Locale } from "@/lib/constants";
import { NAMES_QA } from "@/lib/names-content";
import { localizedNumber } from "@/lib/utils";
import { RichText } from "@/components/guide/RichText";

/** Short questions under a names list. {n} in the text is the number of names on that page, counted at build time. */
export function NamesQa({ page, count, locale }: { page: keyof typeof NAMES_QA; count: number; locale: Locale }) {
  return (
    <section className="n-qa">
      <h2>{locale === "ar" ? "أسئلة عن اختيار الاسم" : "Questions about choosing a name"}</h2>
      {NAMES_QA[page].map((x) => (
        <div key={x.q.en}>
          <h3>{x.q[locale]}</h3>
          <p><RichText text={x.a[locale].replace("{n}", localizedNumber(count, locale))} locale={locale} /></p>
        </div>
      ))}
      <style>{`
        .n-qa { max-width: 68ch; margin-top: 56px; padding: 0; }
        .n-qa h2 { font-family: var(--font-display); font-size: 26px; font-weight: 400; margin-bottom: 20px; }
        .n-qa h3 { font-size: 18px; font-weight: 500; margin-bottom: 6px; }
        .n-qa p { font-size: 17px; line-height: 1.8; color: var(--fg-muted); margin-bottom: 24px; }
      `}</style>
    </section>
  );
}
