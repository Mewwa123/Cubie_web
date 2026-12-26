import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShopBrowser } from "@/components/sections/ShopBrowser";
import { pageMetadata } from "@/lib/seo";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = pageMetadata({
  title: "Shop 3D printed figures",
  description:
    "Browse 3D printed anime and game figures from Cubie in Sri Lanka, as clean prints or hand-painted. Message us on WhatsApp to order, or ask about a custom print.",
  path: "/shop/",
});

/** The catalogue: a grid of photos, so it loads instantly on any phone. */
export default function ShopPage() {
  return (
    <>
      <div className="pt-28 lg:pt-36">
        <Container>
          <SectionHeading
            as="h1"
            title="The shop"
            intro="Every piece is printed to order — choose a clean 3D print, or have it painted by hand."
          />

          <div className="mt-10 lg:mt-14">
            {/* useSearchParams needs a Suspense boundary during prerender. */}
            <Suspense fallback={<div className="h-10" />}>
              <ShopBrowser />
            </Suspense>
          </div>
        </Container>
      </div>

      <ContactBand
        title="Can't see what you're after?"
        body="Looking for a figure that isn't here, a custom part or a hand-painted version? Just ask, we're happy to help."
      />
    </>
  );
}
