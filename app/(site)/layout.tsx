import { SiteChrome } from "@/components/layout/SiteChrome";

/** The public site: every page gets the navbar and footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
