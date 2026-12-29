/**
 * make_gemini_prompt.js: one website article -> the prompt + the JSON schema that gemini_run.py sends to Gemini.
 *
 *   node scripts/articles/make_gemini_prompt.js <cluster> "<topic>" --facts=<facts.md> [--seed="<search words>"] [--rewrite=<slug>]
 *   --rewrite = the new text replaces a live article: same address, and its own page is not offered as a link.
 *
 * Facts file = what Claude read on real pages: one "- fact | page title | https://... | date read" line per fact, then a
 * line "# APP" and the matching lines of Social Media/APP_FEATURES.md. Gemini runs without web access, so every number,
 * price and source it may use has to be in that file.
 * Output: ALT AI/prompts/02-website-articles/article_<cluster>_<topic>_AGY.txt + article_schema.json. Next command is printed.
 */
const fs = require('fs');
const path = require('path');
const { CLUSTERS, CLUSTER_TAGS, resolveCluster } = require('./clusters');
const { suggest } = require('./suggest');

const ROOT = path.join(__dirname, '..', '..'); // nawah-landing/
// Every Gemini prompt lives in the workspace-root `ALT AI` folder (user, 2026-10-19), next to skill 02.
const OUT_DIR = path.join(ROOT, '..', '..', 'ALT AI', 'prompts', '02-website-articles');

// ------------------------------------------------------------------ injected blocks

function blockMsaVoice() {
  return `## Language and tone: Modern Standard Arabic, warm, spoken to BOTH parents

- Address both parents in the PLURAL («أنتم»: احرصوا، طفلكم، يمكنكم) or use a verbal noun (يُنصح بشرب الماء). A script rejects
  every word that speaks to the mother alone (حملكِ، تعرفي، تشعرين) or to exactly two people (أنتما، لكما، تابعا).
- A sentence about her body says «الحامل» or «الأم» (تورّم قدمي الحامل), not «أنتم».
- Warm and direct, never clinical and cold. Sentences of 8 to 15 words, 20 at most. Paragraphs of 2 to 4 sentences.
- **Headings are noun phrases that repeat the real search term** (أعراض الحمل في الشهر الأول), never a joke or a literary line.
- Arabic digits in Arabic text (١٢ not 12), thousands separator «٬». No dialect words. The app's name is «نواة» with ة.
- No fillers or sales talk: «دليلكم الشامل», «بكل ثقة واطمئنان», "comprehensive guide", "crucial", "journey".`;
}

function blockArticleStructure() {
  return `## Structure: fixed order

1. Eyebrow (names the cluster/topic)
2. \`title\` (h1) — written for a person, repeats the search term per the heading rule above
3. \`standfirst\`: the direct answer itself in 30 to 55 words, with the key number, date or yes/no. Never a promise
   of what the article explains ("a direct medical answer about...", "in this article we will...")
4. \`sections[]\` — 5 to 8 H2 sections (see SEO block for length). A section cites only if it
   makes a factual claim. Use \`bullets\` for lists/steps and \`table\` for any comparison
5. \`redFlags\` — **before the CTA**, if this topic has any (required whenever medical: true and a
   symptom/timing dimension exists; omit the field entirely, don't fake one, if it genuinely
   doesn't apply)
6. \`cta\` — see the CTA section below
7. \`faqs\` — real questions a reader would actually ask, plain text (no FAQPage schema — Google
   deprecated the FAQ rich result 2026-05-08)
8. \`citations\` — full URL list

Prose rules: no em dash as a rhythm
device, no "not only X but also Y", no forced groups of three, no \`stands as/serves as/boasts/
plays a vital role\`, no trailing "-ing" clauses bolted on, no vague "experts say" — name the body
or cut the claim, sentence case in headings, no curly quotes, no emoji in body prose.`;
}

function blockByline() {
  return `## Byline honesty — non-negotiable

**There is no clinician on this project.** Never write "Reviewed by Dr. X" or imply clinical
review — that is a fabricated credential on YMYL health content, the single worst thing this
site could ship. If the article needs a byline line, it credits the Nawah team and states plainly
that no clinician wrote or reviewed the page. This rule has no exception for traffic value.`;
}

