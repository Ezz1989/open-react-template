/**
 * ingest.mjs — Gemini article JSON → checked, published article.
 *
 *   node scripts/articles/ingest.mjs --dry                     check every content/articles/*.json, write nothing
 *   node scripts/articles/ingest.mjs --dry --only=<slug>,<slug>  check these
 *   node scripts/articles/ingest.mjs --only=<slug>,<slug>      put these in, every other article stays as it is live
 *   node scripts/articles/ingest.mjs --file=<answer.json>     only the text rules, for an answer that is not in the folder yet
 * A real run must name its articles: an unfinished one that passes the checks would go out with the rest.
 *
 * For each file:
 *   1. SEO gate: keyword placement, title/description length,
 *      length, FAQ count, section count. ERRORS block publishing; WARNINGS are printed.
 *   2. Every citation URL is requested — anything that doesn't answer 2xx/3xx is an error.
 *      This only proves the page exists. Claude still opens each one and checks it says what the
 *      article claims (§5) before pushing; the script can't read meaning.
 *   3. Hero photo from Pexels (`imageQuery`) → public/articles/<slug>-hero.jpg, once. The JSON must
 *      then get a hand-written `heroAlt` after someone has LOOKED at the photo (§6) — until it does,
 *      the article is held back.
 *   4. Writes lib/articles-generated.json, which lib/articles-content.ts merges into ARTICLES.
 *
 * Files whose `cluster` isn't a known tag (the Sept drafts, already hand-ported) are skipped.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { addressErrors } from "./address.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
const IN_DIR = join(REPO, "content", "articles");
const OUT = join(REPO, "lib", "articles-generated.json");
const IMG_DIR = join(REPO, "public", "articles");
const DRY = process.argv.includes("--dry");
const FILE = process.argv.find((a) => a.startsWith("--file="))?.slice(7); // gemini_run.py: errors as JSON, sent back to Gemini
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",").filter(Boolean);
if (!ONLY?.length && !DRY && !FILE) throw new Error("name the articles: --only=<slug>,<slug> (or --dry to check all of them)");
const { CLUSTERS } = createRequire(import.meta.url)("./clusters.js");
const TODAY = new Date().toISOString().slice(0, 10);

/** Loose Arabic match: tashkeel off, أإآ→ا, ة→ه, ى→ي — so "الحامل" matches "الحامِل". */
const norm = (t = "") => t
  .replace(/[ً-ْٰـ]/g, "")
  .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
  .replace(/\s+/g, " ").trim();
const has = (text, kw) => norm(text).includes(norm(kw));
const words = (t = "") => t.split(/\s+/).filter(Boolean).length;

/** `/articles/<cluster>/<slug>`, `/father/<slug>`, `/guide/<n>`… : does the site have this page? */
const FATHER_SLUGS = new Set([...readFileSync(join(REPO, "lib", "father-content.ts"), "utf8").matchAll(/^\s+slug: "([^"]+)"/gm)].map((m) => m[1]));
const TOOL_SLUGS = new Set([...readFileSync(join(REPO, "lib", "tools-content.ts"), "utf8").matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]));
const TOPIC_PATHS = new Set([
  ...(existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : []).map((x) => `${x.cluster}/${x.slug}`),
  ...[...readFileSync(join(REPO, "lib", "articles-content.ts"), "utf8").matchAll(/cluster: "([^"]+)",\s+slug: "([^"]+)"/g)].map((m) => `${m[1]}/${m[2]}`),
]);
// Articles named in this same run count as pages, so new ones can link to each other. One that fails still fails the run.
if (ONLY) for (const f of readdirSync(IN_DIR).filter((n) => n.endsWith(".json"))) {
  try { const a = parseFile(join(IN_DIR, f)); if (ONLY.includes(a.slug)) TOPIC_PATHS.add(`${a.cluster}/${a.slug}`); } catch { /* reported by the main loop */ }
}
function livePath(path) {
  const [kind, x, y, extra] = path.split("#")[0].split("/").filter(Boolean);
  if (extra) return false;
  if (!x) return ["articles", "father", "guide", "tools", "names", "glossary", "faq", "about"].includes(kind);
  if (kind === "articles") return TOPIC_PATHS.has(`${x}/${y}`);
  if (kind === "father") return x === "months" ? /^[1-9]$/.test(y) : !y && FATHER_SLUGS.has(x);
  if (kind === "guide") return !y && /^[1-9]$/.test(x);
  if (kind === "tools") return !y && TOOL_SLUGS.has(x);
  return kind === "names" && !y && ["boys", "girls"].includes(x);
}

