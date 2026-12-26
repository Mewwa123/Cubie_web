import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { IntentLink } from "@/components/ui/IntentLink";
import { WorkshopScene } from "@/components/three/dynamic";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { ShuffleStack } from "@/components/motion/ShuffleStack";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContactBand } from "@/components/sections/ContactBand";
import { PRODUCTS, cardImage, photographedFinishes } from "@/lib/products";
import { enquiryLinks, whatsappHref } from "@/lib/shop";
import { blurProps } from "@/lib/photo-blur";

export const metadata: Metadata = pageMetadata({
  title: "About us: 3D printing in Sri Lanka",
  description:
    "Cubie 3D prints figures and collectibles, custom parts such as vehicle parts, and university project accessories to order in Sri Lanka, with hand-painting available.",
  path: "/about/",
});

/** The shuffling photo stack beside the intro. The first one starts in front. */
const HERO_PHOTOS = [
  { src: "/photos/green-haired-swordsman-2.webp", alt: "Hand-painted Roronoa Zoro figure, lit from behind" },
  { src: "/photos/winged-swordsman-3.webp", alt: "Hand-painted Asta figure, from the side" },
  { src: "/photos/blade-agent-printed.webp", alt: "3D printed Jett figure with a metallic finish" },
  { src: "/photos/seated-gunslinger-1.webp", alt: "Hand-painted Gyro Zeppeli figure" },
  { src: "/photos/white-haired-boy-1.webp", alt: "Hand-painted Killua Zoldyck figure" },
];

const FINISHES = [
  {
    title: "3D printed",
    tag: "Clean, unpainted print",
    body: "Printed in the material that suits the piece, then cleaned up by hand: supports off, edges smoothed, checked before it goes out.",
    photo: "/photos/winged-swordsman-printed.webp",
    alt: "A 3D printed Asta figure, before painting",
  },
  {
    title: "Hand-painted",
    tag: "Painted brush by brush",
    body: "The same print, primed and painted by hand with the detail picked out. Every piece is one of a kind, and we're happy to paint to your brief.",
    photo: "/photos/green-haired-swordsman-1.webp",
    alt: "A hand-painted Roronoa Zoro figure",
  },
];

/** What people bring us for custom prints. */
const CUSTOM_USES = [
  {
    icon: "car",
    title: "Vehicle parts",
    body: "Clips, brackets, covers, knobs and trim pieces that are hard to find or no longer made.",
  },
  {
    icon: "cap",
    title: "University projects",
    body: "Enclosures, mounts, prototypes and scale models for assignments and final-year projects.",
  },
  {
    icon: "home",
    title: "Around the home",
    body: "Hooks, holders, organisers and replacement parts for everyday things.",
  },
  {
    icon: "gift",
    title: "Gifts and one-offs",
    body: "Name plates, keychains, desk pieces and personalised gifts.",
  },
] as const;

const CUSTOM_MESSAGE = "Hi Cubie! I'd like to ask about a custom print.";

const ORDER_STEPS = [
  {
    title: "Pick a piece, or send an idea",
    body: "Choose a figure from the shop, or send us a photo, sketch, measurements or a 3D file of what you need.",
  },
  {
    title: "Chat with us on WhatsApp",
    body: "We'll confirm the finish, the price and when it'll be ready, and answer any questions.",
  },
  {
    title: "We print, finish and paint it",
    body: "Your piece is printed to order, cleaned up by hand and, for figures you want painted, painted. Then it's yours.",
  },
];

const VALUES = [
  {
    title: "Made to order",
    body: "We print each piece when you ask for it, so every order gets our full attention.",
  },
  {
    title: "Finished by hand",
    body: "Supports come off and edges are smoothed by hand. Every piece is checked before it goes out.",
  },
  {
    title: "Easy to talk to",
    body: "Questions, custom parts or a hand-painted request: message us on WhatsApp and we'll reply quickly.",
  },
];

