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
  { title: "Made to your brief", body: "Custom parts and projects printed from your file, sketch or measurements." },
];

export function WorkshopTeaser() {
  return (
    <section id="studio" className="scroll-mt-20 bg-charcoal py-16 sm:py-20 lg:py-28">
      <Container>
        {/* Tablets: stacked, with the photos as one even row across the width
            (side by side, they shrank to a small block beside a tall column). */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div data-reveal className="grid grid-cols-5 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            <PhotoTile
              src="/photos/painted-collection.webp"
              alt="A collection of hand-painted 3D printed figures"
              aspect="3/4"
              className="col-span-3 md:col-span-1 md:aspect-[4/5] lg:col-span-3 lg:aspect-3/4"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 33vw, 60vw"
              zoom
            />
            <div className="col-span-2 flex flex-col gap-3 sm:gap-4 md:contents lg:flex">
              <PhotoTile src="/photos/winged-swordsman-painted.webp" alt="A hand-painted winged swordsman figure" aspect="1/1" className="md:aspect-[4/5] lg:aspect-square" sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 40vw" zoom />
              <PhotoTile src="/photos/blade-agent-printed.webp" alt="A 3D printed figure of an agent with a floating blade" aspect="1/1" className="md:aspect-[4/5] lg:aspect-square" sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 40vw" zoom />
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="About Cubie"
              title="Printed and finished with care"
              intro="Cubie prints figures, collectibles and custom parts to order, so what you get feels made, not manufactured. From vehicle parts to university project accessories, if it can be printed, ask us."
            />

            <ul
              data-reveal="stagger"
              className="mt-10 space-y-5 md:grid md:grid-cols-3 md:gap-6 md:space-y-0 lg:block lg:space-y-5"
            >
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

            <div data-reveal className="mt-10">
              <ButtonLink href="/about" variant="secondary">
                More about us
                <ArrowRight />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