function parseFile(file) {
  const raw = readFileSync(file, "utf8");
  return JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
}

function seoCheck(a) {
  const E = [], W = [];
  for (const f of ["slug", "primaryKeyword", "title", "metaTitle", "description", "standfirst", "eyebrow", "sections", "faqs", "cta", "citations"])
    if (!a[f]) E.push(`missing ${f}`);
  if (E.length) return { E, W };

  const kw = a.primaryKeyword;
  if (!/^[a-z0-9]+(-[a-z0-9]+){0,5}$/.test(a.slug)) E.push(`slug "${a.slug}" not short english kebab-case`);
  if (!norm(a.title.ar).startsWith(norm(kw)) && !has(a.title.ar.slice(0, kw.length + 15), kw))
    E.push(`title.ar doesn't start with the keyword "${kw}"`);
  if (!has(a.metaTitle.ar, kw)) E.push("metaTitle.ar missing the keyword");
  if (a.metaTitle.ar.length > 60) E.push(`metaTitle.ar ${a.metaTitle.ar.length} chars (max 60)`);
  if (a.metaTitle.en.length > 60) E.push(`metaTitle.en ${a.metaTitle.en.length} chars (max 60)`);
  if (a.description.en.length > 160) E.push(`description.en ${a.description.en.length} chars (max 160)`);
  if (!has(a.description.ar, kw)) E.push("description.ar missing the keyword");
  const dl = a.description.ar.length;
  if (dl < 100 || dl > 170) E.push(`description.ar ${dl} chars (want 120–155)`);
  else if (dl < 120 || dl > 155) W.push(`description.ar ${dl} chars (want 120–155)`);

  const first = a.sections[0]?.body?.[0]?.ar ?? "";
  if (!has(first.split(/[.!؟?]/)[0] + " " + first.slice(0, 200), kw)) E.push("keyword not in the opening sentence");
  const h2kw = a.sections.filter((s) => has(s.heading.ar, kw)).length;
  if (h2kw < 2) W.push(`keyword in ${h2kw} H2s (want ≥ 2)`);
  if (a.sections.length < 5) W.push(`${a.sections.length} sections (want 5–8)`);

  const arText = a.sections.flatMap((s) => [
    ...(s.body ?? []), ...(s.bullets ?? []), ...(s.afterBullets ?? []),
    ...(s.table ? s.table.rows.flat() : []),
  ]).map((x) => x.ar).join(" ") + " " + a.faqs.map((f) => f.q.ar + " " + f.a.ar).join(" ");
  const n = words(arText);
  if (n < 900) E.push(`only ${n} Arabic words (want 1,200–1,800)`);
  else if (n < 1200) W.push(`${n} Arabic words (want 1,200–1,800)`);
  if (a.faqs.length < 6) W.push(`${a.faqs.length} FAQs (want 6–8)`);
  if (/[0-9]/.test(arText.replace(/https?:\S+|\]\(\/[^)]*\)/g, ""))) W.push("Latin digits in Arabic prose (use ٠-٩)");

  const everyAr = [], everyText = [];
  (function walk(o) {
    if (o && typeof o === "object") {
      if (typeof o.ar === "string") { everyAr.push(o.ar); everyText.push(o.ar, o.en ?? ""); }
      else Object.values(o).forEach(walk);
    }
  })({ ...a, citations: null });
  const address = addressErrors(everyAr.join(" "));
  if (address.length) E.push(`${address.length} words speak to the mother alone or to two people: ${[...new Set(address)].slice(0, 12).join("، ")}`);
  for (const [, href] of everyText.join(" ").matchAll(/\]\((\/[^)\s]+)\)/g))
    if (!livePath(href)) E.push(`link to a page that does not exist: ${href}`);
  for (const r of a.related ?? []) if (!livePath(r.replace(/^\/(ar|en)/, ""))) E.push(`related page does not exist: ${r}`);

  const ids = new Set(a.citations.map((c) => c.id));
  const used = [...a.sections.flatMap((s) => s.cites ?? []), ...(a.redFlags?.cites ?? []), ...a.faqs.flatMap((f) => f.cites ?? [])];
  for (const id of used) if (!ids.has(id)) E.push(`cites unknown source id "${id}"`);
  const blocked = a.citations.filter((c) => /acog\.org|cdc\.gov/.test(c.url));
  if (blocked.length) E.push(`ACOG/CDC can't be verified by fetch: ${blocked.map((c) => c.url).join(", ")}`);
  return { E, W, words: n };
}

