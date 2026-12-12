import { Hero } from "@/components/sections/Hero";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { FinishesSection } from "@/components/sections/FinishesSection";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { WorkshopTeaser } from "@/components/sections/WorkshopTeaser";
import { ContactBand } from "@/components/sections/ContactBand";

/**
 * Home. The flow: see the shop → see what's for sale → printed or hand-painted →
 * how it's made → who makes it → talk to them.
 *
 * Exactly one live 3D scene on this page (the hero). Everything else is
 * images and markup, so the page is light even on an older phone.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <FinishesSection />
      <ProcessTimeline />
      <WorkshopTeaser />
      <ContactBand />
    </>
  );
}
