import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/ui/ProductGrid";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import { getFeatured } from "@/lib/products";

/** A slice of the catalogue, straight after the hero. */
export function FeaturedProducts() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="From the shelf"
            title="Popular right now"
            intro="Every piece can be ordered as a clean 3D print or hand-painted."
          />
          <ButtonLink href="/shop" variant="ghost" className="shrink-0 self-start sm:self-auto">
            See everything
            <ArrowRight />
          </ButtonLink>
        </div>

        <ProductGrid products={getFeatured()} className="mt-10 lg:mt-14" />
      </Container>
    </section>
  );
}