// Owner 2026-11-13 ("publish it as it is"): these two block every automated check (403 / reset) but are real health
// charities / NHS Scotland pages. A block from THEM is a warning, not an error; any other dead link still blocks.
// Owner 2026-12-17 ("any resource would do"): the Gulf/Egypt cost + paperwork sources, checked in headless Chromium
// that day. sis.gov.eg ×2 + tawuniya: the page loaded (fetch failed). alyaum, elwatannews: Cloudflare challenge.
// my.gov.sa: Cloudflare block, no Wayback copy (real national portal, pages unseen). bupa.com.sa, u.ae: time out from
// two networks; burjeel: 403. Those three have a 200 Wayback snapshot of the cited page from 2026.
// shortcut: allowed per host, so a future dead URL on these hosts only warns; read the "warn" lines on each run.
const BOT_BLOCKING_HOSTS = [
  "www.tommys.org", "www.nhsinform.scot",
  "my.gov.sa", "www.alyaum.com", "www.elwatannews.com", "sis.gov.eg", "hrightsstudies.sis.gov.eg", "www.tawuniya.com",
  "www.bupa.com.sa", "u.ae", "burjeel.com",
];

const checked = new Map(); // url → problem or null; one answer per page, however many articles cite it
const waiting = [];
let open = 0;

/** At most 24 pages open at once; a slow page gets a second, longer try before it counts as unreachable. */
function checkUrl(url) {
  if (!checked.has(url)) checked.set(url, (async () => {
    if (open >= 24) await new Promise((go) => waiting.push(go));
    open++;
    try {
      for (const ms of [15000, 25000]) {
        try {
          const res = await fetch(url, {
            redirect: "follow",
            headers: { "User-Agent": "Mozilla/5.0 (compatible; NawahLinkCheck/1.0)" },
            signal: AbortSignal.timeout(ms),
          });
          return res.status >= 400 ? `dead source ${res.status}: ${url}` : null;
        } catch (e) {
          if (ms === 25000) return `source unreachable (${e.name}): ${url}`;
        }
      }
    } finally {
      open--;
      waiting.shift()?.();
    }
  })());
  return checked.get(url);
}

const scriptable = (c) => !BOT_BLOCKING_HOSTS.includes(new URL(c.url).hostname);

async function linkCheck(a) {
  for (const c of a.citations) if (!scriptable(c)) console.log(`    warn   not fetchable by script (owner-approved host): ${c.url}`);
  return (await Promise.all(a.citations.filter(scriptable).map((c) => checkUrl(c.url)))).filter(Boolean);
}

function pexelsKey() {
  const env = join(REPO, "..", "Social Media", ".env");
  const line = readFileSync(env, "utf8").split(/\r?\n/).find((l) => l.trim().startsWith("PEXELS_API_KEY="));
  return line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
}

/** Downloads the hero once; returns the GuideImage minus alt, or null. */
async function hero(a) {
  const file = join(IMG_DIR, `${a.slug}-hero.jpg`);
  const credits = join(IMG_DIR, "credits.json");
  const all = existsSync(credits) ? JSON.parse(readFileSync(credits, "utf8")) : [];
  const known = all.find((c) => c.slot === `${a.slug}-hero`);
  if (known && existsSync(file)) return known;
  if (DRY || !a.imageQuery) return null;

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", a.imageQuery);
  url.searchParams.set("orientation", "landscape");
  url.searchParams.set("per_page", "15");
  const res = await fetch(url, { headers: { Authorization: pexelsKey() } });
  if (!res.ok) throw new Error(`Pexels ${res.status}`);
  const usedIds = new Set(all.map((c) => c.pexelsUrl));
  const photo = (await res.json()).photos.find((p) => !usedIds.has(p.url));
  if (!photo) return null;
  const img = await fetch(photo.src.large2x ?? photo.src.large);
  writeFileSync(file, Buffer.from(await img.arrayBuffer()));
  const credit = {
    slot: `${a.slug}-hero`,
    src: `/articles/${a.slug}-hero.jpg`,
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
    pexelsUrl: photo.url,
    width: photo.width,
    height: photo.height,
  };
  writeFileSync(credits, JSON.stringify([...all, credit], null, 2) + "\n");
  return credit;
}