function blockSources() {
  return `## Facts: only from the list above

- Every number, price, date, law, deadline and medical claim comes from the FACTS list, with that line's page in \`citations\`
  and its id in the section's \`cites\`. Never invent, round or estimate one. Not in the list = leave it out.
- Use only the URLs of the FACTS list, copied exactly. Never write another URL.
- Never attribute anything vaguely to "studies" or "doctors". Never soften a warning sign.
- Where rules or prices change often, say when they were checked and name the authority to ask.`;
}

function blockSeo(topic, searches, live) {
  const list = searches.length
    ? searches.slice(0, 40).map(x => `- ${x.q}  (${x.markets.join('+')})`).join('\n')
    : '- (autocomplete returned nothing — pick the phrasing WebTeb/SuperMama use in their titles)';
  return `## SEO — this article must rank on Google AND get quoted by AI answers

**Real Google searches for this topic** (Google autocomplete, Egypt \`eg\` and Saudi \`sa\`, pulled
${new Date().toISOString().slice(0, 10)} — what people actually type; \`eg+sa\` = searched in both):

${list}

Rules — each is checked by a script before publishing; a failed check sends the article back:

1. **Primary keyword** = the strongest search above that matches "${topic}". Put it in
   \`primaryKeyword\`. It must appear: at the START of \`title.ar\`, in \`metaTitle.ar\`, in
   \`description.ar\`, in the first sentence of the first section, and in at least 2 H2 headings.
2. **Secondary keywords**: 6–12 other searches from the list, in \`keywords\`. Each becomes an H2
   heading or a FAQ question, worded as people type it. No stuffing — each used once or twice.
3. **\`metaTitle.ar\` ≤ 60 characters**, keyword first, ends with " | نواة". \`metaTitle.en\` ≤ 60.
4. **\`description.ar\` 120–155 characters**, contains the primary keyword, gives the answer. \`description.en\` ≤ 155.
5. **Answer first (AI-quotable):** the first paragraph of section 1 answers the search directly in
   2–3 sentences that make sense quoted alone. No preamble.
6. **Length: 1,200–1,800 Arabic words** across sections. Short paragraphs (2–4 sentences).
7. **Every H2 section stands alone** — readable if an AI lifts only that section.
8. **Structure AI engines extract:** bulleted steps for any "how", a \`table\` for any comparison
   or price list, a one-sentence plain definition for any medical term.
9. **FAQs: 6–8**, questions copied from the search list above where possible, answers 2–4 sentences.
10. **\`slug\`**: short English kebab-case of the keyword (e.g. \`iron-during-pregnancy\`), ≤ 5 words.
11. **\`imageQuery\`**: an English Pexels search for a calm editorial hero photo — objects or hands,
    no identifiable faces, no bare belly, no Latin text/signage in shot.
12. **Internal links:** pick 2–4 pages from the live list below that a reader of THIS article would
    open next; put their paths in \`related\`.
13. **Name the source inside the sentence** for every key medical fact: \`وفقاً لهيئة الخدمات
    الصحية البريطانية (NHS)، …\` — not only in the citation list. AI answer engines quote sentences
    that carry their own attribution (GEO audit of this site, 2026-10-05: 0 inline attributions).
14. **Concrete numbers, only from the FACTS list,** with their unit and attribution.
15. **Each H2 opens with one plain fact sentence** that answers that heading on its own — the
    sentence an AI would lift. Context and reassurance come after it, never before.

**Live pages on nawahapp.net** (for \`related\` — and do not duplicate their topic):
${live.map(x => `- ${x}`).join('\n')}`;
}


function blockArticleCta(c) {
  return `## The CTA — one real feature, never a generic ask

"People install because the content was useful, not because
you asked them to." A generic "download our app" block is the named failure mode.

This cluster's CTA anchor: **${c.ctaFeature}**

- Name the actual Nawah feature and why it answers what THIS article just explained — not a
  generic pitch.
- Use only what the APP lines of the FACTS say. The baby budget is on the father's account only. The app has no vaccination
  schedule, no paperwork list and no price comparison. No "free", no prices, no ratings, no user numbers.
- Do not write a store URL. The site adds the link.
- One ask only, placed after \`redFlags\`, never before it.`;
}


