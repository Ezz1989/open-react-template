// Run after `npm run build`: node --test scripts/seo-prune.test.mjs
//
// SEO prune 2026-12-17 (Google drop, Gemini report 76 + Claude triage): the 84 week→months pages and
// the 15×2 glossary term pages fold into their hubs (308, onto the matching row / term), the due-month pages stay for the calculator
// but leave the index (noindex, out of the sitemap). These checks read the real build output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const APP = new URL("../.next/server/app/", import.meta.url);
const read = (p) => readFileSync(new URL(p, APP), "utf8");
const GLOSSARY = require("../lib/glossary-generated.json");
const sitemap = read("sitemap.xml.body");
// React's text escaping, so a body excerpt can be found in the HTML.
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

test("sitemap drops week pages, glossary term pages and every due page", () => {
  assert.doesNotMatch(sitemap, /\/tools\/weeks-months\/\d/);
  assert.doesNotMatch(sitemap, /\/glossary\/[a-z]/);
  assert.doesNotMatch(sitemap, /\/due[/<"]/);
});

test("sitemap keeps the two hubs", () => {
  for (const l of ["ar", "en"]) {
    assert.match(sitemap, new RegExp(`/${l}/tools/weeks-months<`));
    assert.match(sitemap, new RegExp(`/${l}/glossary<`));
  }
});

test("due hub and due-month pages are noindex", () => {
  const robots = /<meta name="robots" content="noindex/;
  assert.match(read("ar/due.html"), robots);
  // Due months roll forward with the build date, so take whichever one this build made.
  const month = readdirSync(new URL("en/due/", APP)).find((f) => f.endsWith(".html"));
  assert.match(read(`en/due/${month}`), robots);
});

test("glossary hub carries every term in full, with an anchor", () => {
  for (const l of ["ar", "en"]) {
    const html = read(`${l}/glossary.html`);
    for (const e of GLOSSARY) {
      assert.match(html, new RegExp(`id="${e.slug}"`), `${l} anchor ${e.slug}`);
      // The body paragraphs used to live only on the term page.
      assert.ok(html.includes(escape(e.body[0][l].slice(0, 40))), `${l} body ${e.slug}`);
    }
  }
});

test("converter hub answers every week in a table", () => {
  for (const l of ["ar", "en"]) {
    const html = read(`${l}/tools/weeks-months.html`);
    assert.match(html, /id="week-1"/);
    assert.match(html, /id="week-42"/);
    // Carry rule: 91 days must read "3 months", not "2 months and 30 days".
    if (l === "en") assert.match(html, /id="week-13"><th scope="row">13<\/th><td>Month 4 of 9<\/td><td>3 months<\/td>/);
    if (l === "en") assert.match(html, /id="week-20">.*?<td>Papaya · ~25.6 cm<\/td>/);
    assert.doesNotMatch(html, /href="\/(ar|en)\/tools\/weeks-months\/\d/);
  }
});

test("old URLs redirect permanently to their hub", async () => {
  const rules = await require("../next.config.js").redirects();
  const find = (src) => rules.find((r) => r.source === src);
  const week = find("/:lang(ar|en)/tools/weeks-months/:week(\\d+)");
  const term = find("/:lang(ar|en)/glossary/:slug");
  assert.deepEqual([week?.destination, week?.permanent], ["/:lang/tools/weeks-months#week-:week", true]);
  assert.deepEqual([term?.destination, term?.permanent], ["/:lang/glossary#:slug", true]);
});
