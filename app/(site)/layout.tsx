import { SiteChrome } from "@/components/layout/SiteChrome";
import { PageLoader } from "@/components/layout/PageLoader";

/** The public site: every page gets the navbar and footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageLoader />
      <SiteChrome>{children}</SiteChrome>
    </>
  );
}
