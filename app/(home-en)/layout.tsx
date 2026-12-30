import { SiteShell, siteMetadata } from "@/components/SiteShell";

// The English home page, /en (2026-12-31). Its own root layout, because only a root layout can serve <html lang="en">.
export const metadata = siteMetadata;

export default function HomeEnRootLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en" fixed>{children}</SiteShell>;
}
