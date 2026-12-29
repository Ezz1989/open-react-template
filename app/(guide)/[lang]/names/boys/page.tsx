import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HREFLANG, LOCALES, SITE_URL, X_DEFAULT_LOCALE, type Locale, shareImage } from "@/lib/constants";
import { getAllNames } from "@/lib/names-data";
import { NAMES_BOYS } from "@/lib/names-content";
import { GuideHeader, GuideFooter } from "@/components/guide/GuideChrome";
import { NameGrid } from "@/components/names/NameGrid";
import { NamesQa } from "@/components/names/NamesQa";
import { NamesIntro } from "@/components/names/NamesIntro";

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

  const path = (l: Locale) => `${SITE_URL}/${l}/names/boys`;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[HREFLANG[l]] = path(l);
  languages["x-default"] = path(X_DEFAULT_LOCALE);

  return {
    title: NAMES_BOYS.metaTitle[locale],
    description: NAMES_BOYS.description[locale],
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type: "website",
      title: NAMES_BOYS.metaTitle[locale],
      description: NAMES_BOYS.description[locale],
      url: path(locale),
      siteName: "Nawah",
      locale: locale === "ar" ? "ar_AR" : "en_US",
      images: shareImage(locale, "names-boys"),
    },
  };
}

export default async function BoyNamesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang as Locale;
  if (!LOCALES.includes(locale)) notFound();

  const boys = (await getAllNames()).filter((n) => n.gender === "male");

  return (
    <>
      <GuideHeader locale={locale} altPath={`/${locale === "en" ? "ar" : "en"}/names/boys`} variant="neutral" />
      <main id="main" className="container g-hub">
        <NamesIntro locale={locale} active="boys" />
        <div style={{ marginTop: 40 }}>
          <NameGrid names={boys} locale={locale} />
        </div>
        <NamesQa page="boys" count={boys.length} locale={locale} />
      </main>
      <GuideFooter locale={locale} />
      <style>{`
        .g-hub { max-width: 1000px; padding-block: 56px 0; }
        .g-hub-stand { margin-top: 16px; font-size: 19px; line-height: 1.65; color: var(--fg-muted); }
      `}</style>
    </>
  );
}
