import { NextResponse } from "next/server";
import { playUrlWithTags } from "@/lib/constants";

/**
 * Short share link: nawahapp.net/play → Play listing, tagged so installs show up under "Tracked channels (UTM)"
 * instead of organic. A route and not a next.config.js redirect: that one decodes the `referrer` value, so the app
 * would receive only utm_source. Temporary (307) so a later change isn't stuck in browser caches.
 */
export const dynamic = "force-static";

export function GET() {
  return NextResponse.redirect(
    playUrlWithTags("utm_source=nawahapp.net&utm_medium=shortlink&utm_campaign=play&utm_source_platform=web"),
    307,
  );
}
