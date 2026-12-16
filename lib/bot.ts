// Crawlers that spoof a normal browser user agent still don't send the browser's fetch-metadata headers.
// Sec-Fetch-Mode / Sec-Fetch-Site are in every browser since March 2023 (MDN, read 2026-12-16).
// shortcut: a pre-2023 browser counts as a bot; revisit only if real old-browser traffic shows up.
const BOT_UA = /bot|crawler|spider|facebookexternalhit|preview|headless/i;

export type FetchHints = { ua: string; mode: string | null; site: string | null };

/** `fromOurPage`: the link only exists on nawahapp.net (home buttons, tool button), so a real tap is same-origin. */
export function isBot({ ua, mode, site }: FetchHints, fromOurPage: boolean): boolean {
  if (BOT_UA.test(ua)) return true;
  if (mode !== "navigate") return true; // HTTP clients and link-preview fetchers
  return fromOurPage && site !== "same-origin"; // opened directly, not tapped on our page
}
