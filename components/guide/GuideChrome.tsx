import Image from "next/image";
import Link from "next/link";
import { DIR, homePath, type Locale } from "@/lib/constants";
import { FAQ } from "@/lib/faq-content";

/**
 * Header and footer for the guide routes.
 *
 * Server components on purpose. The marketing site's `Navbar` cannot be reused
 * here: it is a client component that reads `useLang()`, and its links are
 * on-page anchors (`#features`, `#nawal`) that do not exist on a guide page.
 * `LegalLayout` skips `Navbar` for the same reason — see `../CLAUDE.md`.
 *
 * The language switch is a real `<Link>` to the other locale's URL, not a
 * state toggle. That is the whole point of these routes: both languages have
 * to exist as fetchable, crawlable documents.
 */

const T = {
  skip: { en: "Skip to content", ar: "تخطَّ إلى المحتوى" },
  home: { en: "Nawah", ar: "نواة" },
  homeLink: { en: "Home", ar: "الرئيسية" },
  guide: { en: "Mother's guide", ar: "دليل الأم" },
  father: { en: "Father's guide", ar: "دليل الأب" },
  tools: { en: "Tools", ar: "الأدوات" },
  names: { en: "Baby names", ar: "أسماء المواليد" },
  // Each language written out in full, in itself (owner 2026-11-06).
  switchTo: { en: "العربية", ar: "English" },
  switchLabel: { en: "Read this page in Arabic", ar: "Read this page in English" },
  /** Trust link on every guide page — the GEO audit (2026-10-05) found no
   *  about link from the articles, a weak spot for health content. */
  about: { en: "About Nawah", ar: "عن نواة" },
  privacy: { en: "Privacy", ar: "الخصوصية" },
  terms: { en: "Terms", ar: "شروط الاستخدام" },
  deleteAccount: { en: "Delete account", ar: "حذف الحساب" },
  rights: {
    en: "Nawah. Neither of you is doing this alone.",
    ar: "نواة. مش لوحدك في الحكاية دي.",
  },
} as const;

export function GuideHeader({
  locale,
  altPath,
  variant = "neutral",
}: {
  locale: Locale;
  /** Path of the SAME page in the other locale, e.g. "/ar/guide/3". */
  altPath: string;
  /** Tints the bar with the section's role colour — rose for the mother's
      guide, green for the father's. "about" has no owner, so it stays neutral. */
  variant?: "mother" | "father" | "neutral";
}) {
  const other: Locale = locale === "en" ? "ar" : "en";
  return (
    <header className={`guide-head guide-head-${variant}`}>
      <a href="#main" className="skip-link">{T.skip[locale]}</a>
      <div className="container guide-head-inner">
        <Link href={homePath(locale)} className="nav-logo" aria-label={T.home[locale]}>
          <Image
            src="/nawah-lockup-dark.svg"
            alt={T.home[locale]}
            width={1954}
            height={965}
            style={{ height: 32, width: "auto", objectFit: "contain" }}
          />
        </Link>

        <nav className="guide-head-right">
          <Link href={homePath(locale)}>{T.homeLink[locale]}</Link>
          <Link href={`/${locale}/guide`}>{T.guide[locale]}</Link>
          {/* Without this the father series is reachable only from its own
              articles and the sitemap — orphaned from the month pages, which
              are the ones that actually have inbound links today. */}
          <Link href={`/${locale}/father`}>{T.father[locale]}</Link>
          <Link href={`/${locale}/tools`}>{T.tools[locale]}</Link>
          <Link href={`/${locale}/names`}>{T.names[locale]}</Link>
        </nav>
        {/* Outside the nav: on phones it stays beside the logo while the links take their own row. */}
        <Link
          href={altPath}
          hrefLang={other}
          lang={other}
          dir={DIR[other]}
          className="guide-lang"
          aria-label={T.switchLabel[locale]}
        >
          {T.switchTo[locale]}
        </Link>
      </div>

      <style>{`
        .guide-head { border-bottom: 1px solid var(--border); background: var(--bg); }
        .guide-head-mother { background: var(--rose-100); }
        .guide-head-father { background: var(--navy-100); }
        .guide-head-inner {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; padding-block: 18px;
        }
        .guide-head-right { display: flex; align-items: center; gap: 20px; font-size: 14px; margin-inline-start: auto; }
        /* nowrap: a label must never break over two lines, it would read as two links. */
        .guide-head-right a { color: var(--fg-muted); white-space: nowrap; }
        .guide-head-right a:hover { color: var(--fg); }
        .guide-lang {
          border: 1px solid var(--border); border-radius: 999px;
          padding: 6px 14px; font-size: 14px; white-space: nowrap; color: var(--fg);
        }

        /* Links on their own row, wrapping if they must: in one row they ran past the screen edge and body clips
           overflow, so the last links and the language button could not be reached (2026-12-28). */
        @media (max-width: 700px) {
          .guide-head-inner { flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding-block: 12px 6px; }
          .guide-head-right { order: 3; flex: 1 0 100%; flex-wrap: wrap; gap: 0 18px; }
          .guide-head-right a { padding-block: 11px; }
          .guide-lang { padding: 10px 16px; }
        }
      `}</style>
    </header>
  );
}

export function GuideFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="guide-foot">
      <div className="container guide-foot-inner">
        <span>
          © {new Date().getFullYear()} {T.rights[locale]}
        </span>
        <span className="guide-foot-links">
          <Link href={`/${locale}/about`}>{T.about[locale]}</Link>
          <Link href={`/${locale}/faq`}>{FAQ.footerLabel[locale]}</Link>
          <Link href="/privacy">{T.privacy[locale]}</Link>
          <Link href="/terms">{T.terms[locale]}</Link>
          <Link href="/delete-account">{T.deleteAccount[locale]}</Link>
        </span>
      </div>

      <style>{`
        .guide-foot {
          border-top: 1px solid var(--border); margin-top: 80px;
          padding-block: 28px; font-size: 13px; color: var(--fg-soft);
        }
        .guide-foot-inner {
          display: flex; flex-wrap: wrap; gap: 12px 24px;
          align-items: center; justify-content: space-between;
        }
        .guide-foot-links { display: flex; flex-wrap: wrap; gap: 8px 20px; }
        .guide-foot-links a { padding-block: 4px; }
        .guide-foot-links a:hover { color: var(--fg); }
      `}</style>
    </footer>
  );
}
