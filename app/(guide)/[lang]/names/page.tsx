import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HREFLANG, LOCALES, SITE_URL, X_DEFAULT_LOCALE, type Locale, shareImage } from "@/lib/constants";
import { getAllNames } from "@/lib/names-data";
import { NAMES_HUB } from "@/lib/names-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";
import { NameGrid } from "@/components/names/NameGrid";
import { NamesQa } from "@/components/names/NamesQa";

/**
 * The names hub: two big links (boys/girls), then every name, paged five at
 * a time (all still in the HTML). That list is the point —
 * it is 250 internal links landing on pages that otherwise have no other
 * inbound link on the site, exactly the "orphan page" problem the guide's
 * prev/next nav exists to avoid for the month articles.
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

  const path = (l: Locale) => `${SITE_URL}/${l}/names`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: NAMES_HUB.metaTitle[locale],
    description: NAMES_HUB.metaDescription[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: NAMES_HUB.metaTitle[locale],
      description: NAMES_HUB.metaDescription[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "names"),
    },
  };
}

export default async function NamesHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) notFound();

  // Origin chips removed 2026-10-06 (user): the origin is the app's reason to
  // download now. /names/origin/* now 308s to the hub (next.config.js).
  const all = await getAllNames();

  return (
    <>
      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/names`} variant="neutral" />

      <main id="main" className="container g-hub">
        <h1 className="display-md">{NAMES_HUB.title[locale]}</h1>
        <p className="g-hub-stand">{NAMES_HUB.description[locale]}</p>

        <div className="n-shortcuts">
          <Link href={`/${locale}/names/boys`} className="n-shortcut">
            {locale === "ar" ? "أسماء أولاد" : "Boy names"}
          </Link>
          <Link href={`/${locale}/names/girls`} className="n-shortcut">
            {locale === "ar" ? "أسماء بنات" : "Girl names"}
          </Link>
        </div>

        <h2 className="n-all-heading">{locale === "ar" ? "كل الأسماء" : "All names"}</h2>
        <NameGrid names={all} locale={locale} />
        <NamesQa page="hub" count={all.length} locale={locale} />
      </main>

      <GuideFooter locale={locale} />

      <style>{`
        .g-hub { max-width: 1000px; padding-block: 56px 0; }
        .g-hub-stand { margin-top: 16px; font-size: 19px; line-height: 1.65; color: var(--fg-muted); }
        .n-shortcuts { display: flex; gap: 12px; margin-top: 32px; }
        .n-shortcut {
          flex: 1; padding: 20px; text-align: center;
          font-family: var(--font-display); font-size: 20px;
          background: var(--chip-bg); border-radius: var(--radius-md);
        }
        .n-all-heading { font-family: var(--font-display); font-size: 26px; font-weight: 400; margin: 48px 0 20px; }

        @media (max-width: 600px) {
          .n-shortcuts { flex-direction: column; }
        }
      `}</style>
    </>
  );
}
