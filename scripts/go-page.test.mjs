// The download button on content pages must open the store of the visitor's device (2026-12-30: iPhones were sent to Google Play).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const constants = readFileSync("lib/constants.ts", "utf8");

test("no content page button links straight to one store", () => {
  for (const fn of ["guidePlayUrl", "fatherPlayUrl", "toolsPlayUrl", "namesPlayUrl", "articlesPlayUrl", "glossaryPlayUrl", "aboutPlayUrl"]) {
    const body = constants.split(`export function ${fn}(`)[1].split("\n}")[0];
    const campaign = body.match(/pageStoreUrl\("(\w+)"/)?.[1];
    assert.ok(campaign, `${fn} must go through /go/page`);
    assert.match(constants, new RegExp(`^  ${campaign}: "organic_`, "m"), `${campaign} is missing from PAGE_CAMPAIGNS`);
  }
});
