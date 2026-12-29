import { after, NextRequest, NextResponse } from "next/server";
import { isBot } from "@/lib/bot";
import { PAGE_CAMPAIGNS, playStoreUrl, playUrlWithTags } from "@/lib/constants";

/**
 * Bio links (nawahapp.net/tiktok|instagram|facebook|x, rewritten here in
 * next.config.js): send the visitor to the right store and count the tap.
 *
 * Apple devices → App Store, everyone else → Play. "Macintosh" is in the list
 * because iPad Safari sends a Mac user agent; Android never does. 307 so
 * browsers don't cache one store.
 *
 * Each tap becomes a `bio_link_click` event in the same PostHog EU project as
 * the app and site, sent after the redirect so it adds no delay. Link-preview
 * crawlers are kept but flagged `is_bot`, so filter them out when counting.
 */
// Links the app itself sends: same store pick, their own campaign tags and event, so they are not counted as
// bio taps. "share" = the link inside cards shared from the app (1.0.8 share sheet "Copy link"). "invite" = the
// link in the partner-invite message (app 1.0.9+, NEXTBUILD R9): shows whether the partner even taps it, and
// utm_source=partner_invite reaches profiles.install_referrer on Android.
const APP_LINKS: Record<string, { ct: string; utm: string; event: string }> = {
  share: { ct: "app_share", utm: "utm_source=app_share&utm_medium=referral&utm_campaign=share_card", event: "share_link_click" },
  invite: { ct: "partner_invite", utm: "utm_source=partner_invite&utm_medium=referral&utm_campaign=pair_invite", event: "invite_link_click" },
  // The QR code in the home page's download section (nawahapp.net/qr), scanned from a computer screen.
  qr: { ct: "web_qr", utm: "utm_source=nawahapp.net&utm_medium=qr&utm_campaign=home&utm_source_platform=web", event: "qr_scan" },
  // Store button inside the due-date calculator's result box (Deep Research 2026-11-13: Android visitors never see the
  // iOS Smart App Banner). Same "tools" campaign as toolsPlayUrl, its own event so the result box is countable.
  tool_due: {
    ct: "web_tool_due",
    utm: "utm_source=nawahapp.net&utm_medium=organic_tool&utm_campaign=tools&utm_content=due_result&utm_source_platform=web",
    event: "tool_download_click",
  },
  // "Try the app" on /doctors, the page the emails to doctors link to (2026-12-26).
  doctors: {
    ct: "web_doctors",
    utm: "utm_source=nawahapp.net&utm_medium=website&utm_campaign=doctors&utm_source_platform=web",
    event: "doctors_download_click",
  },
  // Home page «حمِّلوا تطبيق الحمل» pills (A2, 2026-11-06): one link that picks the store by device. Same tags as
  // homePlayUrl(where) / appStoreUrl(`web_${where}`), so both stores keep a single "home" campaign.
  ...Object.fromEntries(
    ["nav", "hero", "download"].map((where) => [
      `home_${where}`,
      {
        ct: `web_${where}`,
        utm: `utm_source=nawahapp.net&utm_medium=website&utm_campaign=home&utm_content=${where}&utm_source_platform=web`,
        event: "home_download_click",
      },
    ]),
  ),
};

/** /go/page?c=<campaign>&t=<page>: the download button of an article, month, father, tool or name page. */
function pageLink(req: NextRequest) {
  const campaign = req.nextUrl.searchParams.get("c") ?? "";
  const content = req.nextUrl.searchParams.get("t") ?? "";
  if (!Object.hasOwn(PAGE_CAMPAIGNS, campaign) || !/^[\w-]{1,120}$/.test(content)) return null;
  return { campaign, content, medium: PAGE_CAMPAIGNS[campaign] };
}

const PLATFORMS = new Set(["page", "tiktok", "instagram", "facebook", "x", ...Object.keys(APP_LINKS)]);
const APPLE = /iPhone|iPad|iPod|Macintosh/;

export async function GET(req: NextRequest, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  if (!PLATFORMS.has(platform)) return new NextResponse("Not found", { status: 404 });

  const ua = req.headers.get("user-agent") ?? "";
  const store = APPLE.test(ua) ? "app_store" : "play";
  // Same campaign tags as the old config redirects, so store reports stay continuous.
  const app = APP_LINKS[platform];
  const page = platform === "page" ? pageLink(req) : null;
  if (platform === "page" && !page) return new NextResponse("Not found", { status: 404 });
  const destination =
    store === "app_store"
      ? `https://apps.apple.com/app/apple-store/id6817668758?pt=129537733&ct=${page ? `web_${page.campaign}` : app ? app.ct : `${platform}_bio`}&mt=8`
      : page
        ? playStoreUrl({ source: "nawahapp.net", ...page })
        : playUrlWithTags(app ? app.utm : `utm_source=${platform}&utm_medium=organic&utm_campaign=bio_sep26`);

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const mode = req.headers.get("sec-fetch-mode");
  const site = req.headers.get("sec-fetch-site");
  // page, home_*, tool_due and doctors buttons live only on nawahapp.net pages.
  const fromOurPage = platform === "page" || platform.startsWith("home_") || platform === "tool_due" || platform === "doctors";
  if (key) {
    after(() =>
      fetch("https://eu.i.posthog.com/i/v0/e/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: key,
          event: page ? "page_download_click" : app ? app.event : "bio_link_click",
          distinct_id: crypto.randomUUID(),
          properties: {
            platform,
            store,
            ...(page && { campaign: page.campaign, page: page.content }),
            country: req.headers.get("x-vercel-ip-country"),
            is_bot: isBot({ ua, mode, site }, fromOurPage),
            // Kept so the filter can be audited and re-tuned in PostHog.
            fetch_mode: mode,
            fetch_site: site,
            $raw_user_agent: ua,
            $process_person_profile: false,
          },
        }),
      }).catch(() => {}), // analytics must never break the redirect
    );
  }

  return NextResponse.redirect(destination, 307);
}
