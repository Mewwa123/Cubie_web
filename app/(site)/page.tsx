import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { Hero } from "@/components/sections/Hero";
import { ScrollStatement } from "@/components/sections/ScrollStatement";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { FinishesSection } from "@/components/sections/FinishesSection";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { WorkshopTeaser } from "@/components/sections/WorkshopTeaser";
import { ContactBand } from "@/components/sections/ContactBand";

/**
 * Home. The flow: see the shop → what it's about → what's for sale → printed
 * or hand-painted → how it's made → who makes it → talk to them.
 *
 * Exactly one live 3D scene on this page (the hero). Everything else is
 * images and markup, so the page is light even on an older phone. The scroll
 * motion is CSS and small observers, not a scroll library on every frame.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <Hero />
      <ScrollStatement />
      <ServicesSection />
      <FeaturedProducts />
      <FinishesSection />
      <ProcessTimeline />
      <WorkshopTeaser />
      <ContactBand />
    </>
  );
}
