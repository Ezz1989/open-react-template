import type { Metadata } from "next";
import Link from "next/link";
import {
  HREFLANG,
  LOCALES,
  SITE_URL,
  X_DEFAULT_LOCALE,
  type Locale,
  shareImage,
} from "@/lib/constants";
import { TOOLS } from "@/lib/tools-content";
import { RichText } from "@/components/guide/RichText";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";
import { notFound } from "next/navigation";

/**
 * Tools hub — lists all six calculators. Mirrors `guide/page.tsx`'s pattern
 * (server-rendered, `dynamicParams = false`) so Arabic is in the HTML that
 * leaves the server, same as every other guide route.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const HUB = {
  title: { en: "Pregnancy tools", ar: "أدوات الحمل" },
  metaTitle: { en: "Pregnancy Calculators & Tools | Nawah", ar: "حاسبات وأدوات الحمل المجانية | نواة" },
  description: {
    en: "Six free pregnancy calculators: due date, weeks to months, weight gain, ovulation, kick counter and contraction timer.",
    ar: "ست حاسبات مجانية للحمل: موعد الولادة بالميلادي والهجري، تحويل الأسابيع إلى أشهر، زيادة الوزن، التبويض، عداد ركلات الجنين، ومؤقت الطلق.",
  },
} as const;

/** Which tool at which stage. Weeks: the tool pages themselves. */
const WHEN = {
  title: { en: "Which tool at which stage?", ar: "أي أداة تناسب كل مرحلة؟" },
  steps: [
    {
      en: "Before pregnancy: the [ovulation calculator](/tools/ovulation) shows the most fertile days.",
      ar: "قبل الحمل: تعرض [حاسبة التبويض](/tools/ovulation) أيام الخصوبة.",
    },
    {
      en: "After a positive test: the [due date calculator](/tools/due-date), then [weeks to months](/tools/weeks-months) for the family's favourite question, and the [weight gain range](/tools/weight-gain).",
      ar: "بعد ظهور نتيجة الاختبار: [حاسبة موعد الولادة](/tools/due-date)، ثم [تحويل الأسابيع إلى أشهر](/tools/weeks-months) للإجابة عن سؤال العائلة، و[مدى زيادة الوزن](/tools/weight-gain).",
    },
    {
      en: "From about week 28: the [kick counter](/tools/kick-counter). If the baby moves less than usual, call the doctor straight away and do not start by counting.",
      ar: "من الأسبوع ٢٨ تقريباً: [عداد الركلات](/tools/kick-counter). وإذا قلّت حركة الجنين عن المعتاد، يجب الاتصال بالطبيب فوراً وعدم البدء بالعد.",
    },
    {
      en: "Near the birth: the [contraction timer](/tools/contraction-timer). Before week 37, call the hospital at any sign of labour.",
      ar: "عند اقتراب الولادة: [مؤقت الطلق](/tools/contraction-timer). وقبل الأسبوع ٣٧ يجب الاتصال بالمستشفى عند أي علامة على المخاض.",
    },
  ],
  note: {
    en: "The results are estimates and do not replace your doctor.",
    ar: "النتائج تقديرية ولا تغني عن الطبيب.",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) return {};

  const path = (l: Locale) => `${SITE_URL}/${l}/tools`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: HUB.metaTitle[locale],
    description: HUB.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: HUB.metaTitle[locale],
      description: HUB.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "tools"),
    },
  };
}

export default async function ToolsHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) notFound();

  return (
    <>
      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/tools`} variant="neutral" />

      <main id="main" className="container g-hub">
        <h1 className="display-md">{HUB.title[locale]}</h1>
        <p className="g-hub-stand">{HUB.description[locale]}</p>

        <ol className="t-hub-grid">
          {TOOLS.map((tool) => (
            <li key={tool.slug}>
              <Link href={`/${locale}/tools/${tool.slug}`}>
                <span className="t-hub-title">{tool.title[locale]}</span>
                <span className="t-hub-desc">{tool.description[locale]}</span>
              </Link>
            </li>
          ))}
        </ol>

        <section className="t-when">
          <h2>{WHEN.title[locale]}</h2>
          <ul>
            {WHEN.steps.map((s) => (
              <li key={s.en}><RichText text={s[locale]} locale={locale} /></li>
            ))}
          </ul>
          <p>{WHEN.note[locale]}</p>
        </section>
      </main>

      <GuideFooter locale={locale} />

      <style>{`
        .g-hub { max-width: 900px; padding-block: 56px 0; }
        .g-hub-stand { margin-top: 16px; font-size: 19px; line-height: 1.65; color: var(--fg-muted); }
        .t-hub-grid {
          list-style: none; margin-top: 40px; padding: 0;
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;
        }
        .t-hub-grid a {
          display: block; padding: 22px; height: 100%;
          border: 1px solid var(--border); border-radius: var(--radius-md);
          background: var(--bg-elev); transition: border-color 0.2s var(--ease);
        }
        .t-hub-grid a:hover { border-color: var(--accent); }
        .t-hub-title {
          display: block; font-family: var(--font-display); font-size: 21px;
          margin-bottom: 8px;
        }
        .t-hub-desc { display: block; font-size: 14px; line-height: 1.6; color: var(--fg-muted); }

        .t-when { margin-top: 48px; padding: 0; max-width: 68ch; }
        .t-when h2 { font-family: var(--font-display); font-size: 26px; font-weight: 400; margin-bottom: 16px; }
        .t-when ul { padding-inline-start: 20px; list-style: disc; }
        .t-when li, .t-when p { font-size: 17px; line-height: 1.8; margin-bottom: 12px; color: var(--fg-muted); }

        @media (max-width: 600px) {
          .t-hub-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
