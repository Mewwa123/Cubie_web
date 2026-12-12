import { Container } from "@/components/layout/Container";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";

/**
 * Lives at the app root (outside the (site) route group) so it catches every
 * unmatched URL — which means it has to bring the navbar and footer itself.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <div className="flex min-h-[70dvh] items-center pt-28 pb-24">
        <Container className="text-center">
          <p className="text-sm font-medium text-accent">404</p>
          <h1 className="font-display mx-auto mt-4 max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.025em] text-balance sm:text-5xl">
            The first layer didn&apos;t stick.
          </h1>
          <p className="mx-auto mt-5 max-w-md text-bone-dim text-pretty">
            This page has come off the plate. Nothing wasted — we recycle the failures.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/shop" size="lg">
              Browse the shop
              <ArrowRight />
            </ButtonLink>
            <ButtonLink href="/" variant="secondary" size="lg">
              Home
            </ButtonLink>
          </div>
        </Container>
      </div>
    </SiteChrome>
  );
}
