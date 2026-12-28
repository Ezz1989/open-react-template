import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HREFLANG, LOCALES, SITE_URL, X_DEFAULT_LOCALE, playStoreUrl, type Locale, shareImage } from "@/lib/constants";
import { GLOSSARY, GLOSSARY_HUB } from "@/lib/glossary";
import { MEDICAL_DISCLAIMER } from "@/lib/guide-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";

/**
 * The glossary: every term in full on one page, each under its own #anchor.
 * Until 2026-12-17 each term had its own thin page (~150 words, 0 clicks in GSC);
 * those now redirect here (SEO prune, next.config.js). 404s while there are no
 * entries yet, so an empty hub is never crawled.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) return {};
  const path = (l: Locale) => `${SITE_URL}/${l}/glossary`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);
  return {
    title: GLOSSARY_HUB.metaTitle[locale],
    description: GLOSSARY_HUB.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: GLOSSARY_HUB.metaTitle[locale],
      description: GLOSSARY_HUB.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "glossary"),
    },
  };
}

export default async function GlossaryHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale) || !GLOSSARY.length) notFound();

  const hub = `${SITE_URL}/${locale}/glossary`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: GLOSSARY_HUB.title[locale],
    url: hub,
    hasDefinedTerm: GLOSSARY.map((e) => ({
      "@type": "DefinedTerm",
      name: e.term[locale],
      description: e.definition[locale],
      url: `${hub}#${e.slug}`,
    })),
  };
  const ar = locale === "ar";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <GuideHeader locale={locale} altPath={`/${ar ? "en" : "ar"}/glossary`} />
      <main className="container q-hub">
        <h1 className="display-md">{GLOSSARY_HUB.title[locale]}</h1>
        <p className="q-stand">{GLOSSARY_HUB.description[locale]}</p>
        <ul className="q-index">
          {GLOSSARY.map((e) => (
            <li key={e.slug}><a href={`#${e.slug}`}>{e.term[locale]}</a></li>
          ))}
        </ul>
        {GLOSSARY.map((e) => (
          <section key={e.slug} id={e.slug} className="q-item">
            <h2>{e.term[locale]}</h2>
            {e.aka[locale] && <p className="q-aka">{ar ? "يُعرف أيضاً باسم: " : "Also called: "}{e.aka[locale]}</p>}
            <p className="q-def">{e.definition[locale]}</p>
            {e.when[locale] && (
              <p className="q-when"><strong>{ar ? "متى يظهر: " : "When it comes up: "}</strong>{e.when[locale]}</p>
            )}
            {e.body.map((p, i) => <p key={i} className="q-body">{p[locale]}</p>)}
            {e.link && (
              <p className="q-more">
                <Link href={`/${locale}${e.link}`}>{ar ? "المزيد في دليل نواة ←" : "Read more in the Nawah guide →"}</Link>
              </p>
            )}
            <p className="q-src">
              {ar ? "المصادر" : "Sources"}:{" "}
              {e.citations.map((c, i) => (
                <span key={c.url}>{i > 0 && " · "}{c.org}: <a href={c.url} rel="noopener">{c.title}</a></span>
              ))}
            </p>
          </section>
        ))}
        <aside className="q-cta">
          <p>{ar ? "تابعي حملك أسبوعاً بأسبوع مع شريكك في تطبيق نواة." : "Follow your pregnancy week by week, together, in the Nawah app."}</p>
          <a className="btn btn-primary" rel="noopener"
            href={playStoreUrl({ source: "nawahapp.net", medium: "organic_glossary", campaign: "glossary", content: `${locale}_hub` })}>
            {/* Owner-approved download label (2026-11-06): plural, both parents. */}
            {ar ? "حمِّلوا تطبيق الحمل" : "Get the app"}
          </a>
        </aside>
        <p className="q-disclaimer">{MEDICAL_DISCLAIMER[locale]}</p>
      </main>
      <GuideFooter locale={locale} />
      <style>{`
        .q-hub { max-width: 760px; padding-block: 56px 0; }
        .q-stand { margin-top: 16px; font-size: 19px; line-height: 1.7; color: var(--fg-muted); }
        .q-index { list-style: none; padding: 0; margin: 32px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
        .q-index a { display: block; padding: 6px 12px; font-size: 14px; border: 1px solid var(--border); border-radius: var(--radius-sm); }
        .q-item { margin-top: 40px; padding-top: 28px; border-top: 1px solid var(--border); scroll-margin-top: 16px; }
        .q-item h2 { font-family: var(--font-display); font-size: 26px; font-weight: 400; line-height: 1.35; }
        .q-aka { margin-top: 6px; font-size: 14px; color: var(--fg-soft); }
        .q-def { margin-top: 14px; font-size: 19px; line-height: 1.75; }
        .q-when { margin-top: 14px; padding: 14px 18px; border-radius: var(--radius-sm); background: var(--chip-bg); font-size: 15px; line-height: 1.7; }
        .q-body { margin-top: 14px; font-size: 17px; line-height: 1.85; }
        .q-more { margin-top: 16px; }
        .q-more a, .q-src a { color: var(--accent-strong); text-decoration: underline; text-underline-offset: 4px; }
        .q-src { margin-top: 14px; font-size: 13px; color: var(--fg-muted); }
        .q-cta { margin-top: 48px; padding: clamp(22px, 4vw, 34px); border-radius: var(--radius-md); background: var(--chip-bg); }
        .q-cta p { margin: 0 0 16px; font-size: 17px; line-height: 1.7; }
        .q-disclaimer { margin-top: 28px; padding: 18px; background: var(--bg-elev); border-radius: var(--radius-sm); font-size: 13px; line-height: 1.7; color: var(--fg-muted); }
      `}</style>
    </>
  );
}