const FAQS = [
  {
    q: "What kind of custom prints do you do?",
    a: "Figures are what we're known for, but we print practical pieces too: vehicle clips and covers, university project enclosures and models, replacement parts around the home and personalised gifts. If you're not sure it can be printed, just ask.",
  },
  {
    q: "What do you need from me for a custom part?",
    a: "A 3D file is ideal if you have one. If not, a few clear photos with measurements, or the broken part itself, is often enough to get started. We'll suggest a suitable material and tell you the price before we print.",
  },
  {
    q: "Can you make a character that isn't in the shop?",
    a: "Often, yes. Send us a picture or a link on WhatsApp and we'll tell you whether we can print it, and what it would cost as a plain print or hand-painted.",
  },
  {
    q: "How long does an order take?",
    a: "It depends on the size of the piece and the finish. Hand-painted pieces take longer than plain prints. We'll give you a time when you message us, before you commit to anything.",
  },
  {
    q: "Can I choose how it's painted?",
    a: "Yes. Tell us what you have in mind, whether that's the classic look of the character or your own colour scheme, and we'll paint to your brief.",
  },
  {
    q: "How do I get my piece?",
    a: "Ask us on WhatsApp and we'll sort out delivery or collection with you when we confirm the order.",
  },
  {
    q: "Are these official figures?",
    a: "No. They're fan-made pieces, printed and painted by us. They're unofficial and not affiliated with or endorsed by the original creators or rights holders.",
  },
];

