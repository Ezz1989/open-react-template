import type { MetadataRoute } from "next";
import { HREFLANG, LOCALES, SITE_URL, X_DEFAULT_LOCALE } from "@/lib/constants";
import { publishedMonths } from "@/lib/guide-content";
import { publishedArticles } from "@/lib/father-content";
import { FATHER_MONTHS } from "@/lib/father-months";
import { publishedArticles as publishedTopicArticles } from "@/lib/articles-content";
import { TOOLS } from "@/lib/tools-content";
import { GLOSSARY } from "@/lib/glossary";

/**
 * /sitemap.xml
 *
 * Google treats HTML link tags, HTTP headers and sitemap annotations as
 * "equivalent" ways to declare localized versions, so the `alternates.
 * languages` entries here say the same thing the <link rel="alternate"> tags
 * on each page say. Declaring it twice is not redundant in practice: the
 * sitemap is what gets fetched on a schedule.
 *
 * Only published months appear. Listing an unwritten month would advertise a
 * 404, since `dynamicParams = false` means unpublished months are not built.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  const alt = (build: (l: string) => string) => {
    const languages: Record<string, string> = {};
    for (const l of LOCALES) languages[HREFLANG[l]] = build(l);
    languages["x-default"] = build(X_DEFAULT_LOCALE);
    return languages;
  };

  // The home page: "/" in Arabic, "/en" in English (2026-12-31).
  const home = (l: string) => (l === "en" ? `${SITE_URL}/en` : SITE_URL);
  for (const locale of LOCALES) {
    entries.push({
      url: home(locale),
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages: alt(home) },
    });
  }

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/about`,
      changeFrequency: "yearly",
      priority: 0.6,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/about`) },
    });
  }

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/faq`,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/faq`) },
    });
  }

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/guide`,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/guide`) },
    });
  }

  for (const doc of publishedMonths()) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/guide/${doc.month}`,
        lastModified: new Date(doc.updated),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: alt((l) => `${SITE_URL}/${l}/guide/${doc.month}`),
        },
      });
    }
  }

  // The father series. A separate loop rather than a shared one, because these
  // are keyed by slug — folding them into the month loop above would emit
  // /ar/father/1 and advertise a route that does not exist.
  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/father`,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/father`) },
    });
  }

  for (const doc of publishedArticles()) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/father/${doc.slug}`,
        lastModified: new Date(doc.updated),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: alt((l) => `${SITE_URL}/${l}/father/${doc.slug}`),
        },
      });
    }
  }

  // Father month-by-month pages (2026-11-13, lib/father-months.ts).
  for (const m of FATHER_MONTHS) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/father/months/${m.month}`,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: alt((l) => `${SITE_URL}/${l}/father/months/${m.month}`) },
      });
    }
  }

  // The topic articles (P4). Missing from this file until 2026-10-04 — the
  // pages were live and linked from the hub, but Google was never told about
  // them here.
  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/articles`,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/articles`) },
    });
  }

  for (const doc of publishedTopicArticles()) {
    const path = `articles/${doc.cluster}/${doc.slug}`;
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/${path}`,
        lastModified: new Date(doc.updated),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: alt((l) => `${SITE_URL}/${l}/${path}`) },
      });
    }
  }

  // The calculator tools. Same shape as the father-series loop above: keyed
  // by slug, so it gets its own hub + per-tool loop rather than folding into
  // the month numbers.
  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/tools`,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/tools`) },
    });
  }

  for (const tool of TOOLS) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/tools/${tool.slug}`,
        lastModified: new Date(tool.updated),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: alt((l) => `${SITE_URL}/${l}/tools/${tool.slug}`),
        },
      });
    }
  }

  // The per-week "X weeks in months" pages (2026-10-05) redirect to the converter since the
  // SEO prune of 2026-12-17, so they are no longer listed.

  // Baby names hub — hub + /boys + /girls. Single-name pages are noindex since
  // 2026-11-06 (thin, see names/[slug]/page.tsx), so they're left out of here.
  // `updated` isn't tracked per-row in `baby_names` (unlike the guide's
  // `updated` field), so these get no `lastModified` rather than a fake one.
  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}/names`,
      changeFrequency: "monthly",
      priority: 0.6,
      alternates: { languages: alt((l) => `${SITE_URL}/${l}/names`) },
    });
    for (const seg of ["boys", "girls"]) {
      entries.push({
        url: `${SITE_URL}/${locale}/names/${seg}`,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages: alt((l) => `${SITE_URL}/${l}/names/${seg}`) },
      });
    }
  }

  // Due-month pages + their hub: noindex since the SEO prune of 2026-12-17 (kept for the
  // calculator's link), so not listed.

  // Glossary hub — only once entries exist. The per-term pages redirect here since 2026-12-17.
  if (GLOSSARY.length) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}/glossary`,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages: alt((l) => `${SITE_URL}/${l}/glossary`) },
      });
    }
  }

  return entries;
}