// ------------------------------------------------------------------ modes


function promptArticle(c, topic, opts) {
  return `You are an Arabic pregnancy-content writer for **نواة (Nawah)**, an Arabic
pregnancy-tracking app used in Egypt and the Gulf, writing one **website article** in Modern
Standard Arabic, plus its English version. This is NOT social-video content — no dialect.

# THE TASK

Write one complete article for the cluster **${c.name}** on this topic:

> **${topic}**
${opts.old ? `This text replaces an article that is already live: keep the slug "${opts.old}".\n` : ''}

This cluster's job: **${c.job}**
${c.note ? `Cluster rules: ${c.note}` : ''}

${c.topicGate}

# FACTS (read on the real pages by Claude; the only facts you may use)

${opts.facts}

${blockSeo(topic, opts.searches, opts.live)}

${blockMsaVoice()}

${blockArticleStructure()}

${blockByline()}

${blockSources()}

${blockArticleCta(c)}

# OUTPUT FORMAT — one JSON code block, nothing else

Every text field is \`{ "ar": "...", "en": "..." }\`. English is a faithful, natural translation of
the Arabic (not a different article). Section/FAQ/redFlags \`cites\` hold citation ids.

\`\`\`json
{
  "cluster": "${c.tag}",
  "slug": "english-kebab-slug",
  "primaryKeyword": "the Arabic primary keyword, verbatim from the search list",
  "keywords": ["secondary search 1", "secondary search 2"],
  "imageQuery": "english pexels query",
  "related": ["/ar/guide/3", "/ar/articles/food_safety/dates-during-pregnancy"],
  "eyebrow": { "ar": "...", "en": "..." },
  "title": { "ar": "...", "en": "..." },
  "metaTitle": { "ar": "... | نواة", "en": "... | Nawah" },
  "description": { "ar": "120–155 chars", "en": "..." },
  "standfirst": { "ar": "...", "en": "..." },
  "sections": [
    {
      "heading": { "ar": "noun phrase with a search term", "en": "..." },
      "body": [ { "ar": "paragraph", "en": "..." } ],
      "bullets": [ { "ar": "...", "en": "..." } ],
      "table": { "head": [ { "ar": "...", "en": "..." } ], "rows": [ [ { "ar": "...", "en": "..." } ] ] },
      "cites": ["src1"]
    }
  ],
  "redFlags": ${c.medical ? '{ "intro": { "ar": "...", "en": "..." }, "items": [ { "ar": "...", "en": "..." } ], "cites": ["src1"] }' : 'null'},
  "cta": { "headline": { "ar": "...", "en": "..." }, "body": { "ar": "names the ONE feature", "en": "..." }, "button": { "ar": "حمِّلوا تطبيق الحمل", "en": "Download the pregnancy app" } },
  "faqs": [ { "q": { "ar": "...", "en": "..." }, "a": { "ar": "...", "en": "..." } } ],
  "citations": [ { "id": "src1", "org": "NHS", "title": { "ar": "...", "en": "..." }, "url": "https://...", "retrieved": "YYYY-MM-DD" } ]
}
\`\`\`

Omit \`bullets\`/\`table\`/\`cites\` on a section that has none.${c.medical ? ' Omit \`redFlags\` only if the topic genuinely has none.' : ''}
The FACTS list is complete. Don't run any tool or command, don't search the web. Return the JSON only.`;
}

/** Every live page path, so Gemini links to real pages and never duplicates one. Read from the
 *  content files — a hand-kept list would go stale the first time an article ships. */
