import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  HREFLANG,
  LOCALES,
  SITE_URL,
  X_DEFAULT_LOCALE,
  toolsPlayUrl,
  type Locale,
  shareImage,
} from "@/lib/constants";
import { getTool, TOOLS, WEEK_PAGES } from "@/lib/tools-content";
import { localizedNumber } from "@/lib/utils";
import { calendarLabel, pregnancyMonthLabel } from "@/lib/weeks-months";
import { weekSize } from "@/lib/week-size";
import { BYLINE, MEDICAL_DISCLAIMER } from "@/lib/guide-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";
import { RichText } from "@/components/guide/RichText";
import { DueDateCalculator } from "@/components/tools/DueDateCalculator";
import { WeeksMonthsConverter } from "@/components/tools/WeeksMonthsConverter";
import { WeightGainCalculator } from "@/components/tools/WeightGainCalculator";
import { OvulationCalculator } from "@/components/tools/OvulationCalculator";
import { KickCounter } from "@/components/tools/KickCounter";
import { ContractionTimer } from "@/components/tools/ContractionTimer";

/**
 * One calculator, server-rendered per locale for the same reason every guide
 * page is: the Arabic shell (title, intro, disclaimer, citations) has to be
 * in the HTML that leaves the server. The calculator widget itself is a
 * client component — it needs browser state (inputs, a running timer) that
 * cannot exist server-side — but the SEO-bearing text around it does not.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => TOOLS.map((t) => ({ lang, tool: t.slug })));
}

const WIDGETS: Record<string, (locale: Locale) => React.ReactNode> = {
  "due-date": (locale) => <DueDateCalculator locale={locale} />,
  "weeks-months": (locale) => <WeeksMonthsConverter locale={locale} />,
  "weight-gain": (locale) => <WeightGainCalculator locale={locale} />,
  ovulation: (locale) => <OvulationCalculator locale={locale} />,
  "kick-counter": (locale) => <KickCounter locale={locale} />,
  "contraction-timer": (locale) => <ContractionTimer locale={locale} />,
};

function parse(params: { lang: string; tool: string }) {
  const locale = params.lang as Locale;
  if (!LOCALES.includes(locale)) return null;
  const doc = getTool(params.tool);
  return doc ? { locale, doc } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tool: string }>;
}): Promise<Metadata> {
  const parsed = parse(await params);
  if (!parsed) return {};
  const { locale, doc } = parsed;

  const path = (l: Locale) => `${SITE_URL}/${l}/tools/${doc.slug}`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: doc.metaTitle[locale],
    description: doc.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: doc.metaTitle[locale],
      description: doc.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, `tools-${doc.slug}`),
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ lang: string; tool: string }>;
}) {
  const parsed = parse(await params);
  if (!parsed) notFound();
  const { locale, doc } = parsed;
  const widget = WIDGETS[doc.slug];
  if (!widget) notFound();

  const url = `${SITE_URL}/${locale}/tools/${doc.slug}`;

  /** WebApplication schema — the recognised schema.org type for a browser
   *  tool like this, distinct from the Article schema the guide pages use
   *  (a calculator is not an article). `offers` states it's free, since
   *  that field is required for AggregateRating-style tool listings to be
   *  unambiguous, and it genuinely is free. */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: doc.metaTitle[locale],
        description: doc.description[locale],
        url,
        applicationCategory: "HealthApplication",
        operatingSystem: "Any",
        inLanguage: HREFLANG[locale],
        dateModified: doc.updated,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@type": "Organization", "@id": `${SITE_URL}#org`, name: "Nawah", url: SITE_URL, logo: `${SITE_URL}/nawah-logo-dark.png` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "ar" ? "أدوات الحمل" : "Pregnancy tools",
            item: `${SITE_URL}/${locale}/tools`,
          },
          { "@type": "ListItem", position: 2, name: doc.title[locale], item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/tools/${doc.slug}`} variant="neutral" />

      <main id="main" className="container t-wrap">
        <article>
          <p className="eyebrow">{locale === "ar" ? "أدوات الحمل" : "Pregnancy tools"}</p>
          <h1 className="display-md g-h1">{doc.title[locale]}</h1>
          <p className="g-stand">{doc.intro[locale]}</p>

          {widget(locale)}

          {doc.slug === "weeks-months" && (
            <section className="g-weeks">
              <h2>{locale === "ar" ? "كل أسبوع كم شهر؟" : "Every week in months"}</h2>
              {/* Was 42 links to one thin page per week; those now redirect here (SEO prune 2026-12-17). */}
              <table className="w-table">
                <thead>
                  <tr>
                    <th scope="col">{locale === "ar" ? "الأسبوع" : "Week"}</th>
                    <th scope="col">{locale === "ar" ? "شهر الحمل" : "Pregnancy month"}</th>
                    <th scope="col">{locale === "ar" ? "بالأشهر الميلادية" : "In calendar months"}</th>
                    <th scope="col">{locale === "ar" ? "الحجم" : "Size"}</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: WEEK_PAGES }, (_, i) => i + 1).map((w) => {
                    // NHS length + the app's comparison; null for weeks 1–3 and 41+ (no NHS figure).
                    const size = weekSize(w);
                    return (
                      <tr key={w} id={`week-${w}`}>
                        <th scope="row">{localizedNumber(w, locale)}</th>
                        <td>{pregnancyMonthLabel(w, locale)}</td>
                        <td>{calendarLabel(w, locale)}</td>
                        <td>
                          {!size ? "—" : locale === "ar"
                            ? `${size.item.ar} · ${localizedNumber(size.cm, "ar")} سم تقريبًا`
                            : `${size.item.en} · ~${size.cm} cm`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="w-source">
                {locale === "ar" ? "المصادر" : "Sources"}:{" "}
                <a href="https://www.nhs.uk/pregnancy/week-by-week/" target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">
                  NHS: pregnancy week by week
                </a>
              </p>
            </section>
          )}

          <section className="t-faqs">
            <h2>{locale === "ar" ? "أسئلة شائعة" : "Common questions"}</h2>
            {doc.faqs.map((f) => (
              <div key={f.q.en}>
                <h3>{f.q[locale]}</h3>
                <p><RichText text={f.a[locale]} locale={locale} /></p>
              </div>
            ))}
          </section>

          <section className="g-cta">
            <h2>{locale === "ar" ? "متابعة الحمل في مكان واحد" : "Keep the whole pregnancy in one place"}</h2>
            <p>
              {locale === "ar"
                ? "في تطبيق نواة أسبوع الحمل، وسجل الوزن، وعداد الركلات، ومؤقت الانقباضات، وقائمة مواعيد مشتركة بين الأم والأب."
                : "The Nawah app has the pregnancy week, a weight log, a kick counter, a contraction timer and one appointments list for both parents."}
            </p>
            <a className="btn btn-primary" href={toolsPlayUrl(locale, doc.slug)} rel="nofollow noopener">
              {/* Owner-approved download label (2026-11-06): plural, both parents. */}
              {locale === "ar" ? "حمِّلوا تطبيق الحمل" : "Download the pregnancy app"}
            </a>
          </section>

          {doc.citations && doc.citations.length > 0 && (
            <section className="g-sources">
              <h2>{locale === "ar" ? "المصادر" : "Sources"}</h2>
              <ol>
                {doc.citations.map((c) => (
                  <li key={c.id}>
                    <a href={c.url} rel="noopener" target="_blank">
                      {c.title[locale]}
                    </a>
                    <span className="g-src-org">
                      {c.org}
                      {locale === "ar" ? " · اطُّلع عليه في " : " · retrieved "}
                      {locale === "ar" ? new Date(c.retrieved).toLocaleDateString("ar-EG", { dateStyle: "long" }) : c.retrieved}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <p className="g-disclaimer">{MEDICAL_DISCLAIMER[locale]}</p>
          <p className="g-byline">{BYLINE.name[locale]}</p>

          <p className="g-back">
            <Link href={`/${locale}/tools`}>
              {locale === "ar" ? "→ كل الأدوات" : "← All tools"}
            </Link>
          </p>
        </article>
      </main>

      <GuideFooter locale={locale} />

      <style>{`
        .t-wrap { max-width: 640px; padding-block: 48px 0; }
        .g-h1 { margin: 10px 0 20px; }
        .g-stand { font-size: 18px; line-height: 1.65; color: var(--fg-muted); margin-bottom: 32px; }

        .t-card {
          padding: 24px; background: var(--bg-elev); border: 1px solid var(--border);
          border-radius: var(--radius-md);
        }
        .t-card-center { text-align: center; }
        .t-label { display: block; font-size: 13px; font-weight: 500; color: var(--fg-muted); margin-bottom: 6px; }
        .t-input {
          width: 100%; padding: 12px 14px; font-size: 16px; font-family: inherit;
          border: 1px solid var(--border); border-radius: var(--radius-sm);
          background: var(--bg); color: var(--fg);
        }
        .t-input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }

        .t-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
        .t-tab {
          flex: 1; padding: 10px; font-size: 13px; font-weight: 500;
          border: 1px solid var(--border); border-radius: var(--radius-sm);
          background: var(--bg); color: var(--fg-muted);
        }
        .t-tab.is-active { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }

        .t-hint { margin-top: 12px; font-size: 13px; color: var(--fg-soft); }
        .t-hint-warn { color: var(--accent-strong); font-weight: 500; font-size: 16px; line-height: 1.6; }
        .t-hint-good { color: var(--sage); font-weight: 500; }

        .t-result {
          margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border);
        }
        .t-result-label { display: block; font-size: 12px; color: var(--fg-soft); text-transform: uppercase; letter-spacing: 0.05em; }
        .t-result-value { display: block; font-family: var(--font-display); font-size: 26px; margin-top: 4px; }
        .t-result-sub { display: block; font-size: 14px; color: var(--fg-muted); margin-top: 2px; }
        .t-result-of { font-size: 14px; color: var(--fg-soft); font-family: var(--font-body); }

        .t-tap-btn {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 8px; width: 180px; height: 180px; margin: 0 auto;
          border-radius: 50%; border: none; background: var(--accent); color: var(--accent-ink);
          cursor: pointer; transition: transform 0.15s var(--ease);
        }
        .t-tap-btn:active { transform: scale(0.96); }
        .t-tap-btn-active { background: var(--accent-strong); }
        .t-tap-count { font-family: var(--font-display); font-size: 40px; }
        .t-tap-label { font-size: 13px; }
        .t-tap-stats {
          display: flex; justify-content: center; gap: 40px; margin-top: 24px;
        }
        .t-tap-stats > div { text-align: center; }

        .t-history { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); text-align: start; }
        .t-history ul { list-style: none; padding: 0; margin: 10px 0 0; }
        .t-history li { padding-block: 6px; font-size: 14px; color: var(--fg-muted); border-top: 1px solid var(--border); }
        .t-history li:first-child { border-top: none; }

        .g-weeks { margin-top: 32px; }
        .g-weeks h2 { font-family: var(--font-display); font-size: 22px; font-weight: 400; margin-bottom: 12px; }
        .w-table { width: 100%; border-collapse: collapse; font-size: 15px; }
        .w-table th, .w-table td { padding: 10px 12px; border: 1px solid var(--border); text-align: start; }
        .w-table thead th, .w-table tbody th { font-weight: 500; color: var(--fg-muted); background: var(--bg-elev); }
        .w-table tr:target td, .w-table tr:target th { background: var(--chip-bg); }
        .w-source { margin-top: 10px; font-size: 13px; color: var(--fg-muted); }
        /* 4 columns at 360px: tighter cells, and a scroll inside the section rather than a clipped edge. */
        .g-weeks { overflow-x: auto; }
        @media (max-width: 480px) { .w-table { font-size: 13px; } .w-table th, .w-table td { padding: 8px 6px; } }
        .w-source a { text-decoration: underline; }

        .t-faqs { margin-top: 40px; }
        .t-faqs h2 { font-family: var(--font-display); font-size: 22px; font-weight: 400; margin-bottom: 16px; }
        .t-faqs h3 { font-size: 17px; font-weight: 500; margin-bottom: 6px; }
        .t-faqs p { line-height: 1.75; margin-bottom: 22px; }

        .g-cta {
          margin-top: 40px; padding: 28px;
          background: var(--bg-elev); border: 1px solid var(--border);
          border-radius: var(--radius-md);
        }
        .g-cta h2 { font-family: var(--font-display); font-size: 24px; font-weight: 400; margin-bottom: 10px; }
        .g-cta p { line-height: 1.7; margin-bottom: 18px; }

        .g-sources { margin-top: 40px; }
        .g-sources h2 { font-size: 18px; font-weight: 500; margin-bottom: 12px; }
        .g-sources ol { padding-inline-start: 20px; list-style: decimal; }
        .g-sources li { margin-bottom: 14px; font-size: 14px; line-height: 1.6; }
        .g-sources a { text-decoration: underline; }
        .g-src-org { display: block; color: var(--fg-soft); font-size: 12px; }

        .g-disclaimer {
          margin-top: 32px; padding: 18px;
          background: var(--bg-elev); border-radius: var(--radius-sm);
          font-size: 13px; line-height: 1.7; color: var(--fg-muted);
        }
        .g-byline { margin-top: 16px; font-size: 12px; color: var(--fg-soft); }
        .g-back { margin-top: 32px; font-size: 14px; }
        .g-back a { text-decoration: underline; }
      `}</style>
    </>
  );
}
