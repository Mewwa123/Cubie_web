import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PhotoTile } from "@/components/ui/PhotoTile";
import { WorkshopScene } from "@/components/three/dynamic";
import { ContactBand } from "@/components/sections/ContactBand";

export const metadata: Metadata = {
  title: "About",
  description:
    "Cubie is a small 3D printing studio making 3D prints and hand-painted 3D prints to order.",
};

const OFFERS = [
  {
    title: "3D prints",
    body: "Decor, gifts, figures and useful parts, printed to order in the material that suits each piece, then cleaned up by hand.",
    photo: "/photos/blade-agent-printed.webp",
    alt: "A 3D printed agent figure with a dry-brushed metallic finish",
  },
  {
    title: "Hand-painted 3D prints",
    body: "Prints that are primed and painted by hand, with the detail picked out brush by brush. Each one is unique, and we're happy to paint to your brief.",
    photo: "/photos/painted-collection.webp",
    alt: "A collection of hand-painted 3D printed figures",
  },
];

const VALUES = [
  {
    title: "Made to order",
    body: "We print each piece when you ask for it, so nothing sits on a shelf getting dusty and every order gets our full attention.",
  },
  {
    title: "Finished by hand",
    body: "Supports come off and edges are smoothed by hand. Every piece is checked before it goes out.",
  },
  {
    title: "Easy to talk to",
    body: "Questions, custom ideas or a hand-painted request — message us on WhatsApp and we'll reply quickly.",
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="pt-28 lg:pt-36">
        <Container>
          <SectionHeading
            as="h1"
            eyebrow="About Cubie"
            title="3D prints, and 3D prints painted by hand."
            intro="Cubie is a small 3D printing studio. We make pieces to order — as clean, precise prints, or finished by hand with paint."
          />
        </Container>

        {/* The one live 3D scene on this page: a printer, mid-job. */}
        <Container className="mt-12 lg:mt-16">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-3xl bg-graphite sm:aspect-video">
            <WorkshopScene className="absolute inset-0" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-graphite to-transparent p-5 sm:p-8">
              <p className="font-display text-lg font-medium sm:text-xl">Every piece starts here</p>
              <p className="hidden text-sm text-bone-faint sm:block">Drag to look around</p>
            </div>
          </div>
        </Container>
      </div>

      {/* What we make */}
      <section className="py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="What we make" title="Two ways to have it" />
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {OFFERS.map((offer) => (
              <article key={offer.title}>
                <PhotoTile src={offer.photo} alt={offer.alt} aspect="3/4" sizes="(min-width: 768px) 45vw, 100vw" />
                <h3 className="font-display mt-5 text-2xl font-medium tracking-tight">{offer.title}</h3>
                <p className="mt-3 leading-relaxed text-bone-faint">{offer.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* How we work */}
      <section className="bg-charcoal py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="How we work" title="What you can expect" />
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {VALUES.map((value, i) => (
              <div key={value.title}>
                <span className="font-display text-sm text-accent tabular-nums">0{i + 1}</span>
                <h3 className="font-display mt-3 text-xl font-medium">{value.title}</h3>
                <p className="mt-2.5 leading-relaxed text-bone-faint">{value.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <ContactBand
        title="Have something in mind?"
        body="Tell us about the piece you want — printed or hand-painted — and we'll take it from there."
      />
    </>
  );
}
