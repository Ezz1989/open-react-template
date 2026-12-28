import Link from "next/link";
import type { Locale } from "@/lib/constants";

/**
 * Article text with links inside the sentence: `[label](/articles/x/y)` or `[label](https://…)`.
 * Inside links are written without /ar or /en; the reader's language is added here.
 */
export function RichText({ text, locale }: { text: string; locale: Locale }) {
  const parts = text.split(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]+)\)/g);
  return parts.map((part, i) => {
    if (i % 3 === 0) return part;
    if (i % 3 === 2) return null; // the address, used with its label
    const href = parts[i + 1];
    return href.startsWith("/") ? (
      <Link key={i} href={`/${locale}${href}`} className="g-inline">{part}</Link>
    ) : (
      <a key={i} href={href} className="g-inline" rel="noopener" target="_blank">{part}</a>
    );
  });
}
