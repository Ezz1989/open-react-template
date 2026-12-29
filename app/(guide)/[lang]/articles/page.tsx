import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  HREFLANG,
  LOCALES,
  SITE_URL,
  X_DEFAULT_LOCALE,
  type Locale,
  shareImage,
} from "@/lib/constants";
import { ARTICLES_HUB, groupedArticles } from "@/lib/articles-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";
import { GLOSSARY } from "@/lib/glossary";

/**
 * The topic-articles hub — direct sibling of `father/page.tsx`, same reasons
 * for existing: this route (`articles/[cluster]/[slug]`) was live before this
 * page was, reachable only by a direct URL nothing on the site printed. No
 * placeholders for the same reason the father hub has none: this series has
 * no fixed length, so an unwritten-title list is a promise with a crawl cost.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) return {};

  const path = (l: Locale) => `${SITE_URL}/${l}/articles`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: ARTICLES_HUB.metaTitle[locale],
    description: ARTICLES_HUB.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: ARTICLES_HUB.metaTitle[locale],
      description: ARTICLES_HUB.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "articles"),
    },
  };
}

export default async function ArticlesHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) notFound();

  const groups = groupedArticles();

  return (
    <>
      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/articles`} />

      <main id="main" className="container g-hub">
        <h1 className="display-md">{ARTICLES_HUB.title[locale]}</h1>
        <p className="g-hub-stand">{ARTICLES_HUB.standfirst[locale]}</p>

        <nav className="g-hub-jump" aria-label={locale === "ar" ? "أقسام المقالات" : "Article sections"}>
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`}>{g.title[locale]}</a>
          ))}
        </nav>

        {groups.map((g) => (
          <section key={g.id} id={g.id} className="g-hub-group">
            <h2>{g.title[locale]}</h2>
            <ul className="g-hub-list">
              {g.articles.map((a) => (
                <li key={`${a.cluster}-${a.slug}`}>
                  <Link href={`/${locale}/articles/${a.cluster}/${a.slug}`}>
                    <h3 className="g-hub-title">{a.title[locale]}</h3>
                    <span className="g-hub-desc">{a.description[locale]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="g-hub-cross">
          <Link href={`/${locale}/guide`}>
            {locale === "ar"
              ? "→ دليل الأم شهراً بعد شهر"
              : "← The mother's guide, month by month"}
          </Link>
          {" · "}
          <Link href={`/${locale}/father`}>
            {locale === "ar" ? "دليل الأب →" : "Father's guide →"}
          </Link>
          {GLOSSARY.length > 0 && (
            <>
              {" · "}
              <Link href={`/${locale}/glossary`}>{locale === "ar" ? "قاموس الحمل" : "Pregnancy glossary"}</Link>
            </>
          )}
        </p>
      </main>

      <GuideFooter locale={locale} />

      <style>{`
        .g-hub { max-width: 760px; padding-block: 56px 0; }
        .g-hub-stand { margin-top: 16px; font-size: 19px; line-height: 1.65; color: var(--fg-muted); }
        .g-hub-jump { display: flex; flex-wrap: wrap; gap: 4px 18px; margin-top: 24px; font-size: 15px; }
        .g-hub-jump a { padding-block: 8px; text-decoration: underline; text-underline-offset: 4px; }
        .g-hub-group { margin-top: 44px; scroll-margin-top: 24px; }
        .g-hub-group h2 { font-family: var(--font-display); font-size: 26px; font-weight: 400; margin-bottom: 14px; }
        .g-hub-list { list-style: none; padding: 0; }
        .g-hub-list li { border-top: 1px solid var(--border); }
        .g-hub-list li:last-child { border-bottom: 1px solid var(--border); }
        .g-hub-list a { display: block; padding-block: 20px; }
        .g-hub-list a:hover .g-hub-title { color: var(--accent-strong); }
        .g-hub-title { display: block; font-family: var(--font-display); font-size: 20px; font-weight: 400; line-height: 1.4; }
        .g-hub-desc { display: block; margin-top: 6px; font-size: 14px; line-height: 1.6; color: var(--fg-soft); }
        .g-hub-cross { margin-top: 40px; font-size: 14px; }
        .g-hub-cross a { text-decoration: underline; }

        @media (max-width: 600px) {
          .g-hub-stand { font-size: 17px; }
          .g-hub-title { font-size: 20px; }
        }
      `}</style>
    </>
  );
}
