/**
 * Shared app-wide constants.
 *
 * PLAY_STORE_URL was previously duplicated in four components. It must track
 * `applicationId` in android/app/build.gradle.kts — if the package ID ever
 * changes again, this is the only place the landing page needs updating.
 */
export const PLAY_PACKAGE_ID = "com.nawahapp";

/**
 * 🔗 MEMO — GOOGLE PLAY LINK IS LIVE BUT NOT YET RESOLVABLE
 *
 * Verified 2026-08-11: this URL returns HTTP 404. The package id is correct;
 * the listing simply is not public yet, because the app sits on the INTERNAL
 * TESTING track only. Every visitor who taps "Get it on Google Play" today
 * lands on a Play error page.
 *
 * It begins resolving by itself once the app is published to production
 * (launch tracker step P15). No code change is needed then — but RE-CHECK the
 * URL after publishing, and consider hiding or labelling the button until then
 * if the site is being actively promoted.
 *
 * Untagged — used only where a canonical URL is wanted (JSON-LD, llms.txt, reset-password). Buttons use homePlayUrl().
 */
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE_ID}`;

/**
 * App Store listing. Live since 2026-10-07 (Apple id 6817668758, see ../info.txt).
 * Used by HeroSection.tsx, CtaSection.tsx, the homepage JSON-LD and llms.txt.
 * The bio short links (/tiktok, /instagram, /facebook, /x) live in app/go/[platform]/route.ts.
 */
export const APP_STORE_URL = "https://apps.apple.com/app/id6817668758";

/**
 * Canonical public host. `babynawah.vercel.app` still resolves and MUST keep
 * working — the shipped Android build hardcodes it as the password-reset
 * redirect (`../lib/features/auth/forgot_password_screen.dart`) — but
 * nawahapp.net is the public-facing domain used on the Play listing, so it is
 * the one every canonical/hreflang/sitemap URL is built from.
 */
export const SITE_URL = "https://www.nawahapp.net";

/** Share picture (og:image) of a page without its own photo. Files: ../store_assets/build/build_share_cards.py;
 *  `key` = the page's path with dashes. */
export function shareImage(locale: Locale, key: string) {
  return [{ url: `/share/${locale}/${key}.jpg`, width: 1200, height: 630 }];
}

/** Google's own link for "Add to favorites" (developers.google.com/search/docs/appearance/favorites, read 2026-12-29):
 *  readers who tap it see Nawah more often in Top Stories, AI Mode and AI Overviews. */
export const GOOGLE_FAVORITE_URL = "https://www.google.com/preferences/favorites?q=nawahapp.net";

/**
 * The languages the site publishes a *separate URL* for.
 *
 * ⚠️ This is not the same thing as the `LangProvider` toggle on the legal
 * pages. That toggle swaps copy client-side at a single URL, which means
 * Googlebot only ever sees English there. Verified at Google Search Central
 * (developers.google.com/search/docs/specialty/international/localized-versions):
 * "Google doesn't use hreflang or the HTML lang attribute to detect the
 * language of a page; instead, we use algorithms to determine the language."
 *
 * So a language only becomes indexable when its text is server-rendered at its
 * own URL. That is what `/en/...` and `/ar/...` exist for.
 */
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

/** BCP-47 codes for hreflang. `ar` is left unregioned deliberately: the
 *  audience spans EG + the GCC and we do not publish per-country variants. */
export const HREFLANG: Record<Locale, string> = { en: "en", ar: "ar" };

/** Which locale answers `x-default` — the version Google serves when no
 *  language/region matches the visitor's browser setting. Arabic is the
 *  primary audience, so Arabic is the fallback. */
export const X_DEFAULT_LOCALE: Locale = "ar";

/** The home page of each language. Arabic is "/" itself; /ar alone does not exist. */
export function homePath(locale: Locale): string {
  return locale === "en" ? "/en" : "/";
}

export const DIR: Record<Locale, "ltr" | "rtl"> = { en: "ltr", ar: "rtl" };

/**
 * 🔗 UTM-TAGGED PLAY LINKS — the only measurement layer this project has.
 *
 * `pubspec.yaml` carries no Meta SDK, no Snapchat SDK and no MMP, so paid
 * social cannot attribute an install. Play Console's
 * "User acquisition → Acquisition reports → Tracked channels (UTM)" reads the
 * utm_* parameters off the store-listing URL and is therefore the whole
 * attribution story. See `../docs/AD_PLAN_150USD.md` §3.
 *
 * Play Console Help (answer/9859173) recommends setting utm_source,
 * utm_medium, utm_campaign, utm_id and utm_source_platform; any parameter left
 * off is reported as "(not set)".
 *
 * ⚠️ Never hand-write a Play URL in a component. Every link must come through
 * here or it lands in the untracked "Play Store (Organic)" bucket and the
 * article that earned the install becomes invisible.
 */
export interface PlayUtm {
  source: string;
  medium: string;
  campaign: string;
  content?: string;
  id?: string;
}

/**
 * Tags on a Play link, twice (2026-12-28): plain `utm_*` for Play Console's own report, and the same string inside
 * `referrer=`, the only part Google Play hands to the installed app (it saves it in profiles.install_referrer).
 */
export function playUrlWithTags(tags: string): string {
  return `${PLAY_STORE_URL}&${tags}&referrer=${encodeURIComponent(tags)}`;
}

export function playStoreUrl(utm?: PlayUtm): string {
  if (!utm) return PLAY_STORE_URL;
  const params = new URLSearchParams({
    utm_source: utm.source,
    utm_medium: utm.medium,
    utm_campaign: utm.campaign,
    utm_source_platform: "web",
  });
  if (utm.content) params.set("utm_content", utm.content);
  if (utm.id) params.set("utm_id", utm.id);
  return playUrlWithTags(params.toString());
}

/**
 * Download buttons on content pages. Until 2026-12-30 they went to Google Play on every device, iPhones included.
 * `/go/page` (app/go/[platform]/route.ts) picks the store by device and builds the store link with these same tags.
 * Campaign -> utm_medium; the route accepts nothing that is not in this list.
 */
export const PAGE_CAMPAIGNS: Record<string, string> = {
  pregnancy_guide: "organic_article",
  father_guide: "organic_article",
  topic_articles: "organic_article",
  tools: "organic_tool",
  names: "organic_names",
  glossary: "organic_glossary",
  about: "organic_page",
};

function pageStoreUrl(campaign: string, content: string): string {
  return `/go/page?${new URLSearchParams({ c: campaign, t: content })}`;
}

/** Every guide article shares one campaign so Play Console can report the
 *  articles as a single channel, with `utm_content` naming the month. */
export function guidePlayUrl(locale: Locale, month: number): string {
  return pageStoreUrl("pregnancy_guide", `${locale}_month_${month}`);
}

/**
 * The father series, deliberately a SEPARATE campaign from `pregnancy_guide`.
 *
 * The two series are judged on different things. The month articles exist to
 * capture head-term search traffic, so sessions are a fair measure of them.
 * The father articles exist to convert one worried reader into an install, so
 * the only number that means anything is store clicks per session — and that
 * comparison is impossible if both series report into one campaign bucket.
 */
export function fatherPlayUrl(locale: Locale, slug: string): string {
  return pageStoreUrl("father_guide", `${locale}_father_${slug}`);
}

/**
 * The calculator tools, their own campaign for the same reason `father_guide`
 * is separate from `pregnancy_guide`: a tool page is judged on a different
 * metric (did the result screen convert to a store click) than an article
 * (did it hold a session), so they must not share one bucket.
 */
export function toolsPlayUrl(locale: Locale, tool: string): string {
  return pageStoreUrl("tools", `${locale}_${tool}`);
}

/**
 * Baby names, split out of `tools` 2026-10-05: names pages are 92% of the
 * site's search impressions, so whether they convert to installs has to be
 * readable on its own in Play Console, not mixed with the calculators.
 */
export function namesPlayUrl(locale: Locale, where: string): string {
  return pageStoreUrl("names", `${locale}_${where}`);
}

/**
 * The P4 article clusters (glossary, صيام الحامل, تكلفة الولادة, etc.) — their own campaign for
 * the same reason father_guide is split from pregnancy_guide: a different content series,
 * judged separately in Play Console's Acquisition reports.
 */
export function articlesPlayUrl(locale: Locale, cluster: string, slug: string): string {
  return pageStoreUrl("topic_articles", `${locale}_${cluster}_${slug}`);
}

/** The one button of the glossary and of the About page. */
export function glossaryPlayUrl(locale: Locale): string {
  return pageStoreUrl("glossary", `${locale}_hub`);
}
export function aboutPlayUrl(locale: Locale): string {
  return pageStoreUrl("about", `${locale}_about`);
}

/**
 * Home-page store buttons (Hero, CTA, Nawal demo) — added 2026-10-11 after PostHog showed 146 people
 * clicking the home page's Play button with an UNTAGGED link, so Play filed every one as organic.
 * `where` names the button so each one reads separately in Play Console.
 */
export function homePlayUrl(where: string): string {
  return playStoreUrl({ source: "nawahapp.net", medium: "website", campaign: "home", content: where });
}

/** App Store campaign link (pt = Nawah's provider token, ct = the channel), same format as the bio links. */
export function appStoreUrl(ct: string): string {
  return `https://apps.apple.com/app/apple-store/id6817668758?pt=129537733&ct=${ct}&mt=8`;
}
