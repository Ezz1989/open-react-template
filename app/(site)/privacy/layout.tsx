import type { Metadata } from "next";

// The page itself is a client component, so its canonical address lives here.
export const metadata: Metadata = { alternates: { canonical: "/privacy" } };

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
