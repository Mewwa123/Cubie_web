import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import { PhotoTile } from "@/components/ui/PhotoTile";

/**
 * A short "about us" on the home page, with photos of real pieces.
 */

const PROMISES = [
  { title: "Made to order", body: "Printed when you ask for it, not pulled from a warehouse." },
  { title: "Finished by hand", body: "Every piece is checked and cleaned up by a person." },
  { title: "Painted by hand", body: "Hand-painted pieces are brushed one at a time." },
];

export function WorkshopTeaser() {
  return (
    <section className="bg-charcoal py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="grid grid-cols-5 gap-3 sm:gap-4">
            <PhotoTile
              src="/photos/painted-collection.webp"
              alt="A collection of hand-painted 3D printed figures"
              aspect="3/4"
              className="col-span-3"
              sizes="(min-width: 1024px) 30vw, 60vw"
            />
            <div className="col-span-2 flex flex-col gap-3 sm:gap-4">
              <PhotoTile src="/photos/winged-swordsman-painted.webp" alt="A hand-painted winged swordsman figure" aspect="1/1" sizes="(min-width: 1024px) 20vw, 40vw" />
              <PhotoTile src="/photos/blade-agent-printed.webp" alt="A 3D printed figure of an agent with a floating blade" aspect="1/1" sizes="(min-width: 1024px) 20vw, 40vw" />
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="About Cubie"
              title="Printed, finished and painted with care"
              intro="Cubie is a small 3D printing studio. We print pieces to order and can hand-paint them, so what you get feels made, not manufactured."
            />

            <ul className="mt-10 space-y-5">
              {PROMISES.map((p) => (
                <li key={p.title} className="flex gap-4">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <div>
                    <p className="font-display font-medium">{p.title}</p>
                    <p className="mt-0.5 text-sm text-bone-faint">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <ButtonLink href="/about" variant="secondary" className="mt-10">
              More about us
              <ArrowRight />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