function livePages() {
  const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return ''; } };
  const out = ['/ar/guide (months 1–9: /ar/guide/1 … /ar/guide/9)', '/ar/tools', '/ar/names', '/ar/father'];
  for (const m of read('lib/father-content.ts').matchAll(/^\s{2}slug: "([^"]+)"/gm)) out.push(`/ar/father/${m[1]}`);
  for (const m of read('lib/articles-content.ts').matchAll(/cluster: "([^"]+)",\s*\n\s*slug: "([^"]+)"/g)) out.push(`/ar/articles/${m[1]}/${m[2]}`);
  try {
    for (const a of JSON.parse(read('lib/articles-generated.json') || '[]')) out.push(`/ar/articles/${a.cluster}/${a.slug}`);
  } catch { /* first run — file not there yet */ }
  return out;
}

// ------------------------------------------------------------------ schema

const obj = (properties, optional = []) => ({ type: 'object', properties, required: Object.keys(properties).filter(k => !optional.includes(k)) });
const list = items => ({ type: 'array', items });
const str = { type: 'string' };
const both = obj({ ar: str, en: str });
const SCHEMA = obj({
  cluster: str, slug: str, primaryKeyword: str, keywords: list(str), imageQuery: str, related: list(str),
  eyebrow: both, title: both, metaTitle: both, description: both, standfirst: both,
  sections: list(obj({
    heading: both, body: list(both), bullets: list(both),
    table: obj({ head: list(both), rows: list(list(both)) }), cites: list(str),
  }, ['bullets', 'table', 'cites'])),
  redFlags: obj({ intro: both, items: list(both), cites: list(str) }, ['cites']),
  cta: obj({ headline: both, body: both, button: both }),
  faqs: list(obj({ q: both, a: both })),
  citations: list(obj({ id: str, org: str, title: both, url: str, retrieved: str })),
}, ['redFlags']);

// ------------------------------------------------------------------ run

const slug = s => String(s).replace(/[^\w؀-ۿ]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const flag = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const stop = why => { console.error(`❌ ${why}`); process.exit(1); };

const [, , tag, topic] = process.argv;
const c = resolveCluster(tag);
if (!c || !topic || topic.startsWith('--')) stop(`use: make_gemini_prompt.js <cluster> "<topic>" --facts=<facts.md>\n   clusters: ${CLUSTER_TAGS.join(' · ')}`);
if (!flag('facts') || !fs.existsSync(flag('facts'))) stop('--facts=<facts.md> is missing: Gemini has no web access, the facts go into the prompt');
const facts = fs.readFileSync(flag('facts'), 'utf8').trim();
if (!/https?:\/\//.test(facts)) stop('the facts file has no source address');
if (!/^# APP/m.test(facts)) stop('the facts file has no "# APP" part (lines copied from Social Media/APP_FEATURES.md)');

(async () => {
  const old = flag('rewrite');
  if (old && !livePages().some(x => x.endsWith('/' + old))) stop(`--rewrite=${old}: no such live article`);
  const searches = await suggest(flag('seed') || topic);
  if (!searches.length) stop(`nobody types "${flag('seed') || topic}" into Google (or this computer is offline): choose other search words with --seed=`);
  const name = `article_${c.tag}_${slug(topic)}`;
  const head = `▶ WHERE TO RUN: agy, through ALT AI/Automation/scripts/gemini_run.py\nWebsite article · ${c.tag} · ${new Date().toISOString().slice(0, 10)}\nChecked answer is copied to nawah-landing/content/articles/<slug>.json\n\n`;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, `${name}_AGY.txt`), schema = path.join(OUT_DIR, 'article_schema.json');
  fs.writeFileSync(file, head + promptArticle(c, topic, { searches, facts, live: livePages().filter(x => !old || !x.endsWith('/' + old)), old }) + '\n', 'utf8');
  fs.writeFileSync(schema, JSON.stringify(SCHEMA, null, 1) + '\n', 'utf8');
  const here = f => f.replace(/\\/g, '/');
  console.log(`✓ ${searches.length} real Google searches, ${facts.length} characters of facts\nNext, from ALT AI/Automation (add --check first, it costs nothing):\n` +
    `python scripts/gemini_run.py "${here(file)}" "${here(path.join(OUT_DIR, name + '.json'))}" --schema "${here(schema)}" --kind article`);
})();
