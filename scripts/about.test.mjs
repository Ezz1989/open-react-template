// Run after `npm run build`: node --test scripts/about.test.mjs
//
// 2026-12-17 (Gemini report 76, step 6 — trust): the About page says how the guide is written, with no medical
// review claimed, and gives a working contact email. Arabic from Gemini prompt 77.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (l) => readFileSync(new URL(`../.next/server/app/${l}/about.html`, import.meta.url), "utf8");

test("about page carries the editorial section in both languages", () => {
  assert.match(read("en"), /<h2>How we write the guide<\/h2>/);
  assert.match(read("en"), /No doctor writes or reviews these pages/);
  assert.match(read("en"), /Most medical facts come from health bodies/);
  assert.match(read("ar"), /<h2>كيف نكتب الدليل<\/h2>/);
  assert.match(read("ar"), /لا يكتب هذه الصفحات طبيب ولا يراجعها/);
  assert.match(read("ar"), /ونستمد معظم الحقائق الطبية من جهات صحية/);
  assert.doesNotMatch(read("ar"), /كل معلومة طبية مصدرها/); // the old "every" claim (prompt 78 fixed it)
});

test("the contact email is a mailto link", () => {
  for (const l of ["ar", "en"]) assert.match(read(l), /<a href="mailto:contact-us@nawahapp.net">contact-us@nawahapp.net<\/a>/);
});
