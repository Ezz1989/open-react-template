// Run after `npm run build`: node --test scripts/home-lang.test.mjs
// "/" is the Arabic home page and "/en" the English one (2026-12-31). Reads the real build output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../.next/server/app/${p}`, import.meta.url), "utf8");
const SITE = "https://www.nawahapp.net";
const PAGES = [
  { file: "index.html", lang: "ar", dir: "rtl", url: SITE, other: "/en" },
  { file: "en.html", lang: "en", dir: "ltr", url: `${SITE}/en`, other: "/" },
];

for (const { file, lang, dir, url, other } of PAGES) {
  test(`${file}: own language, own canonical, both versions named, button leads to the other`, () => {
    const html = read(file);
    assert.match(html, new RegExp(`<html lang="${lang}" dir="${dir}"`));
    assert.ok(html.includes(`<link rel="canonical" href="${url}"/>`));
    for (const [code, href] of [["ar", SITE], ["en", `${SITE}/en`], ["x-default", SITE]]) {
      assert.ok(html.includes(`<link rel="alternate" hrefLang="${code}" href="${href}"/>`), `${code} missing`);
    }
    const button = [...html.matchAll(/<a [^>]*>/g)].map((m) => m[0]).find((a) => a.includes("langBtn"));
    assert.ok(button?.includes(`href="${other}"`), button);
  });
}

test("sitemap lists both home pages", () => {
  const xml = read("sitemap.xml.body");
  assert.ok(xml.includes(`<loc>${SITE}</loc>`) && xml.includes(`<loc>${SITE}/en</loc>`));
});

test("English pages lead to the English home page, Arabic ones to the Arabic", () => {
  assert.match(read("en/faq.html"), /<a (?=[^>]*nav-logo)[^>]*href="\/en"/);
  assert.match(read("ar/faq.html"), /<a (?=[^>]*nav-logo)[^>]*href="\/"/);
});