if (FILE) {
  const a = parseFile(FILE);
  const E = CLUSTERS[a.cluster] ? seoCheck(a).E : [`unknown cluster "${a.cluster}"`];
  if (a.redFlags && !(a.redFlags.intro?.ar && a.redFlags.intro?.en)) E.push("redFlags needs intro {ar, en}");
  console.log(JSON.stringify(E));
  process.exit(0);
}

const files = readdirSync(IN_DIR).filter((f) => f.endsWith(".json"));
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];
const out = [];
const seen = new Set();
let failed = 0;

// Open every page now, so the loop below waits for the slowest one instead of for all of them in turn.
for (const f of files) {
  try {
    const a = parseFile(join(IN_DIR, f));
    if (CLUSTERS[a.cluster] && (!ONLY || ONLY.includes(a.slug)) && !seoCheck(a).E.length) a.citations.filter(scriptable).forEach((c) => checkUrl(c.url));
  } catch { /* the loop below reports a broken file */ }
}

for (const f of files) {
  let a;
  try { a = parseFile(join(IN_DIR, f)); } catch (e) { console.log(`✗ ${f}: not valid JSON (${e.message})`); failed++; continue; }
  if (!CLUSTERS[a.cluster]) continue; // legacy Sept draft, already hand-ported
  if (ONLY && !ONLY.includes(a.slug)) {
    const live = prev.find((p) => p.slug === a.slug);
    if (live) out.push(live);
    continue;
  }
  seen.add(a.slug);

  const { E, W, words: n } = seoCheck(a);
  // 2026-11-13: Gemini wrote redFlags.title instead of .intro and the build crashed on .intro.ar — catch it here.
  if (a.redFlags && !(a.redFlags.intro?.ar && a.redFlags.intro?.en)) E.push("redFlags needs intro {ar, en} (not title)");
  if (!E.length) E.push(...(await linkCheck(a)));
  const img = E.length ? null : await hero(a);
  if (!E.length && !img) E.push("no hero photo found — change imageQuery");
  if (!E.length && !(a.heroAlt?.ar && a.heroAlt?.en))
    E.push(`heroAlt missing — LOOK at public/articles/${a.slug}-hero.jpg, then add "heroAlt": {ar, en} to ${f}`);
  if (!E.length && out.some((o) => o.slug === a.slug)) E.push(`duplicate slug ${a.slug}`);

  console.log(`${E.length ? "✗" : "✓"} ${f} → /articles/${a.cluster}/${a.slug}${n ? `  (${n} words)` : ""}`);
  for (const e of E) console.log(`    ERROR  ${e}`);
  for (const w of W) console.log(`    warn   ${w}`);
  if (E.length) {
    failed++;
    const old = prev.find((p) => p.slug === a.slug); // keep the live version live while a fix is pending
    if (old) out.push(old);
    continue;
  }

  const { slot, ...image } = img;
  out.push({
    cluster: a.cluster,
    slug: a.slug,
    published: true,
    hero: { ...image, alt: a.heroAlt },
    eyebrow: a.eyebrow,
    title: a.title,
    metaTitle: a.metaTitle,
    description: a.description,
    standfirst: a.standfirst,
    sections: a.sections,
    ...(a.redFlags ? { redFlags: a.redFlags } : {}),
    faqs: a.faqs,
    cta: a.cta,
    citations: a.citations,
    keywords: [a.primaryKeyword, ...(a.keywords ?? [])],
    related: a.related ?? [],
    // `updated` in the source file = the day its text last really changed; the first publish day never moves.
    updated: a.updated ?? prev.find((p) => p.slug === a.slug)?.updated ?? TODAY,
    datePublished: a.datePublished ?? prev.find((p) => p.slug === a.slug)?.datePublished ?? TODAY,
  });
}

for (const slug of ONLY ?? []) if (!seen.has(slug)) { console.log(`✗ ${slug}: no such article in content/articles`); failed++; }
if (!DRY) writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`\n${out.length} article(s) in lib/articles-generated.json${DRY ? " (dry run, nothing written)" : ""} · ${failed} need fixing`);
process.exitCode = failed ? 1 : 0;
