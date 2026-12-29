// Run after `npm run build`: node --test scripts/app-pages.test.mjs
//
// 2026-12-28 (WEB-GPT-1/2/3): Play links carry our tags to the installed app, and the site says in plain text that
// Nawah is on Android and iPhone. Reads the real build output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PAGE_CAMPAIGNS, playStoreUrl, playUrlWithTags } from "../lib/constants.ts";

const APP = new URL("../.next/server/app/", import.meta.url);
const read = (p) => readFileSync(new URL(p, APP), "utf8");
const unescape = (s) => s.replace(/&amp;/g, "&");

/** What the app does with the referrer (install_source.dart parseUtm): the utm_* pairs of a query string. */
const received = (url) => Object.fromEntries(new URLSearchParams(new URL(url).searchParams.get("referrer")));
const plain = (url) => Object.fromEntries([...new URL(url).searchParams].filter(([k]) => k.startsWith("utm_")));

test("the app receives exactly the tags Play Console sees", () => {
  for (const url of [
    playUrlWithTags("utm_source=partner_invite&utm_medium=referral&utm_campaign=pair_invite"),
    playStoreUrl({ source: "nawahapp.net", medium: "website", campaign: "home", content: "hero" }),
  ]) {
    assert.equal(new URL(url).searchParams.get("id"), "com.nawahapp");
    assert.deepEqual(received(url), plain(url));
    assert.ok(received(url).utm_source);
    assert.ok(new URL(url).searchParams.get("referrer").length <= 512);
  }
});

// Content pages link to /go/page since 2026-12-30 (it picks the store by device); home and FAQ keep one button per store.
test("every store link in the built pages carries tags the store will receive", () => {
  let n = 0;
  let pages = 0;
  for (const f of readdirSync(APP, { recursive: true })) {
    if (!f.endsWith(".html")) continue;
    const html = read(f.replaceAll("\\", "/"));
    for (const [, href] of html.matchAll(/href="(\/go\/page[^"]*)"/g)) {
      const q = new URL(unescape(href), "https://www.nawahapp.net").searchParams;
      assert.ok(Object.hasOwn(PAGE_CAMPAIGNS, q.get("c")), `${f}: ${href}`);
      assert.match(q.get("t"), /^[\w-]{1,120}$/, f); // the same check as app/go/[platform]/route.ts
      pages++;
    }
    for (const [, href] of html.matchAll(/href="(https:\/\/play\.google\.com\/[^"]+)"/g)) {
      const url = unescape(href);
      if (!url.includes("utm_")) continue;
      assert.deepEqual(received(url), plain(url), f);
      n++;
    }
  }
  assert.ok(n >= 4, `only ${n} tagged Play links found`);
  assert.ok(pages > 100, `only ${pages} /go/page links found`);
});

test("/play sends the whole referrer in its real Location header", () => {
  const { status, headers } = JSON.parse(read("play.meta"));
  assert.equal(status, 307);
  assert.deepEqual(received(headers.location), plain(headers.location));
  assert.equal(received(headers.location).utm_campaign, "play");
});

test("home page names both phones and both stores, with one app node per store", () => {
  const html = read("index.html");
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  for (const w of ["أندرويد", "آيفون", "Google Play", "App Store"]) assert.ok(text.includes(w), w);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
  const apps = graph.filter((x) => x["@type"] === "MobileApplication");
  assert.deepEqual(apps.map((a) => a.url), [
    "https://play.google.com/store/apps/details?id=com.nawahapp",
    "https://apps.apple.com/app/id6817668758",
  ]);
  assert.ok(apps.every((a) => a.offers.price === 0 && !a.aggregateRating)); // never publish a rating we don't have
});

test("questions page: both languages, both stores, in the sitemap, llms.txt and footers", () => {
  const sitemap = read("sitemap.xml.body");
  const llms = read("llms.txt.body");
  for (const l of ["ar", "en"]) {
    const html = read(`${l}/faq.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://www.nawahapp.net/${l}/faq"`));
    assert.equal((html.match(/<h2>/g) ?? []).length, 10);
    assert.equal((html.match(/href="https:\/\/play\.google\.com/g) ?? []).length, 2);
    assert.equal((html.match(/href="https:\/\/apps\.apple\.com/g) ?? []).length, 2);
    assert.match(html, new RegExp(`href="/${l}/tools/due-date"`));
    assert.ok(sitemap.includes(`/${l}/faq<`));
    assert.ok(llms.includes(`/${l}/faq)`));
    assert.match(read(`${l}/about.html`), new RegExp(`href="/${l}/faq"`));
  }
  assert.match(read("index.html"), /href="\/ar\/faq"/);
});

test("Arabic speaks in the plural, never the dual", () => {
  const ar = read("ar/faq.html").replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(ar, /لكما|كلاكما|يمكنكما|هاتفيكما|أنتما|[ء-ي]+كما(?![ء-ي])/);
});
