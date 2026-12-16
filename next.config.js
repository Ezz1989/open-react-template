/** @type {import('next').NextConfig} */
const nextConfig = {
  // babynawah.vercel.app must keep serving (the shipped Android build uses it
  // for password resets), but Google indexed it as the homepage's canonical
  // instead of www.nawahapp.net. noindex on that host only; links still work.
  async headers() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "babynawah.vercel.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  // Bio links (/tiktok, /instagram, /facebook, /x) are served by
  // app/go/[platform]/route.ts, which picks the store per device and counts
  // the tap in PostHog. Rewrite, not redirect, so the public URL stays short.
  async rewrites() {
    // /share = links in shared cards (app 1.0.8) · /invite = the partner-invite message (app 1.0.9+)
    // · /qr = the QR code on the home page's download section (2026-11-06).
    return [{ source: "/:platform(tiktok|instagram|facebook|x|share|invite|qr)", destination: "/go/:platform" }];
  },
  async redirects() {
    return [
      // Short share link: nawahapp.net/play → Play listing, tagged so installs
      // show up under "Tracked channels (UTM)" instead of organic.
      // Temporary (307) so a later change isn't stuck in browser caches.
      {
        source: "/play",
        destination:
          "https://play.google.com/store/apps/details?id=com.nawahapp&utm_source=nawahapp.net&utm_medium=shortlink&utm_campaign=play&utm_source_platform=web",
        permanent: false,
      },
      // Origin pages removed 2026-10-06 (user: no name origin anywhere on the
      // site except the hub's one sentence). Permanent, so Google moves their
      // ranking onto the hub instead of dropping it.
      { source: "/:lang(ar|en)/names/origin/:origin", destination: "/:lang/names", permanent: true },
      // SEO prune 2026-12-17 (Google drop since 27 Oct; Gemini report 76 + Claude triage): thin
      // template pages fold into their hub, which now carries their answer (week table, full terms),
      // landing on the matching row / term.
      { source: "/:lang(ar|en)/tools/weeks-months/:week(\\d+)", destination: "/:lang/tools/weeks-months#week-:week", permanent: true },
      { source: "/:lang(ar|en)/glossary/:slug", destination: "/:lang/glossary#:slug", permanent: true },
      // The Facebook Page has no username, only a numeric id.
      {
        source: "/fb",
        destination: "https://www.facebook.com/profile.php?id=61593761370296",
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
