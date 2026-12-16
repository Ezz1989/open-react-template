// Run: node --test scripts/bot.test.mjs   (Node 22.18+ strips the TypeScript types of lib/bot.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isBot } from "../lib/bot.ts";

const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";

test("real tap on a home button (same-origin navigation) is human", () => {
  assert.equal(isBot({ ua: PHONE, mode: "navigate", site: "same-origin" }, true), false);
});

test("crawler with a normal Mac user agent but no fetch-metadata headers is a bot", () => {
  // 2026-12-16 analysis: 400 home_download_click hits vs 8 real taps, mostly Mac UAs from datacenters.
  assert.equal(isBot({ ua: MAC, mode: null, site: null }, true), true);
});

test("home link opened directly (not from our page) is a bot", () => {
  assert.equal(isBot({ ua: MAC, mode: "navigate", site: "none" }, true), true);
});

test("bio/invite link opened from another app is human", () => {
  assert.equal(isBot({ ua: PHONE, mode: "navigate", site: "none" }, false), false);
  assert.equal(isBot({ ua: PHONE, mode: "navigate", site: "cross-site" }, false), false);
});

test("link preview fetcher (no navigate mode) is a bot", () => {
  assert.equal(isBot({ ua: "WhatsApp/2.24.1 A", mode: null, site: null }, false), true);
});

test("named crawler is a bot even with browser headers", () => {
  assert.equal(isBot({ ua: "Mozilla/5.0 (compatible; Googlebot/2.1)", mode: "navigate", site: "none" }, false), true);
  assert.equal(isBot({ ua: "facebookexternalhit/1.1", mode: "navigate", site: "none" }, false), true);
});
