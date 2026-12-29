import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  HREFLANG,
  LOCALES,
  SITE_URL,
  X_DEFAULT_LOCALE,
  appStoreUrl,
  playStoreUrl,
  type Locale,
  shareImage,
} from "@/lib/constants";
import { FAQ, FAQ_ITEMS } from "@/lib/faq-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";

/**
 * /ar/faq and /en/faq: what people ask an AI assistant about the app (free? Android? Arabic? the father?), answered
 * in the first words. ChatGPT brings about 7 of 10 iPhone downloads (docs/ANDROIDINVESTIGATION.md, 2026-12-28).
 * Plain visible text, no accordion, and no FAQPage schema for the same reason the month route gives.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const path = (l: Locale) => `${SITE_URL}/${l}/faq`;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) return {};

  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: FAQ.metaTitle[locale],
    description: FAQ.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: FAQ.metaTitle[locale],
      description: FAQ.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "faq"),
    },
  };
}

/** Both stores side by side, tagged so each reads on its own in Play Console / App Store Connect. */
function Stores({ locale, where }: { locale: Locale; where: string }) {
  return (
    <p className="q-stores">
      <a
        className="btn btn-primary"
        href={playStoreUrl({ source: "nawahapp.net", medium: "organic_page", campaign: "faq", content: `${locale}_${where}` })}
        rel="noopener"
      >
        {FAQ.play[locale]}
      </a>
      <a className="btn btn-primary" href={appStoreUrl(`web_faq_${where}`)} rel="noopener">
        {FAQ.appStore[locale]}
      </a>
    </p>
  );
}

export default async function FaqPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${path(locale)}#page`,
    url: path(locale),
    name: FAQ.metaTitle[locale],
    description: FAQ.description[locale],
    inLanguage: HREFLANG[locale],
    // The two app nodes are declared on the home page.
    about: [{ "@id": `${SITE_URL}#app-android` }, { "@id": `${SITE_URL}#app-ios` }],
    publisher: { "@id": `${SITE_URL}#org` },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/faq`} />

      <main id="main" className="container q-wrap">
        <h1 className="display-md">{FAQ.title[locale]}</h1>
        <p className="q-intro">{FAQ.intro[locale]}</p>
        <Stores locale={locale} where="top" />

        {FAQ_ITEMS.map((item) => (
          <section key={item.id} id={item.id} className="q-item">
            <h2>{item.q[locale]}</h2>
            <p>{item.a[locale]}</p>
            {item.link && (
              <p>
                <Link href={item.link.localized ? `/${locale}${item.link.href}` : item.link.href}>{item.link.label[locale]}</Link>
              </p>
            )}
          </section>
        ))}

        <section className="q-cta">
          <p>{FAQ.cta[locale]}</p>
          <Stores locale={locale} where="end" />
        </section>
      </main>

      <GuideFooter locale={locale} />

      <style>{`
        /* globals.css pads every <section> for the homepage's bands; reset, as the about page does. */
        .q-item, .q-cta { padding: 0; }
        .q-wrap { max-width: 720px; padding-block: 48px 0; }
        .q-intro { margin-top: 14px; font-size: 19px; line-height: 1.75; color: var(--fg-muted); }
        .q-stores { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
        .q-item { margin-top: 40px; scroll-margin-top: 24px; }
        .q-item h2 { font-family: var(--font-display); font-size: 27px; font-weight: 400; line-height: 1.3; margin-bottom: 10px; text-wrap: balance; }
        [dir="rtl"] .q-item h2 { font-weight: 700; font-size: 25px; }
        .q-item p { font-size: 17px; line-height: 1.8; }
        .q-item p + p { margin-top: 8px; }
        .q-item a { color: var(--accent-strong); text-decoration: underline; text-underline-offset: 3px; }
        .q-cta { margin-top: 56px; padding-top: 32px; border-top: 1px solid var(--border); }
        .q-cta > p:first-child { font-size: 19px; line-height: 1.7; }
        @media (max-width: 600px) {
          .q-stores .btn { flex: 1 1 100%; min-height: 48px; }
          .q-item h2, [dir="rtl"] .q-item h2 { font-size: 22px; }
        }
      `}</style>
    </>
  );
}
