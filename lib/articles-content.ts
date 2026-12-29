import type {
  Citation,
  Faq,
  GuideCta,
  GuideImage,
  Localized,
  RedFlags,
  Section,
} from "./guide-content";
import generated from "./articles-generated.json";

/**
 * THE P4 TOPIC-CLUSTER ARTICLES — standalone SEO articles that are neither a
 * pregnancy month nor a father event.
 *
 * WHY A THIRD CONTENT TYPE INSTEAD OF FORCING ONE OF THE OTHER TWO
 * ------------------------------------------------------------------------
 * `GuideMonth` is indexed by gestational month; `FatherArticle` is indexed by
 * a father-facing event and always addresses him. Neither index fits a topic
 * like صيام الحامل or تكلفة الولادة — these aren't tied to a month, and most
 * aren't father-voiced. Reusing `Section`/`RedFlags`/`Faq`/`Citation`/
 * `GuideCta`/`GuideImage`/`Localized` from guide-content.ts rather than
 * redeclaring them, since the shape of a paragraph or a citation doesn't
 * change with the content type — only `cluster`/`slug` as the new index does.
 *
 * Source texts live in `content/articles/*.json` (all 38 since 2026-12-29); `scripts/articles/ingest.mjs`
 * checks them and writes `articles-generated.json`. Rules: `../Social Media/WEBSITE.md`.
 */
export interface Article {
  /** Which of the 11 clusters in `scripts/articles/clusters.js` this is. */
  cluster: string;
  /** URL segment. */
  slug: string;
  published: boolean;

  hero: GuideImage;

  /** Block 1 of the structure (eyebrow, title, standfirst, ... in the order they are shown). */
  eyebrow: Localized;
  title: Localized;
  metaTitle: Localized;
  description: Localized;
  standfirst: Localized;

  sections: Section[];
  redFlags?: RedFlags;
  faqs: Faq[];
  cta: GuideCta;
  citations: Citation[];

  /** ISO date the text last really changed. */
  updated: string;
  /** ISO date the page first went live. Never moves. */
  datePublished: string;

  /** Primary keyword first, then the secondary searches (from Google autocomplete). */
  keywords?: string[];
  /** Internal links Gemini picked from the live-page list, as /ar/... paths. */
  related?: string[];
}

/**
 * The topic-articles hub. Added 2026-09-16 alongside the first 4 published
 * entries — the route existed before this (individual [cluster]/[slug]
 * pages were live) but nothing on the site linked to any of them: no hub
 * page, no nav entry. Same gap FATHER_HUB already solved for the father
 * series; this is that pattern applied here.
 */
export const ARTICLES_HUB: {
  title: Localized;
  metaTitle: Localized;
  description: Localized;
  standfirst: Localized;
} = {
  title: { ar: "مقالات الحمل والولادة", en: "Pregnancy and birth articles" },
  metaTitle: {
    ar: "مقالات الحمل والولادة والمولود | نواة",
    en: "Pregnancy, Birth and Newborn Articles | Nawah",
  },
  description: {
    ar: "مقالات بمصادرها عن تكلفة الولادة والتأمين، وتسجيل المولود، وإجازة الوضع، والأكل والصيام في الحمل، وصحة الحامل، ودور الأب.",
    en: "Sourced articles on birth costs and insurance, newborn registration, maternity leave, food and fasting, health in pregnancy and the father's part.",
  },
  standfirst: {
    ar: "دليل الأم يشرح الحمل شهراً بعد شهر. وهذه المقالات تجيب عن الأسئلة التي لا ترتبط بشهر واحد: التكاليف، والأوراق الرسمية، والأكل، والصحة.",
    en: "The month-by-month guide follows the pregnancy in order. These articles answer the questions that do not belong to one month: costs, papers, food and health.",
  },
};

/** The hub's sections, in reading order. A cluster that is missing here lands in `health`. */
export const ARTICLE_GROUPS: { id: string; title: Localized; clusters: string[] }[] = [
  { id: "costs", title: { ar: "تكلفة الولادة والتأمين", en: "Birth costs and insurance" }, clusters: ["birth_cost"] },
  { id: "papers", title: { ar: "أوراق المولود وإجازة الوضع", en: "Newborn papers and maternity leave" }, clusters: ["newborn_admin"] },
  { id: "food", title: { ar: "الأكل والصيام في الحمل", en: "Food and fasting in pregnancy" }, clusters: ["food_safety", "fasting"] },
  { id: "health", title: { ar: "صحة الحامل والجنين", en: "Health in pregnancy" }, clusters: ["mother_expansion", "gender_prediction", "csection"] },
  { id: "after-birth", title: { ar: "بعد الولادة", en: "After the birth" }, clusters: ["postpartum", "aqiqah"] },
  { id: "father", title: { ar: "للأب", en: "For the father" }, clusters: ["father_expansion"] },
];

export function groupedArticles() {
  const known = new Set(ARTICLE_GROUPS.flatMap((g) => g.clusters));
  return ARTICLE_GROUPS.map((g) => ({
    ...g,
    articles: publishedArticles().filter((a) => g.clusters.includes(a.cluster) || (g.id === "health" && !known.has(a.cluster))),
  }));
}

/** Everything `ingest.mjs` has checked and published, from `content/articles/*.json`. */
export const ARTICLES = generated as unknown as Article[];

export function resolveArticle(cluster: string, slug: string): Article | null {
  return ARTICLES.find((a) => a.cluster === cluster && a.slug === slug && a.published) ?? null;
}

export function publishedArticles(): Article[] {
  return ARTICLES.filter((a) => a.published);
}
