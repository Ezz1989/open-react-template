import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Only the month pages' bullets are normal symptoms. Anywhere else the green
// "What's common" box would list danger signs as normal (E173).
const page = (p) => readFileSync(new URL(`../app/(guide)/[lang]/${p}/page.tsx`, import.meta.url), "utf8");
const call = (src) => src.match(/<PanicNormalPanel[\s\S]*?\/>/)[0];

test("the green box is fed on month pages only", () => {
  assert.match(call(page("guide/[month]")), /sections=/);
  assert.doesNotMatch(call(page("articles/[cluster]/[slug]")), /sections=/);
  assert.doesNotMatch(call(page("father/[slug]")), /sections=/);
});