export default function AboutPage() {
  // The painted figures, for the gallery strip.
  const gallery = PRODUCTS.filter(
    (p) => p.series && photographedFinishes(p).includes("hand-painted"),
  ).slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
      {/* ------------------------------- Intro ------------------------------- */}
      <section className="pt-28 pb-16 sm:pb-20 lg:pt-36 lg:pb-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="About Cubie"
              title="Figures, parts and projects, 3D printed to order."
              intro="Cubie makes figures of the characters people love, as clean 3D prints or painted by hand. We also print custom pieces to order, from vehicle parts to university project accessories."
            />
            <div data-reveal className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/shop" size="lg">
                Browse the shop
                <ArrowRight />
              </ButtonLink>
              <WhatsAppButton href={enquiryLinks().whatsapp} size="lg" variant="subtle">
                Chat on WhatsApp
              </WhatsAppButton>
            </div>
          </div>

          {/* Our pieces, fanned out like prints on a desk, shuffling. */}
          <div data-reveal>
            <ShuffleStack photos={HERO_PHOTOS} />
          </div>
        </Container>
      </section>

      {/* ------------------------------ Gallery ------------------------------ */}
      <section className="bg-charcoal py-16 sm:py-20 lg:py-24">
        <Container>
          <div className="flex items-end justify-between gap-6">
            <SectionHeading
              eyebrow="From the workbench"
              title="Some of our pieces"
              intro="Every one of these was printed, cleaned up and painted by hand."
            />
            {/* Wrapped: the button's own inline-flex would beat a hidden class on it. */}
            <span className="hidden shrink-0 sm:block">
              <ButtonLink href="/shop" variant="ghost">
                See the shop
                <ArrowRight />
              </ButtonLink>
            </span>
          </div>

          {/* Phones: a swipeable row. Larger screens: a grid. */}
          <div
            data-reveal="stagger"
            className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6"
          >
            {gallery.map((product) => {
              const image = cardImage(product);
              return (
                <IntentLink
                  key={product.id}
                  href={`/shop/${product.id}`}
                  className="group w-[62%] shrink-0 snap-start sm:w-auto"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-graphite">
                    {image && (
                      <Image
                        src={image}
                        {...blurProps(image)}
                        alt={product.name}
                        fill
                        sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 62vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <p className="font-display mt-3 truncate text-sm font-medium text-bone transition-colors group-hover:text-accent-hot">
                    {product.name}
                  </p>
                  <p className="truncate text-xs text-bone-faint">{product.series}</p>
                </IntentLink>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ---------------------------- What we make --------------------------- */}
      <section className="py-16 sm:py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="What we make"
            title="Figures, and anything else you need printed"
            intro="Collectible figures are what we're known for, in two finishes. We also print custom pieces to order for practical jobs."
          />

          <div data-reveal="stagger" className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
            {/* Figures: one photo card per finish. */}
            {FINISHES.map((finish, i) => (
              <article
                key={finish.title}
                className="group relative aspect-[3/4] overflow-hidden rounded-3xl bg-graphite ring-1 ring-white/[0.06] sm:aspect-[4/5] lg:aspect-[16/11]"
              >
                <Image
                  src={finish.photo}
                  {...blurProps(finish.photo)}
                  alt={finish.alt}
                  fill
                  sizes="(min-width: 640px) 45vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] lg:object-[center_30%]"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-void via-void/55 to-transparent sm:via-void/35"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 lg:p-9">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-bone backdrop-blur-sm sm:text-xs">
                    <span className="text-accent tabular-nums">0{i + 1}</span>
                    Figures
                  </span>
                  <h3 className="font-display mt-3 text-lg font-medium tracking-tight sm:text-2xl lg:text-3xl">
                    {finish.title}
                  </h3>
                  <p className="mt-1 text-xs text-bone-dim sm:hidden">{finish.tag}</p>
                  <p className="mt-2.5 hidden max-w-md text-sm leading-relaxed text-bone-dim sm:block lg:text-base">
                    {finish.body}
                  </p>
                </div>
              </article>
            ))}

            {/* Custom prints: the practical side of the business. */}
            <article className="relative col-span-2 overflow-hidden rounded-3xl bg-graphite ring-1 ring-white/[0.06]">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-accent/20 blur-3xl"
              />
              <div className="relative grid gap-8 p-5 sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:p-10">
                <div className="flex flex-col">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-bone sm:text-xs">
                    <span className="text-accent tabular-nums">03</span>
                    Custom prints
                  </span>
                  <h3 className="font-display mt-4 text-2xl font-medium tracking-tight sm:text-3xl">
                    Need something printed? Send it over.
                  </h3>
                  <p className="mt-3 max-w-md leading-relaxed text-bone-faint">
                    Beyond figures, we print to order for practical jobs. Send a photo, a sketch,
                    measurements or a 3D file, and we&apos;ll tell you what&apos;s possible and what
                    it would cost.
                  </p>
                  <div className="mt-7 lg:mt-auto lg:pt-8">
                    <WhatsAppButton href={whatsappHref(CUSTOM_MESSAGE)}>
                      Ask about a custom print
                    </WhatsAppButton>
                  </div>
                </div>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {CUSTOM_USES.map((use) => (
                    <li
                      key={use.title}
                      className="flex gap-4 rounded-2xl bg-white/[0.035] p-4 ring-1 ring-white/[0.06] sm:flex-col sm:gap-0 sm:p-5"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                        <ServiceIcon name={use.icon} />
                      </span>
                      <div>
                        <p className="font-display font-medium sm:mt-4">{use.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-bone-faint">{use.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </Container>
      </section>

      {/* ---------------------------- The workshop --------------------------- */}
      <section className="bg-charcoal py-16 sm:py-20 lg:py-28">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="The workshop"
              title="From a 3D model to the piece in your hand"
              intro="Every piece starts as a 3D model and is printed layer by layer. It's cleaned up by hand and checked, and hand-painted figures are primed and painted detail by detail."
            />

            <h3 className="font-display mt-10 text-sm font-medium text-bone">How ordering works</h3>
            <ol data-reveal="stagger" className="mt-5 space-y-6">
              {ORDER_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/12 text-sm text-accent tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-display font-medium">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-bone-faint">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* The one live 3D scene on this page: a printer, mid-job. */}
          <div
            data-reveal
            className="relative aspect-4/3 w-full overflow-hidden rounded-3xl bg-graphite"
          >
            <WorkshopScene className="absolute inset-0" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-graphite to-transparent p-5 sm:p-7">
              <p className="font-display text-lg font-medium">Every piece starts here</p>
              <p className="hidden text-sm text-bone-faint sm:block [@media(pointer:coarse)]:hidden">
                Drag to look around
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ----------------------------- Promises ------------------------------ */}
      <section className="py-16 sm:py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="How we work" title="What you can expect" />
          <div data-reveal="stagger" className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {VALUES.map((value, i) => (
              <div key={value.title}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-sm text-accent tabular-nums">0{i + 1}</span>
                  <span
                    aria-hidden
                    data-rule
                    className="h-px flex-1 bg-linear-to-r from-accent/50 via-white/15 to-transparent"
                  />
                </div>
                <h3 className="font-display mt-3 text-xl font-medium">{value.title}</h3>
                <p className="mt-2.5 leading-relaxed text-bone-faint">{value.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* -------------------------------- FAQ -------------------------------- */}
      <section className="bg-charcoal py-16 sm:py-20 lg:py-28">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <SectionHeading
            eyebrow="Questions"
            title="Good to know"
            intro="Anything else? Ask us on WhatsApp."
          />

          {/* Native <details>: opens and closes without any JavaScript. */}
          <div
            data-reveal="stagger"
            className="divide-y divide-white/[0.07] border-y border-white/[0.07]"
          >
            {FAQS.map((faq) => (
              <details key={faq.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                  <span className="font-display font-medium sm:text-lg">{faq.q}</span>
                  <span
                    aria-hidden
                    className="relative h-4 w-4 shrink-0 text-bone-dim transition-transform duration-300 group-open:rotate-45"
                  >
                    <span className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 rounded bg-current" />
                    <span className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 rounded bg-current" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-bone-faint">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <ContactBand
        title="Have something in mind?"
        body="A figure, a replacement part or a project piece: tell us what you need and we'll take it from there."
      />
    </>
  );
}

